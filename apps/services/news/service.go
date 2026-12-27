package main

import (
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	defaultRefreshInterval  = 24 * time.Hour
	defaultRetention        = 30 * 24 * time.Hour
	defaultMaxItems         = 120
	defaultFetchTimeout     = 15 * time.Second
	minRetryInterval        = 15 * time.Minute
	defaultTranslateTimeout = 30 * time.Second
	defaultTakesTimeout     = 60 * time.Second
	defaultTakesDailyLimit  = 30
	defaultDeepSeekBaseURL  = "https://api.deepseek.com"
	defaultDeepSeekModel    = "deepseek-v4-flash"
)

// Config 控制资讯服务的抓取、存储与 HTTP 行为。
type Config struct {
	Port                        string
	DataFile                    string
	RefreshInterval             time.Duration
	Retention                   time.Duration
	MaxItems                    int
	FetchTimeout                time.Duration
	RefreshToken                string
	AllowUnauthenticatedRefresh bool
	Feeds                       []Feed

	DeepSeekAPIKey   string
	DeepSeekBaseURL  string
	DeepSeekModel    string
	TranslateTimeout time.Duration
	TakesTimeout     time.Duration
	TakesDailyLimit  int
}

// NewsItem 是返回给 Web 端的一条资讯。
type NewsItem struct {
	ID           string      `json:"id"`
	Title        string      `json:"title"`
	URL          string      `json:"url"`
	Source       string      `json:"source"`
	SourceID     string      `json:"sourceId"`
	Category     string      `json:"category"`
	Summary      string      `json:"summary"`
	PublishedAt  time.Time   `json:"publishedAt"`
	Language     string      `json:"language"`
	TitleZh      string      `json:"titleZh,omitempty"`
	TitleEn      string      `json:"titleEn,omitempty"`
	SummaryZh    string      `json:"summaryZh,omitempty"`
	SummaryEn    string      `json:"summaryEn,omitempty"`
	TakesVersion int         `json:"takesVersion,omitempty"`
	Takes        []GuestTake `json:"takes,omitempty"`
}

type feedError struct {
	SourceID string `json:"sourceId"`
	Message  string `json:"message"`
}

type state struct {
	Items                  []NewsItem  `json:"items"`
	LastAttemptAt          *time.Time  `json:"lastAttemptAt,omitempty"`
	LastSuccessAt          *time.Time  `json:"lastSuccessAt,omitempty"`
	LastError              string      `json:"lastError,omitempty"`
	LastTranslateAttemptAt *time.Time  `json:"lastTranslateAttemptAt,omitempty"`
	TranslateFailures      int         `json:"translateFailures,omitempty"`
	LastTranslateError     string      `json:"lastTranslateError,omitempty"`
	TakesDay               string      `json:"takesDay,omitempty"`
	TakesDayCount          int         `json:"takesDayCount,omitempty"`
	TakesPromptTokens      int64       `json:"takesPromptTokens,omitempty"`
	TakesCompletionTokens  int64       `json:"takesCompletionTokens,omitempty"`
	FailedFeeds            []feedError `json:"failedFeeds,omitempty"`
}

type service struct {
	cfg       Config
	client    *http.Client
	now       func() time.Time
	mu        sync.RWMutex
	refreshMu sync.Mutex
	state     state
}

func newService(cfg Config) *service {
	if cfg.RefreshInterval <= 0 {
		cfg.RefreshInterval = defaultRefreshInterval
	}
	if cfg.Retention <= 0 {
		cfg.Retention = defaultRetention
	}
	if cfg.MaxItems <= 0 {
		cfg.MaxItems = defaultMaxItems
	}
	if cfg.FetchTimeout <= 0 {
		cfg.FetchTimeout = defaultFetchTimeout
	}
	if cfg.TranslateTimeout <= 0 {
		cfg.TranslateTimeout = defaultTranslateTimeout
	}
	if cfg.TakesTimeout <= 0 {
		cfg.TakesTimeout = defaultTakesTimeout
	}
	if cfg.TakesDailyLimit <= 0 {
		cfg.TakesDailyLimit = defaultTakesDailyLimit
	}
	cfg.DeepSeekBaseURL = normalizeDeepSeekBaseURL(cfg.DeepSeekBaseURL)
	cfg.DeepSeekModel = strings.TrimSpace(cfg.DeepSeekModel)
	if cfg.DeepSeekModel == "" {
		cfg.DeepSeekModel = defaultDeepSeekModel
	}
	if len(cfg.Feeds) == 0 {
		cfg.Feeds = append([]Feed(nil), defaultFeeds...)
	}
	svc := &service{
		cfg:    cfg,
		client: newHTTPClient(cfg.FetchTimeout),
		now:    time.Now,
	}
	loaded, err := loadState(cfg.DataFile)
	if err != nil {
		log.Printf("news: ignore unreadable state %s: %v", cfg.DataFile, err)
	} else {
		svc.state = loaded
	}
	return svc
}

func (s *service) snapshot() state {
	s.mu.RLock()
	defer s.mu.RUnlock()
	items := append([]NewsItem(nil), s.state.Items...)
	failed := append([]feedError(nil), s.state.FailedFeeds...)
	return state{
		Items:                  items,
		LastAttemptAt:          s.state.LastAttemptAt,
		LastSuccessAt:          s.state.LastSuccessAt,
		LastError:              s.state.LastError,
		LastTranslateAttemptAt: s.state.LastTranslateAttemptAt,
		TranslateFailures:      s.state.TranslateFailures,
		LastTranslateError:     s.state.LastTranslateError,
		TakesDay:               s.state.TakesDay,
		TakesDayCount:          s.state.TakesDayCount,
		TakesPromptTokens:      s.state.TakesPromptTokens,
		TakesCompletionTokens:  s.state.TakesCompletionTokens,
		FailedFeeds:            failed,
	}
}

func (s *service) needsRefresh(now time.Time) bool {
	s.mu.RLock()
	defer s.mu.RUnlock()
	if s.state.LastSuccessAt != nil && now.Sub(*s.state.LastSuccessAt) < s.cfg.RefreshInterval {
		return false
	}
	if s.state.LastAttemptAt != nil && now.Sub(*s.state.LastAttemptAt) < minRetryInterval {
		return false
	}
	return true
}

type fetchOutcome struct {
	sourceID string
	items    []NewsItem
	err      error
}

func (s *service) refresh(ctx context.Context) error {
	s.refreshMu.Lock()
	defer s.refreshMu.Unlock()
	return s.refreshLocked(ctx)
}

func (s *service) refreshLocked(ctx context.Context) error {
	attempt := s.now().UTC()
	feeds := s.cfg.Feeds
	outcomes := make(chan fetchOutcome, len(feeds))
	semaphore := make(chan struct{}, 4)
	var wg sync.WaitGroup
	for _, feed := range feeds {
		wg.Add(1)
		go func(feed Feed) {
			defer wg.Done()
			select {
			case semaphore <- struct{}{}:
			case <-ctx.Done():
				outcomes <- fetchOutcome{sourceID: feed.ID, err: ctx.Err()}
				return
			}
			defer func() { <-semaphore }()
			feedCtx, cancel := context.WithTimeout(ctx, s.cfg.FetchTimeout)
			defer cancel()
			items, err := fetchFeed(feedCtx, s.client, feed, attempt)
			outcomes <- fetchOutcome{sourceID: feed.ID, items: items, err: err}
		}(feed)
	}
	wg.Wait()
	close(outcomes)

	var incoming []NewsItem
	failures := make([]feedError, 0)
	for outcome := range outcomes {
		if outcome.err != nil {
			failures = append(failures, feedError{SourceID: outcome.sourceID, Message: s.redact(outcome.err.Error())})
			continue
		}
		incoming = append(incoming, outcome.items...)
	}
	sort.Slice(failures, func(i, j int) bool { return failures[i].SourceID < failures[j].SourceID })

	s.mu.Lock()
	previous := s.state
	next := state{
		Items:                  append([]NewsItem(nil), previous.Items...),
		LastAttemptAt:          &attempt,
		LastSuccessAt:          previous.LastSuccessAt,
		LastError:              previous.LastError,
		LastTranslateAttemptAt: previous.LastTranslateAttemptAt,
		TranslateFailures:      previous.TranslateFailures,
		LastTranslateError:     previous.LastTranslateError,
		TakesDay:               previous.TakesDay,
		TakesDayCount:          previous.TakesDayCount,
		TakesPromptTokens:      previous.TakesPromptTokens,
		TakesCompletionTokens:  previous.TakesCompletionTokens,
		FailedFeeds:            failures,
	}
	if len(incoming) > 0 {
		next.Items = mergeItems(previous.Items, incoming, attempt, s.cfg.Retention, s.cfg.MaxItems)
		next.LastSuccessAt = &attempt
		next.LastError = summarizeFailures(failures, len(feeds))
	} else {
		next.Items = mergeItems(previous.Items, nil, attempt, s.cfg.Retention, s.cfg.MaxItems)
		next.LastError = summarizeFailures(failures, len(feeds))
		if next.LastError == "" {
			next.LastError = "no feeds returned usable items"
		}
	}
	next.LastError = s.redact(next.LastError)
	if !s.translationEnabled() {
		next.LastTranslateError = ""
		next.TranslateFailures = 0
	}
	s.state = next
	s.mu.Unlock()

	// 先落盘资讯本体，让 API 在翻译完成前也能返回原始标题与摘要。
	if err := saveState(s.cfg.DataFile, next); err != nil {
		log.Printf("news: save state failed: %v", err)
		return err
	}
	if !s.translationEnabled() || len(next.Items) == 0 {
		return nil
	}

	translated, _, translateErr := s.translateItems(ctx, next.Items)
	final := next
	final.Items = translated
	final.LastTranslateError = s.redact(translateErr)
	final.LastTranslateAttemptAt = &attempt
	if translateErr != "" {
		final.TranslateFailures++
	} else {
		final.TranslateFailures = 0
	}
	s.mu.Lock()
	s.state = final
	s.mu.Unlock()
	if err := saveState(s.cfg.DataFile, final); err != nil {
		log.Printf("news: save translated state failed: %v", err)
		return err
	}
	return nil
}

func summarizeFailures(failures []feedError, totalFeeds int) string {
	if len(failures) == 0 {
		return ""
	}
	parts := make([]string, 0, 3)
	for i, failure := range failures {
		if i >= 3 {
			break
		}
		message := failure.Message
		runes := []rune(message)
		if len(runes) > 80 {
			message = string(runes[:80]) + "…"
		}
		parts = append(parts, failure.SourceID+": "+message)
	}
	summary := fmt.Sprintf("%d/%d feeds failed (%s)", len(failures), totalFeeds, strings.Join(parts, "; "))
	if len(failures) > 3 {
		summary += "…"
	}
	return summary
}

func mergeItems(existing, incoming []NewsItem, now time.Time, retention time.Duration, maxItems int) []NewsItem {
	byID := make(map[string]NewsItem, len(existing)+len(incoming))
	add := func(item NewsItem) {
		if item.ID == "" || item.Title == "" || item.URL == "" {
			return
		}
		if previous, ok := byID[item.ID]; ok {
			if item.PublishedAt.After(previous.PublishedAt) {
				if item.Summary == "" {
					item.Summary = previous.Summary
				}
				if item.TitleZh == "" {
					item.TitleZh = previous.TitleZh
				}
				if item.TitleEn == "" {
					item.TitleEn = previous.TitleEn
				}
				if item.SummaryZh == "" {
					item.SummaryZh = previous.SummaryZh
				}
				if item.SummaryEn == "" {
					item.SummaryEn = previous.SummaryEn
				}
				if len(item.Takes) == 0 {
					item.Takes = previous.Takes
					item.TakesVersion = previous.TakesVersion
				}
				byID[item.ID] = item
			} else if (previous.Summary == "" && item.Summary != "") || (len(previous.Takes) == 0 && len(item.Takes) > 0) {
				if previous.Summary == "" && item.Summary != "" {
					previous.Summary = item.Summary
				}
				if len(previous.Takes) == 0 && len(item.Takes) > 0 {
					previous.Takes = item.Takes
					previous.TakesVersion = item.TakesVersion
				}
				byID[item.ID] = previous
			}
			return
		}
		byID[item.ID] = item
	}
	for _, item := range existing {
		add(item)
	}
	for _, item := range incoming {
		add(item)
	}

	cutoff := time.Time{}
	if retention > 0 {
		cutoff = now.Add(-retention)
	}
	items := make([]NewsItem, 0, len(byID))
	for _, item := range byID {
		if !cutoff.IsZero() && item.PublishedAt.Before(cutoff) {
			continue
		}
		items = append(items, item)
	}
	sort.Slice(items, func(i, j int) bool {
		if items[i].PublishedAt.Equal(items[j].PublishedAt) {
			return items[i].ID < items[j].ID
		}
		return items[i].PublishedAt.After(items[j].PublishedAt)
	})
	if maxItems > 0 && len(items) > maxItems {
		items = items[:maxItems]
	}
	return items
}

func loadState(path string) (state, error) {
	var loaded state
	if strings.TrimSpace(path) == "" {
		return loaded, nil
	}
	data, err := os.ReadFile(path)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return loaded, nil
		}
		return state{}, err
	}
	if len(data) == 0 {
		return loaded, nil
	}
	if err := json.Unmarshal(data, &loaded); err != nil {
		return state{}, err
	}
	if loaded.Items == nil {
		loaded.Items = []NewsItem{}
	}
	for i := range loaded.Items {
		if len(loaded.Items[i].Takes) == 2 && loaded.Items[i].TakesVersion == takesSchemaVersion && cachedTakesValid(loaded.Items[i].Takes) {
			continue
		}
		loaded.Items[i].Takes = nil
		loaded.Items[i].TakesVersion = 0
	}
	return loaded, nil
}

func saveState(path string, current state) error {
	if strings.TrimSpace(path) == "" {
		return nil
	}
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return err
	}
	data, err := json.MarshalIndent(current, "", "  ")
	if err != nil {
		return err
	}
	data = append(data, '\n')
	tmp, err := os.CreateTemp(dir, ".news-*.tmp")
	if err != nil {
		return err
	}
	tmpName := tmp.Name()
	cleanup := func() {
		_ = tmp.Close()
		_ = os.Remove(tmpName)
	}
	if _, err := tmp.Write(data); err != nil {
		cleanup()
		return err
	}
	if err := tmp.Sync(); err != nil {
		cleanup()
		return err
	}
	if err := tmp.Close(); err != nil {
		_ = os.Remove(tmpName)
		return err
	}
	if err := os.Chmod(tmpName, 0o600); err != nil {
		_ = os.Remove(tmpName)
		return err
	}
	if err := os.Rename(tmpName, path); err != nil {
		_ = os.Remove(tmpName)
		return err
	}
	return nil
}

func (s *service) handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", s.handleHealthz)
	mux.HandleFunc("GET /api/news", s.handleNews)
	mux.HandleFunc("POST /api/news/takes", s.handleTakes)
	mux.HandleFunc("POST /api/news/refresh", s.handleRefresh)
	return mux
}

type newsResponse struct {
	Items         []NewsItem `json:"items"`
	Total         int        `json:"total"`
	LastUpdated   *time.Time `json:"lastUpdated,omitempty"`
	LastAttemptAt *time.Time `json:"lastAttemptAt,omitempty"`
}

func (s *service) handleNews(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	limit := 50
	if raw := strings.TrimSpace(query.Get("limit")); raw != "" {
		value, err := strconv.Atoi(raw)
		if err != nil || value < 1 {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid limit"})
			return
		}
		limit = value
	}
	if limit > 200 {
		limit = 200
	}
	category := strings.ToLower(strings.TrimSpace(query.Get("category")))
	if category != "" && !validCategory(category) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid category"})
		return
	}

	current := s.snapshot()
	filtered := make([]NewsItem, 0, len(current.Items))
	for _, item := range current.Items {
		if category == "" || item.Category == category {
			filtered = append(filtered, item)
		}
	}
	total := len(filtered)
	if limit < len(filtered) {
		filtered = filtered[:limit]
	}
	w.Header().Set("Cache-Control", "public, max-age=120")
	writeJSON(w, http.StatusOK, newsResponse{
		Items:         filtered,
		Total:         total,
		LastUpdated:   current.LastSuccessAt,
		LastAttemptAt: current.LastAttemptAt,
	})
}

func (s *service) handleHealthz(w http.ResponseWriter, _ *http.Request) {
	current := s.snapshot()
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":                 true,
		"items":              len(current.Items),
		"feeds":              len(s.cfg.Feeds),
		"lastUpdated":        current.LastSuccessAt,
		"lastAttemptAt":      current.LastAttemptAt,
		"translationEnabled": s.translationEnabled(),
		"untranslatedItems":  countUntranslated(current.Items),
		"takesEnabled":       s.takesEnabled(),
		"itemsWithTakes":     countItemsWithTakes(current.Items),
		"takesToday":         s.takesToday(current),
		"takesDailyLimit":    s.takesDailyLimit(),
	})
}

func (s *service) handleRefresh(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if !s.authorizedRefresh(r) {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	if !s.refreshMu.TryLock() {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "refresh already in progress"})
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), s.refreshTimeout())
	defer cancel()
	err := func() error {
		defer s.refreshMu.Unlock()
		return s.refreshLocked(ctx)
	}()
	if err != nil {
		log.Printf("news: manual refresh failed: %s", s.redact(err.Error()))
		writeJSON(w, http.StatusInternalServerError, map[string]any{"ok": false, "error": "refresh failed"})
		return
	}
	current := s.snapshot()
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":                 true,
		"items":              len(current.Items),
		"lastUpdated":        current.LastSuccessAt,
		"lastAttemptAt":      current.LastAttemptAt,
		"translationEnabled": s.translationEnabled(),
		"untranslatedItems":  countUntranslated(current.Items),
		"takesEnabled":       s.takesEnabled(),
		"itemsWithTakes":     countItemsWithTakes(current.Items),
		"takesToday":         s.takesToday(current),
		"takesDailyLimit":    s.takesDailyLimit(),
	})
}

func newHTTPClient(timeout time.Duration) *http.Client {
	return &http.Client{
		Timeout: timeout,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= 5 {
				return errors.New("too many redirects")
			}
			if req.URL.Scheme != "http" && req.URL.Scheme != "https" {
				return errors.New("unsupported redirect scheme")
			}
			if !sameRedirectHost(via[0].URL.Hostname(), req.URL.Hostname()) {
				return errors.New("cross-host redirect blocked")
			}
			if req.URL.Scheme == "http" && !isLoopbackHostname(req.URL.Hostname()) {
				return errors.New("insecure redirect blocked")
			}
			if isPrivateHost(req.Context(), req.URL.Hostname()) {
				return errors.New("redirect to private address blocked")
			}
			return nil
		},
	}
}

func isPrivateHost(ctx context.Context, host string) bool {
	lower := strings.ToLower(strings.TrimSuffix(host, "."))
	if lower == "localhost" || strings.HasSuffix(lower, ".localhost") {
		return true
	}
	if ip := net.ParseIP(lower); ip != nil {
		return isPrivateIP(ip)
	}
	ips, err := net.DefaultResolver.LookupIPAddr(ctx, lower)
	if err != nil {
		// 解析失败交给后续请求正常报错，只有确认私有地址才拦截。
		return false
	}
	for _, addr := range ips {
		if isPrivateIP(addr.IP) {
			return true
		}
	}
	return false
}

func isPrivateIP(ip net.IP) bool {
	return ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() || ip.IsUnspecified() || ip.IsMulticast()
}

func isLoopbackHostname(host string) bool {
	lower := strings.ToLower(strings.TrimSuffix(host, "."))
	if lower == "localhost" {
		return true
	}
	if ip := net.ParseIP(lower); ip != nil {
		return ip.IsLoopback()
	}
	return false
}

func sameRedirectHost(from, to string) bool {
	normalize := func(host string) string {
		host = strings.ToLower(strings.TrimSuffix(host, "."))
		return strings.TrimPrefix(host, "www.")
	}
	return normalize(from) != "" && normalize(from) == normalize(to)
}

func normalizeDeepSeekBaseURL(raw string) string {
	raw = strings.TrimRight(strings.TrimSpace(raw), "/")
	if raw == "" {
		return defaultDeepSeekBaseURL
	}
	parsed, err := url.Parse(raw)
	if err != nil || parsed.Host == "" || (parsed.Scheme != "https" && !(parsed.Scheme == "http" && isLoopbackHostname(parsed.Hostname()))) {
		log.Printf("news: invalid DEEPSEEK_BASE_URL, fallback to %s", defaultDeepSeekBaseURL)
		return defaultDeepSeekBaseURL
	}
	return raw
}

var (
	bearerPattern = regexp.MustCompile(`(?i)bearer\s+[A-Za-z0-9._~+/=-]+`)
	apiKeyPattern = regexp.MustCompile(`sk-[A-Za-z0-9_-]{8,}`)
)

func (s *service) redact(text string) string {
	if text == "" {
		return ""
	}
	for _, secret := range []string{s.cfg.DeepSeekAPIKey, s.cfg.RefreshToken} {
		secret = strings.TrimSpace(secret)
		if secret != "" {
			text = strings.ReplaceAll(text, secret, "[REDACTED]")
		}
	}
	text = bearerPattern.ReplaceAllString(text, "Bearer [REDACTED]")
	text = apiKeyPattern.ReplaceAllString(text, "[REDACTED]")
	return text
}

func (s *service) authorizedRefresh(r *http.Request) bool {
	if s.cfg.RefreshToken == "" {
		return s.cfg.AllowUnauthenticatedRefresh
	}
	token := strings.TrimSpace(strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer "))
	if token == "" {
		token = strings.TrimSpace(r.Header.Get("X-Refresh-Token"))
	}
	if token == "" {
		return false
	}
	provided := sha256.Sum256([]byte(token))
	expected := sha256.Sum256([]byte(s.cfg.RefreshToken))
	return subtle.ConstantTimeCompare(provided[:], expected[:]) == 1
}

func validCategory(category string) bool {
	switch category {
	case "models", "tools", "embodied", "industry":
		return true
	default:
		return false
	}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}
