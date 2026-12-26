// AI 资讯服务
//
// 每天定时从公开 RSS/Atom 源抓取 AI 相关资讯（模型、工具、具身智能与行业动态），
// 去重、分类并持久化到 JSON 文件，通过内网 HTTP API 提供给 Web 首页信息流。
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"syscall"
	"time"
)

const (
	defaultPort     = "9002"
	defaultDataFile = "./data/news.json"
	schedulerTick   = 5 * time.Minute
	shutdownTimeout = 5 * time.Second
)

func envOr(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

func loadConfig() Config {
	cfg := Config{
		Port:                        envOr("PORT", defaultPort),
		DataFile:                    envOr("NEWS_DATA_FILE", defaultDataFile),
		RefreshInterval:             defaultRefreshInterval,
		Retention:                   defaultRetention,
		MaxItems:                    defaultMaxItems,
		FetchTimeout:                defaultFetchTimeout,
		RefreshToken:                strings.TrimSpace(os.Getenv("NEWS_REFRESH_TOKEN")),
		AllowUnauthenticatedRefresh: strings.TrimSpace(os.Getenv("NEWS_ALLOW_UNAUTHENTICATED_REFRESH")) == "1",
		Feeds:                       append([]Feed(nil), defaultFeeds...),
		DeepSeekAPIKey:              strings.TrimSpace(os.Getenv("DEEPSEEK_API_KEY")),
		DeepSeekBaseURL:             envOr("DEEPSEEK_BASE_URL", defaultDeepSeekBaseURL),
		DeepSeekModel:               envOr("DEEPSEEK_MODEL", defaultDeepSeekModel),
		TranslateTimeout:            defaultTranslateTimeout,
		TakesTimeout:                defaultTakesTimeout,
		TakesDailyLimit:             defaultTakesDailyLimit,
	}

	if raw := strings.TrimSpace(os.Getenv("NEWS_REFRESH_HOURS")); raw != "" {
		if hours, err := strconv.ParseFloat(raw, 64); err == nil && hours > 0 {
			cfg.RefreshInterval = time.Duration(hours * float64(time.Hour))
		} else {
			log.Printf("news: ignore invalid NEWS_REFRESH_HOURS=%q", raw)
		}
	}
	if raw := strings.TrimSpace(os.Getenv("NEWS_RETENTION_DAYS")); raw != "" {
		if days, err := strconv.Atoi(raw); err == nil && days > 0 && days <= 365 {
			cfg.Retention = time.Duration(days) * 24 * time.Hour
		} else {
			log.Printf("news: ignore invalid NEWS_RETENTION_DAYS=%q", raw)
		}
	}
	if raw := strings.TrimSpace(os.Getenv("NEWS_MAX_ITEMS")); raw != "" {
		if items, err := strconv.Atoi(raw); err == nil && items >= 10 && items <= 500 {
			cfg.MaxItems = items
		} else {
			log.Printf("news: ignore invalid NEWS_MAX_ITEMS=%q", raw)
		}
	}
	if raw := strings.TrimSpace(os.Getenv("NEWS_FETCH_TIMEOUT_SECONDS")); raw != "" {
		if seconds, err := strconv.Atoi(raw); err == nil && seconds >= 3 && seconds <= 60 {
			cfg.FetchTimeout = time.Duration(seconds) * time.Second
		} else {
			log.Printf("news: ignore invalid NEWS_FETCH_TIMEOUT_SECONDS=%q", raw)
		}
	}
	if raw := strings.TrimSpace(os.Getenv("NEWS_TRANSLATE_TIMEOUT_SECONDS")); raw != "" {
		if seconds, err := strconv.Atoi(raw); err == nil && seconds >= 5 && seconds <= 120 {
			cfg.TranslateTimeout = time.Duration(seconds) * time.Second
		} else {
			log.Printf("news: ignore invalid NEWS_TRANSLATE_TIMEOUT_SECONDS=%q", raw)
		}
	}
	if raw := strings.TrimSpace(os.Getenv("NEWS_TAKES_TIMEOUT_SECONDS")); raw != "" {
		if seconds, err := strconv.Atoi(raw); err == nil && seconds >= 10 && seconds <= 180 {
			cfg.TakesTimeout = time.Duration(seconds) * time.Second
		} else {
			log.Printf("news: ignore invalid NEWS_TAKES_TIMEOUT_SECONDS=%q", raw)
		}
	}
	if raw := strings.TrimSpace(os.Getenv("NEWS_TAKES_DAILY_LIMIT")); raw != "" {
		if limit, err := strconv.Atoi(raw); err == nil && limit >= 1 && limit <= 200 {
			cfg.TakesDailyLimit = limit
		} else {
			log.Printf("news: ignore invalid NEWS_TAKES_DAILY_LIMIT=%q", raw)
		}
	}
	return cfg
}

func runScheduler(ctx context.Context, svc *service) {
	refreshIfNeeded := func() {
		if !svc.needsRefresh(svc.now()) {
			return
		}
		refreshCtx, cancel := context.WithTimeout(ctx, svc.refreshTimeout())
		defer cancel()
		if err := svc.refresh(refreshCtx); err != nil && !errors.Is(err, context.Canceled) {
			log.Printf("news: scheduled refresh failed: %v", err)
			return
		}
		log.Printf("news: refresh finished, items=%d", len(svc.snapshot().Items))
	}

	translateIfNeeded := func() {
		if !svc.translateRetryDue(svc.now()) {
			return
		}
		translateCtx, cancel := context.WithTimeout(ctx, svc.translationTimeout())
		defer cancel()
		if err := svc.translatePending(translateCtx); err != nil && !errors.Is(err, context.Canceled) {
			log.Printf("news: translation pass failed: %v", err)
		}
	}

	refreshIfNeeded()
	translateIfNeeded()
	ticker := time.NewTicker(schedulerTick)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			refreshIfNeeded()
			translateIfNeeded()
		}
	}
}

func main() {
	cfg := loadConfig()
	svc := newService(cfg)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go runScheduler(ctx, svc)

	writeTimeout := svc.refreshTimeout()
	if takesTimeout := svc.takesRequestTimeout(); takesTimeout > writeTimeout {
		writeTimeout = takesTimeout
	}
	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           svc.handler(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      writeTimeout + 15*time.Second,
		IdleTimeout:       120 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}
	go func() {
		if cfg.RefreshToken == "" {
			if cfg.AllowUnauthenticatedRefresh {
				log.Printf("news: WARNING manual refresh is unauthenticated because NEWS_ALLOW_UNAUTHENTICATED_REFRESH=1")
			} else {
				log.Printf("news: manual refresh disabled until NEWS_REFRESH_TOKEN is configured")
			}
		}
		log.Printf(
			"AI news service listening on :%s (interval=%s, retention=%s, max_items=%d, feeds=%d, translation=%t, takes=%t, takes_daily_limit=%d, model=%s)",
			cfg.Port,
			cfg.RefreshInterval,
			cfg.Retention,
			cfg.MaxItems,
			len(cfg.Feeds),
			svc.translationEnabled(),
			svc.takesEnabled(),
			cfg.TakesDailyLimit,
			cfg.DeepSeekModel,
		)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Printf("news: server error: %v", err)
			stop()
		}
	}()

	<-ctx.Done()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Printf("news: shutdown error: %v", err)
	}
}
