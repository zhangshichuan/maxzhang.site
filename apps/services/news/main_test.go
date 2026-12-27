package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

const rssFixture = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Test RSS</title>
<item>
  <title>OpenAI releases GPT-5 model with stronger reasoning</title>
  <link>https://example.com/gpt-5?utm_source=rss&amp;id=7</link>
  <description><![CDATA[<p>A new <strong>model</strong> focuses on reasoning &amp; tools.</p>]]></description>
  <pubDate>Fri, 18 Dec 2026 01:00:00 GMT</pubDate>
</item>
<item>
  <title>Humanoid robot demo shows embodied AI progress</title>
  <link>https://example.com/robot</link>
  <description>Embodied AI showcase for robotics.</description>
  <pubDate>Thu, 17 Dec 2026 12:00:00 +0000</pubDate>
</item>
<item>
  <title>AI chip maker raises funding at new valuation</title>
  <link>https://example.com/funding</link>
  <description>Investors back data center chips.</description>
  <pubDate>Wed, 16 Dec 2026 08:30:00 GMT</pubDate>
</item>
</channel></rss>`

const atomFixture = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>Test Atom</title>
<entry>
  <title>New open-source SDK for coding agents</title>
  <link rel="alternate" type="text/html" href="https://example.org/sdk"/>
  <link rel="self" href="https://example.org/feed/sdk"/>
  <id>tag:example.org,2026:sdk</id>
  <summary>Developer toolkit for agent workflows.</summary>
  <published>2026-12-18T00:30:00Z</published>
</entry>
<entry>
  <title>Undated entry should be skipped</title>
  <link href="https://example.org/undated"/>
  <summary>No date here.</summary>
</entry>
</feed>`

var fixedNow = time.Date(2026, 12, 18, 2, 0, 0, 0, time.UTC)

func testConfig(t *testing.T, serverURL string, token string) Config {
	t.Helper()
	return Config{
		Port:            "9002",
		DataFile:        filepath.Join(t.TempDir(), "news.json"),
		RefreshInterval: 24 * time.Hour,
		Retention:       30 * 24 * time.Hour,
		MaxItems:        10,
		FetchTimeout:    2 * time.Second,
		RefreshToken:    token,
		Feeds: []Feed{
			{ID: "rss", Name: "Test RSS", URL: serverURL + "/rss", Language: "en"},
			{ID: "atom", Name: "Test Atom", URL: serverURL + "/atom", Language: "en"},
		},
	}
}

func testServer(t *testing.T) *httptest.Server {
	t.Helper()
	mux := http.NewServeMux()
	mux.HandleFunc("/rss", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/rss+xml")
		_, _ = w.Write([]byte(rssFixture))
	})
	mux.HandleFunc("/atom", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/atom+xml")
		_, _ = w.Write([]byte(atomFixture))
	})
	mux.HandleFunc("/broken", func(w http.ResponseWriter, _ *http.Request) {
		http.Error(w, "upstream unavailable", http.StatusInternalServerError)
	})
	return httptest.NewServer(mux)
}

func TestParseFeedRSSAndAtom(t *testing.T) {
	rssItems, err := parseFeed([]byte(rssFixture), 10)
	if err != nil {
		t.Fatalf("parse rss: %v", err)
	}
	if len(rssItems) != 3 {
		t.Fatalf("expected 3 rss items, got %d", len(rssItems))
	}
	if rssItems[0].Title == "" || len(rssItems[0].Links) == 0 {
		t.Fatalf("rss item not decoded: %+v", rssItems[0])
	}

	atomItems, err := parseFeed([]byte(atomFixture), 10)
	if err != nil {
		t.Fatalf("parse atom: %v", err)
	}
	if len(atomItems) != 2 {
		t.Fatalf("expected 2 atom entries, got %d", len(atomItems))
	}
	if len(atomItems[0].Links) != 2 || atomItems[0].Links[0].Rel != "alternate" {
		t.Fatalf("atom links not decoded: %+v", atomItems[0].Links)
	}

	if _, err := parseFeed([]byte("<html><body>not a feed</body></html>"), 10); err == nil {
		t.Fatal("expected html page to fail feed parsing")
	}
}

func TestFetchFeedNormalizationAndCleaning(t *testing.T) {
	raws, err := parseFeed([]byte(rssFixture), 10)
	if err != nil {
		t.Fatal(err)
	}
	server := testServer(t)
	defer server.Close()
	items, err := fetchFeed(context.Background(), server.Client(), Feed{ID: "rss", Name: "Test RSS", URL: server.URL + "/rss", Language: "en"}, fixedNow)
	if err != nil {
		t.Fatalf("fetch feed: %v", err)
	}
	if len(items) != 3 {
		t.Fatalf("expected 3 usable items, got %d", len(items))
	}
	first := items[0]
	if strings.Contains(first.URL, "utm_") || !strings.HasSuffix(first.URL, "id=7") {
		t.Fatalf("tracking parameters not removed: %s", first.URL)
	}
	if first.Summary != "A new model focuses on reasoning & tools." {
		t.Fatalf("unexpected cleaned summary: %q", first.Summary)
	}
	if first.Category != "models" {
		t.Fatalf("expected models category, got %s", first.Category)
	}
	if items[1].Category != "embodied" {
		t.Fatalf("expected embodied category, got %s", items[1].Category)
	}
	if items[2].Category != "industry" {
		t.Fatalf("expected industry category, got %s", items[2].Category)
	}
	if items[0].ID == "" || items[0].ID != newsItemID(items[0].URL) {
		t.Fatalf("unexpected item id: %q", items[0].ID)
	}
	if len(raws) != 3 {
		t.Fatalf("expected 3 raw items, got %d", len(raws))
	}
}

func TestFetchFeedAtomAndInvalidFeed(t *testing.T) {
	server := testServer(t)
	defer server.Close()
	items, err := fetchFeed(context.Background(), server.Client(), Feed{ID: "atom", Name: "Test Atom", URL: server.URL + "/atom", Language: "en"}, fixedNow)
	if err != nil {
		t.Fatalf("fetch atom: %v", err)
	}
	if len(items) != 1 {
		t.Fatalf("undated atom entry should be skipped, got %d items", len(items))
	}
	if items[0].URL != "https://example.org/sdk" || items[0].Category != "tools" {
		t.Fatalf("unexpected atom item: %+v", items[0])
	}
	if _, err := fetchFeed(context.Background(), server.Client(), Feed{ID: "broken", Name: "Broken", URL: server.URL + "/broken", Language: "en"}, fixedNow); err == nil {
		t.Fatal("expected non-2xx feed to fail")
	}
}

func TestClassifyNews(t *testing.T) {
	cases := []struct {
		title  string
		expect string
	}{
		{"Anthropic launches Claude 4 model", "models"},
		{"Open-source agent SDK arrives", "tools"},
		{"Figure humanoid robot ships to factories", "embodied"},
		{"Startup raises $200 million funding", "industry"},
		{"AI industry weekly roundup", "industry"},
		{"国产大模型发布新版本", "models"},
		{"具身智能机器人进入工厂", "embodied"},
	}
	for _, tc := range cases {
		if got := classifyNews(tc.title, ""); got != tc.expect {
			t.Errorf("classifyNews(%q)=%s, want %s", tc.title, got, tc.expect)
		}
	}
}

func TestCleanText(t *testing.T) {
	got := cleanText("  <p>Hello&nbsp;<strong>world</strong></p>  next  ", 100)
	if got != "Hello world next" {
		t.Fatalf("unexpected clean text: %q", got)
	}
	long := cleanText(strings.Repeat("字", 10), 4)
	if long != "字字字字…" {
		t.Fatalf("unexpected truncated text: %q", long)
	}
	if got := cleanText("5 < 10 and 7 > 3", 100); got != "5 < 10 and 7 > 3" {
		t.Fatalf("comparison text should stay intact: %q", got)
	}
	bidi := cleanText("Hello \u202eWorld\u2066 test\u2069", 100)
	if strings.ContainsAny(bidi, "\u202e\u2066\u2069") {
		t.Fatalf("bidi control characters should be removed: %q", bidi)
	}
}

func TestMergeItemsDedupeRetentionAndMax(t *testing.T) {
	item := func(id string, age time.Duration, summary string) NewsItem {
		return NewsItem{
			ID:          id,
			Title:       "Title " + id,
			URL:         "https://example.com/" + id,
			Source:      "Test",
			Category:    "models",
			Summary:     summary,
			PublishedAt: fixedNow.Add(-age),
		}
	}
	existing := []NewsItem{
		item("old", 40*24*time.Hour, "old"),
		item("same", 2*time.Hour, ""),
		item("keep1", 3*time.Hour, "k1"),
	}
	incoming := []NewsItem{
		item("same", 2*time.Hour, "new summary"),
		item("new1", time.Hour, "n1"),
		item("new2", 30*time.Minute, "n2"),
	}
	merged := mergeItems(existing, incoming, fixedNow, 30*24*time.Hour, 4)
	if len(merged) != 4 {
		t.Fatalf("expected 4 items after cap, got %d", len(merged))
	}
	if merged[0].ID != "new2" || merged[3].ID != "keep1" {
		t.Fatalf("unexpected sort/cap order: %+v", merged)
	}
	for _, it := range merged {
		if it.ID == "old" {
			t.Fatal("expired item should be dropped")
		}
		if it.ID == "same" && it.Summary != "new summary" {
			t.Fatalf("duplicate item summary not merged: %q", it.Summary)
		}
	}
}

func TestRefreshPersistsAndKeepsItemsOnFailure(t *testing.T) {
	server := testServer(t)
	cfg := testConfig(t, server.URL, "")
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }

	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) != 4 {
		t.Fatalf("expected 4 items from rss+atom, got %d", len(snap.Items))
	}
	if snap.LastSuccessAt == nil || !snap.LastSuccessAt.Equal(fixedNow) {
		t.Fatalf("unexpected last success: %v", snap.LastSuccessAt)
	}
	if snap.LastError != "" {
		t.Fatalf("unexpected refresh error: %s", snap.LastError)
	}
	if snap.FeedSignature == "" || snap.FeedSignature != feedRegistrySignature(cfg.Feeds) {
		t.Fatalf("refresh should store feed signature: %q", snap.FeedSignature)
	}
	if _, err := os.Stat(cfg.DataFile); err != nil {
		t.Fatalf("state file not persisted: %v", err)
	}

	reloaded := newService(cfg)
	if len(reloaded.snapshot().Items) != 4 {
		t.Fatalf("reloaded service lost items: %d", len(reloaded.snapshot().Items))
	}

	// 全部源失败时保留旧数据，只更新尝试时间与错误。
	failingCfg := cfg
	failingCfg.Feeds = []Feed{{ID: "broken", Name: "Broken", URL: server.URL + "/broken", Language: "en"}}
	server.Close()
	failingSvc := newService(failingCfg)
	failingSvc.now = func() time.Time { return fixedNow.Add(25 * time.Hour) }
	if err := failingSvc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh failure branch should still persist: %v", err)
	}
	failed := failingSvc.snapshot()
	if len(failed.Items) != 4 {
		t.Fatalf("existing items should be kept after total failure, got %d", len(failed.Items))
	}
	if failed.LastSuccessAt == nil || !failed.LastSuccessAt.Equal(fixedNow) {
		t.Fatalf("last success should stay unchanged: %v", failed.LastSuccessAt)
	}
	if failed.LastError == "" {
		t.Fatal("expected last error to be recorded")
	}
	if failed.FeedSignature != feedRegistrySignature(cfg.Feeds) {
		t.Fatalf("failed refresh should keep previous feed signature: %q", failed.FeedSignature)
	}
}

func TestPartialFailureIsRecorded(t *testing.T) {
	server := testServer(t)
	defer server.Close()
	cfg := testConfig(t, server.URL, "")
	cfg.Feeds = append(cfg.Feeds, Feed{ID: "broken", Name: "Broken", URL: server.URL + "/broken", Language: "en"})
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) != 4 {
		t.Fatalf("expected 4 items despite partial failure, got %d", len(snap.Items))
	}
	if snap.LastError == "" || !strings.Contains(snap.LastError, "broken") {
		t.Fatalf("expected partial failure in lastError, got %q", snap.LastError)
	}
}

func TestHandlersAndRefreshAuth(t *testing.T) {
	server := testServer(t)
	defer server.Close()
	cfg := testConfig(t, server.URL, "secret-token")
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	handler := svc.handler()

	req := httptest.NewRequest(http.MethodGet, "/api/news?limit=2", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/news status=%d", rec.Code)
	}
	var response newsResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if len(response.Items) != 2 || response.Total != 4 {
		t.Fatalf("unexpected news response: items=%d total=%d", len(response.Items), response.Total)
	}
	if response.LastUpdated == nil || !response.LastUpdated.Equal(fixedNow) {
		t.Fatalf("unexpected lastUpdated: %v", response.LastUpdated)
	}
	if ct := rec.Header().Get("Content-Type"); !strings.Contains(ct, "application/json") {
		t.Fatalf("unexpected content type: %s", ct)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/news?category=embodied", nil)
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("category filter status=%d", rec.Code)
	}
	response = newsResponse{}
	if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if len(response.Items) != 1 || response.Items[0].Category != "embodied" {
		t.Fatalf("unexpected filtered items: %+v", response.Items)
	}

	for _, path := range []string{"/api/news?limit=0", "/api/news?limit=abc", "/api/news?category=unknown"} {
		rec = httptest.NewRecorder()
		handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if rec.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for %s, got %d", path, rec.Code)
		}
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("healthz status=%d", rec.Code)
	}
	var health map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &health); err != nil {
		t.Fatal(err)
	}
	if health["ok"] != true || health["items"].(float64) != 4 {
		t.Fatalf("unexpected health response: %v", health)
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil))
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("refresh without token should be 401, got %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil)
	req.Header.Set("Authorization", "Bearer secret-token")
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("refresh with token status=%d body=%s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil)
	req.Header.Set("X-Refresh-Token", "secret-token")
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("refresh with X-Refresh-Token status=%d body=%s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil)
	req.Header.Set("Authorization", "Bearer wrong-token")
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("wrong token should be 401, got %d", rec.Code)
	}
}

func TestUnauthenticatedRefreshDisabledByDefault(t *testing.T) {
	server := testServer(t)
	defer server.Close()
	cfg := testConfig(t, server.URL, "")
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	rec := httptest.NewRecorder()
	svc.handler().ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil))
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("refresh without configured token should be 401, got %d", rec.Code)
	}
	if len(svc.snapshot().Items) != 0 {
		t.Fatal("unauthorized refresh should not fetch items")
	}

	optIn := testConfig(t, server.URL, "")
	optIn.AllowUnauthenticatedRefresh = true
	openSvc := newService(optIn)
	openSvc.now = func() time.Time { return fixedNow }
	rec = httptest.NewRecorder()
	openSvc.handler().ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("explicit unauthenticated refresh opt-in status=%d body=%s", rec.Code, rec.Body.String())
	}
}

func TestRefreshConflictWhenBusy(t *testing.T) {
	cfg := testConfig(t, "http://example.invalid", "secret-token")
	svc := newService(cfg)
	svc.refreshMu.Lock()
	defer svc.refreshMu.Unlock()
	req := httptest.NewRequest(http.MethodPost, "/api/news/refresh", nil)
	req.Header.Set("Authorization", "Bearer secret-token")
	rec := httptest.NewRecorder()
	svc.handler().ServeHTTP(rec, req)
	if rec.Code != http.StatusConflict {
		t.Fatalf("concurrent refresh should return 409, got %d", rec.Code)
	}
	if rec.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("refresh response should be no-store, got %q", rec.Header().Get("Cache-Control"))
	}
}

func TestHTTPClientRedirectPolicy(t *testing.T) {
	client := newHTTPClient(time.Second)
	// Use a public IP literal so the test never depends on local DNS resolution
	// (split-horizon/fake-IP proxies can map example.com to a private address).
	via := []*http.Request{httptest.NewRequest(http.MethodGet, "https://1.1.1.1/feed", nil)}

	cases := []struct {
		target  string
		wantErr bool
	}{
		{"https://1.1.1.1/feed2", false},
		{"https://1.0.0.1/feed2", true},
		{"http://1.1.1.1/feed2", true},
	}
	for _, tc := range cases {
		req := httptest.NewRequest(http.MethodGet, tc.target, nil)
		err := client.CheckRedirect(req, via)
		if (err != nil) != tc.wantErr {
			t.Errorf("redirect to %s error=%v, wantErr=%v", tc.target, err, tc.wantErr)
		}
	}

	if !sameRedirectHost("www.example.com", "example.com") || sameRedirectHost("example.com", "evil.example.net") {
		t.Fatalf("sameRedirectHost www normalization broken")
	}

	loopbackVia := []*http.Request{httptest.NewRequest(http.MethodGet, "http://127.0.0.1:8000/feed", nil)}
	loopbackReq := httptest.NewRequest(http.MethodGet, "http://127.0.0.1:9000/internal", nil)
	if err := client.CheckRedirect(loopbackReq, loopbackVia); err == nil || !strings.Contains(err.Error(), "private address blocked") {
		t.Fatalf("expected private redirect to be blocked, got %v", err)
	}
}

func TestNormalizeDeepSeekBaseURL(t *testing.T) {
	if got := normalizeDeepSeekBaseURL("https://api.deepseek.com/"); got != "https://api.deepseek.com" {
		t.Fatalf("unexpected https base: %q", got)
	}
	if got := normalizeDeepSeekBaseURL("http://127.0.0.1:8080"); got != "http://127.0.0.1:8080" {
		t.Fatalf("loopback http should be allowed for local mocks: %q", got)
	}
	if got := normalizeDeepSeekBaseURL("http://evil.example.com"); got != defaultDeepSeekBaseURL {
		t.Fatalf("insecure remote base should fallback: %q", got)
	}
}

func TestStateFilePermissions(t *testing.T) {
	server := testServer(t)
	defer server.Close()
	cfg := testConfig(t, server.URL, "")
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	info, err := os.Stat(cfg.DataFile)
	if err != nil {
		t.Fatal(err)
	}
	if perm := info.Mode().Perm(); perm != 0o600 {
		t.Fatalf("state file permissions = %o, want 600", perm)
	}
}

func TestRedactSecrets(t *testing.T) {
	svc := newService(Config{DeepSeekAPIKey: "sk-super-secret-key", RefreshToken: "refresh-secret"})
	got := svc.redact("Authorization: Bearer refresh-secret; key=sk-super-secret-key; other sk-abcdefghijklmnop")
	for _, leaked := range []string{"refresh-secret", "sk-super-secret-key", "sk-abcdefghijklmnop"} {
		if strings.Contains(got, leaked) {
			t.Fatalf("secret %q not redacted: %q", leaked, got)
		}
	}
	if !strings.Contains(got, "[REDACTED]") {
		t.Fatalf("expected redaction marker: %q", got)
	}
}

func TestNeedsRefresh(t *testing.T) {
	cfg := Config{DataFile: filepath.Join(t.TempDir(), "news.json"), RefreshInterval: 24 * time.Hour}
	svc := newService(cfg)
	if !svc.needsRefresh(fixedNow) {
		t.Fatal("empty service should need refresh")
	}
	svc.state.LastSuccessAt = timePtr(fixedNow)
	svc.state.FeedSignature = feedRegistrySignature(svc.cfg.Feeds)
	if svc.needsRefresh(fixedNow.Add(12 * time.Hour)) {
		t.Fatal("fresh state should not need refresh")
	}
	svc.state.FeedSignature = feedRegistrySignature([]Feed{{ID: "new", Name: "New Feed", URL: "https://example.com/feed.xml", Language: "en"}})
	if !svc.needsRefresh(fixedNow.Add(12 * time.Hour)) {
		t.Fatal("changed feed registry should need refresh")
	}
	svc.state.FeedSignature = ""
	if !svc.needsRefresh(fixedNow.Add(12 * time.Hour)) {
		t.Fatal("missing feed signature should need refresh")
	}
	svc.state.FeedSignature = feedRegistrySignature(svc.cfg.Feeds)
	lastAttempt := fixedNow.Add(25 * time.Hour)
	svc.state.LastAttemptAt = &lastAttempt
	if svc.needsRefresh(fixedNow.Add(25*time.Hour + 5*time.Minute)) {
		t.Fatal("recent failed attempt should be backed off")
	}
	if !svc.needsRefresh(fixedNow.Add(25*time.Hour + minRetryInterval + time.Minute)) {
		t.Fatal("stale state after backoff should need refresh")
	}
}

func TestConfigAndBadEnvFallbacks(t *testing.T) {
	t.Setenv("PORT", "")
	t.Setenv("NEWS_DATA_FILE", "")
	t.Setenv("NEWS_REFRESH_HOURS", "bad")
	t.Setenv("NEWS_MAX_ITEMS", "1")
	t.Setenv("NEWS_FETCH_TIMEOUT_SECONDS", "1")
	cfg := loadConfig()
	if cfg.Port != defaultPort || cfg.DataFile != defaultDataFile {
		t.Fatalf("unexpected defaults: %+v", cfg)
	}
	if cfg.RefreshInterval != defaultRefreshInterval || cfg.MaxItems != defaultMaxItems || cfg.FetchTimeout != defaultFetchTimeout {
		t.Fatalf("bad env values should fall back: %+v", cfg)
	}
	if cfg.DeepSeekBaseURL != defaultDeepSeekBaseURL || cfg.DeepSeekModel != defaultDeepSeekModel {
		t.Fatalf("unexpected deepseek defaults: %+v", cfg)
	}
	t.Setenv("NEWS_ALLOW_UNAUTHENTICATED_REFRESH", "1")
	if cfg = loadConfig(); !cfg.AllowUnauthenticatedRefresh {
		t.Fatal("explicit unauthenticated refresh opt-in not applied")
	}
	t.Setenv("NEWS_ALLOW_UNAUTHENTICATED_REFRESH", "")
	t.Setenv("NEWS_REFRESH_HOURS", "6")
	t.Setenv("NEWS_MAX_ITEMS", "50")
	t.Setenv("NEWS_FETCH_TIMEOUT_SECONDS", "10")
	cfg = loadConfig()
	if cfg.RefreshInterval != 6*time.Hour || cfg.MaxItems != 50 || cfg.FetchTimeout != 10*time.Second {
		t.Fatalf("env values not applied: %+v", cfg)
	}
}

func timePtr(t time.Time) *time.Time { return &t }
