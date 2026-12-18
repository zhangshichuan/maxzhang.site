package main

import (
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	defaultRefreshInterval = 24 * time.Hour
	defaultRetention       = 30 * 24 * time.Hour
	defaultMaxItems        = 120
	defaultFetchTimeout    = 15 * time.Second
	minRetryInterval       = 15 * time.Minute
)

// Config 控制资讯服务的抓取、存储与 HTTP 行为。
type Config struct {
	Port            string
	DataFile        string
	RefreshInterval time.Duration
	Retention       time.Duration
	MaxItems        int
	FetchTimeout    time.Duration
	RefreshToken    string
	Feeds           []Feed
}

// NewsItem 是返回给 Web 端的一条资讯。
type NewsItem struct {
	ID          string    `json:"id"`
	Title       string    `json:"title"`
	URL         string    `json:"url"`
	Source      string    `json:"source"`
	SourceID    string    `json:"sourceId"`
	Category    string    `json:"category"`
	Summary     string    `json:"summary"`
	PublishedAt time.Time `json:"publishedAt"`
	Language    string    `json:"language"`
}

type feedError struct {
	SourceID string `json:"sourceId"`
	Message  string `json:"message"`
}

type state struct {
	Items         []NewsItem  `json:"items"`
	LastAttemptAt *time.Time  `json:"lastAttemptAt,omitempty"`
	LastSuccessAt *time.Time  `json:"lastSuccessAt,omitempty"`
	LastError     string      `json:"lastError,omitempty"`
	FailedFeeds   []feedError `json:"failedFeeds,omitempty"`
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
	if len(cfg.Feeds) == 0 {
		cfg.Feeds = append([]Feed(nil), defaultFeeds...)
	}
	svc := &service{
		cfg:    cfg,
		client: &http.Client{Timeout: cfg.FetchTimeout},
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
		Items:         items,
		LastAttemptAt: s.state.LastAttemptAt,
		LastSuccessAt: s.state.LastSuccessAt,
		LastError:     s.state.LastError,
		FailedFeeds:   failed,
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
			failures = append(failures, feedError{SourceID: outcome.sourceID, Message: outcome.err.Error()})
			continue
		}
		incoming = append(incoming, outcome.items...)
	}
	sort.Slice(failures, func(i, j int) bool { return failures[i].SourceID < failures[j].SourceID })

	s.mu.Lock()
	previous := s.state
	next := state{
		Items:         append([]NewsItem(nil), previous.Items...),
		LastAttemptAt: &attempt,
		LastSuccessAt: previous.LastSuccessAt,
		LastError:     previous.LastError,
		FailedFeeds:   failures,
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
	s.state = next
	s.mu.Unlock()

	if err := saveState(s.cfg.DataFile, next); err != nil {
		log.Printf("news: save state failed: %v", err)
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
				byID[item.ID] = item
			} else if previous.Summary == "" && item.Summary != "" {
				previous.Summary = item.Summary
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
	return loaded, nil
}

func saveState(path string, current state) error {
	if strings.TrimSpace(path) == "" {
		return nil
	}
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0o755); err != nil {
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
	if err := os.Chmod(tmpName, 0o644); err != nil {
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
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":            true,
		"items":         len(current.Items),
		"feeds":         len(s.cfg.Feeds),
		"lastUpdated":   current.LastSuccessAt,
		"lastAttemptAt": current.LastAttemptAt,
		"lastError":     current.LastError,
		"failedFeeds":   current.FailedFeeds,
	})
}

func (s *service) handleRefresh(w http.ResponseWriter, r *http.Request) {
	if !s.authorizedRefresh(r) {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), s.cfg.FetchTimeout+5*time.Second)
	defer cancel()
	if err := s.refresh(ctx); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"ok": false, "error": err.Error()})
		return
	}
	current := s.snapshot()
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":            true,
		"items":         len(current.Items),
		"lastUpdated":   current.LastSuccessAt,
		"lastAttemptAt": current.LastAttemptAt,
		"lastError":     current.LastError,
	})
}

func (s *service) authorizedRefresh(r *http.Request) bool {
	if s.cfg.RefreshToken == "" {
		return true
	}
	token := strings.TrimSpace(strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer "))
	if token == "" {
		token = strings.TrimSpace(r.Header.Get("X-Refresh-Token"))
	}
	if token == "" {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(token), []byte(s.cfg.RefreshToken)) == 1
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
