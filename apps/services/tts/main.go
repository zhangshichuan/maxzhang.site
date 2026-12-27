// TTS 流式合成服务（Go）
//
// 职责：
//   - 接收文章纯文本（markdown 清理与预处理由 web 端统一负责，本服务不改写文本），
//     调用 Edge TTS 实时合成为 MP3 并流式返回
//   - 以文本 SHA-256 为缓存键：文章内容变化 → hash 变化 → 自动重新生成
//   - 支持 GET 缓存读取（单区间 Range）与 POST 实时合成（同一 hash 的并发请求加入同一条流）
//   - 缓存超过 30 天或总量超过 1GB 时自动清理
//
// 接口：
// - GET  /tts/{hash}    命中缓存则返回音频（支持 Range），未命中 404
// - POST /tts/{hash}    请求体 {"text","voice"}，实时合成并流式返回；生成中的相同 hash 请求从头重放并继续跟随
// - GET  /healthz       健康检查
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"math"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"
)

const (
	defaultAddr              = ":8001"
	defaultCacheDir          = "./.cache/tts"
	defaultCacheMaxBytes     = 1 << 30
	defaultCacheMaxAge       = 30 * 24 * time.Hour
	defaultCleanupInterval   = 10 * time.Minute
	defaultMaxTextLength     = 200_000
	defaultGenerationTimeout = 120 * time.Minute
	defaultChunkTimeout      = 120 * time.Second

	// Edge TTS 合成参数：与旧 Python 服务一致（语速 +10%，单块接收超时 120 秒）。
	edgeRate           = "+10%"
	edgeReceiveTimeout = 120
)

// Config 是服务运行时配置，来自环境变量（见 .env.example），服务本身不读取 .env 文件。
type Config struct {
	Addr              string        // TTS_ADDR，默认 :8001
	CacheDir          string        // TTS_CACHE_DIR，默认 ./.cache/tts
	CacheMaxBytes     int64         // TTS_CACHE_MAX_BYTES，默认 1 GiB
	CacheMaxAge       time.Duration // TTS_CACHE_MAX_AGE_SECONDS，默认 30 天
	CleanupInterval   time.Duration // TTS_CLEANUP_INTERVAL_SECONDS，默认 600 秒
	MaxTextLength     int           // TTS_MAX_TEXT_LENGTH（按 rune 计），默认 200000
	GenerationTimeout time.Duration // TTS_GENERATION_TIMEOUT_SECONDS，默认 7200 秒
	ChunkTimeout      time.Duration // 单个分片合成超时，默认 120 秒
}

func loadConfig(getenv func(string) string, logger *slog.Logger) Config {
	if logger == nil {
		logger = slog.Default()
	}
	cfg := Config{
		Addr:              defaultAddr,
		CacheDir:          defaultCacheDir,
		CacheMaxBytes:     defaultCacheMaxBytes,
		CacheMaxAge:       defaultCacheMaxAge,
		CleanupInterval:   defaultCleanupInterval,
		MaxTextLength:     defaultMaxTextLength,
		GenerationTimeout: defaultGenerationTimeout,
		ChunkTimeout:      defaultChunkTimeout,
	}
	if v := strings.TrimSpace(getenv("TTS_ADDR")); v != "" {
		cfg.Addr = v
	}
	if v := strings.TrimSpace(getenv("TTS_CACHE_DIR")); v != "" {
		cfg.CacheDir = v
	}
	if v, ok := envInt64(getenv, "TTS_CACHE_MAX_BYTES", logger); ok {
		if v >= 0 {
			cfg.CacheMaxBytes = v
		} else {
			logger.Warn("ignoring negative env value, using default", "name", "TTS_CACHE_MAX_BYTES")
		}
	}
	if v, ok := envSeconds(getenv, "TTS_CACHE_MAX_AGE_SECONDS", logger); ok {
		if v >= 0 {
			cfg.CacheMaxAge = v
		} else {
			logger.Warn("ignoring negative env value, using default", "name", "TTS_CACHE_MAX_AGE_SECONDS")
		}
	}
	if v, ok := envSeconds(getenv, "TTS_CLEANUP_INTERVAL_SECONDS", logger); ok {
		if v > 0 {
			cfg.CleanupInterval = v
		} else {
			logger.Warn("ignoring non-positive env value, using default", "name", "TTS_CLEANUP_INTERVAL_SECONDS")
		}
	}
	if v, ok := envInt64(getenv, "TTS_MAX_TEXT_LENGTH", logger); ok {
		if v > 0 && v <= math.MaxInt {
			cfg.MaxTextLength = int(v)
		} else {
			logger.Warn("ignoring out-of-range env value, using default", "name", "TTS_MAX_TEXT_LENGTH")
		}
	}
	if v, ok := envSeconds(getenv, "TTS_GENERATION_TIMEOUT_SECONDS", logger); ok {
		if v > 0 {
			cfg.GenerationTimeout = v
		} else {
			logger.Warn("ignoring non-positive env value, using default", "name", "TTS_GENERATION_TIMEOUT_SECONDS")
		}
	}
	return cfg
}

func envInt64(getenv func(string) string, name string, logger *slog.Logger) (int64, bool) {
	raw := strings.TrimSpace(getenv(name))
	if raw == "" {
		return 0, false
	}
	v, err := strconv.ParseInt(raw, 10, 64)
	if err != nil {
		logger.Warn("invalid env value, using default", "name", name)
		return 0, false
	}
	return v, true
}

func envSeconds(getenv func(string) string, name string, logger *slog.Logger) (time.Duration, bool) {
	v, ok := envInt64(getenv, name, logger)
	if !ok {
		return 0, false
	}
	if v > math.MaxInt64/int64(time.Second) {
		logger.Warn("env value out of range, using default", "name", name)
		return 0, false
	}
	return time.Duration(v) * time.Second, true
}

func main() {
	logger := slog.New(slog.NewTextHandler(os.Stderr, &slog.HandlerOptions{Level: slog.LevelInfo}))
	if err := run(logger); err != nil {
		logger.Error("tts service exited with error", "err", err)
		os.Exit(1)
	}
}

func run(logger *slog.Logger) error {
	cfg := loadConfig(os.Getenv, logger)
	synth := &EdgeSynth{Rate: edgeRate, ReceiveTimeout: edgeReceiveTimeout}
	srv, err := NewServer(cfg, synth, logger)
	if err != nil {
		return fmt.Errorf("init server: %w", err)
	}
	defer srv.Close()

	// 启动时清掉上次进程残留的临时文件，并立即执行一次缓存清理。
	if removed, err := srv.PurgeTemp(); err != nil {
		logger.Warn("startup temp cleanup incomplete", "removed", removed, "err", err)
	} else if removed > 0 {
		logger.Info("startup temp cleanup", "removed", removed)
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		srv.CleanupLoop(ctx)
	}()

	httpSrv := &http.Server{
		Addr:              cfg.Addr,
		Handler:           srv.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}

	serveErr := make(chan error, 1)
	go func() {
		logger.Info("tts service listening",
			"addr", cfg.Addr,
			"cache_dir", cfg.CacheDir,
			"cache_max_bytes", cfg.CacheMaxBytes,
			"cache_max_age", cfg.CacheMaxAge.String(),
			"cleanup_interval", cfg.CleanupInterval.String(),
			"max_text_length", cfg.MaxTextLength,
			"generation_timeout", cfg.GenerationTimeout.String(),
		)
		if err := httpSrv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			serveErr <- err
			return
		}
		serveErr <- nil
	}()

	select {
	case err := <-serveErr:
		stop()
		wg.Wait()
		if err != nil {
			return fmt.Errorf("listen: %w", err)
		}
		return nil
	case <-ctx.Done():
	}

	logger.Info("shutting down")
	// 先取消后台合成，让流式 handler 尽快退出，再停止接受新连接并等待在途请求结束。
	srv.Close()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := httpSrv.Shutdown(shutdownCtx); err != nil {
		logger.Warn("http shutdown incomplete", "err", err)
	}
	wg.Wait()
	return nil
}
