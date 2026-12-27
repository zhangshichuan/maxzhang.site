package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
	"unicode/utf8"
)

var articleTestExcerpt = strings.TrimSpace(strings.Repeat(
	"Grounded reporting adds concrete mechanisms, people, numbers, and context to the daily brief. ", 4))

func stubArticleFetcherSuccess(svc *service) {
	svc.articleFetcher = func(context.Context, string) (string, error) {
		return articleTestExcerpt, nil
	}
}

func TestEnsureArticleTextsFetchesAndCaches(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	var mu sync.Mutex
	calls := map[string]int{}
	svc.articleFetcher = func(_ context.Context, rawURL string) (string, error) {
		mu.Lock()
		calls[rawURL]++
		mu.Unlock()
		return articleTestExcerpt, nil
	}
	recent := fixedNow.Add(-time.Hour)
	stale := fixedNow.Add(-25 * time.Hour)
	exact := fixedNow.Add(-articleRetryInterval)
	oldErr := "previous failure"
	items := []NewsItem{
		{ID: "missing", URL: "https://93.184.216.34/missing"},
		{ID: "cached", URL: "https://93.184.216.34/cached", ArticleText: "existing excerpt", ArticleFetchedAt: &recent},
		{ID: "recent-failure", URL: "https://93.184.216.34/recent-failure", ArticleFetchedAt: &recent, ArticleError: oldErr},
		{ID: "stale-failure", URL: "https://93.184.216.34/stale-failure", ArticleFetchedAt: &stale, ArticleError: oldErr},
		{ID: "edge-failure", URL: "https://93.184.216.34/edge-failure", ArticleFetchedAt: &exact, ArticleError: oldErr},
		{ID: "no-url", URL: ""},
	}
	got, changed, err := svc.ensureArticleTexts(context.Background(), items, fixedNow)
	if err != nil {
		t.Fatalf("ensureArticleTexts error = %v", err)
	}
	if !changed {
		t.Fatal("ensureArticleTexts should report changes")
	}
	if items[0].ArticleText != "" || items[0].ArticleFetchedAt != nil {
		t.Fatalf("input items must not be mutated: %+v", items[0])
	}
	if len(got) != len(items) {
		t.Fatalf("result length = %d, want %d", len(got), len(items))
	}
	wantCalls := map[string]int{
		"https://93.184.216.34/missing":       1,
		"https://93.184.216.34/stale-failure": 1,
		"https://93.184.216.34/edge-failure":  1,
	}
	mu.Lock()
	if len(calls) != len(wantCalls) {
		mu.Unlock()
		t.Fatalf("unexpected fetch calls: %+v", calls)
	}
	for rawURL, want := range wantCalls {
		if calls[rawURL] != want {
			mu.Unlock()
			t.Fatalf("fetch calls for %s = %d, want %d", rawURL, calls[rawURL], want)
		}
	}
	mu.Unlock()

	byID := map[string]NewsItem{}
	for _, item := range got {
		byID[item.ID] = item
	}
	for _, id := range []string{"missing", "stale-failure", "edge-failure"} {
		item := byID[id]
		if item.ArticleText != articleTestExcerpt || item.ArticleError != "" {
			t.Fatalf("item %s should be enriched and clear its error: %+v", id, item)
		}
		if item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(fixedNow) {
			t.Fatalf("item %s timestamp = %v, want %v", id, item.ArticleFetchedAt, fixedNow)
		}
	}
	if item := byID["cached"]; item.ArticleText != "existing excerpt" || item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(recent) {
		t.Fatalf("cached item should be untouched: %+v", item)
	}
	if item := byID["recent-failure"]; item.ArticleText != "" || item.ArticleError != oldErr || item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(recent) {
		t.Fatalf("recent failure should be skipped within 24h: %+v", item)
	}
	if item := byID["no-url"]; item.ArticleFetchedAt != nil || item.ArticleError != "" || item.ArticleText != "" {
		t.Fatalf("item without URL should be skipped: %+v", item)
	}

	got2, changed2, err := svc.ensureArticleTexts(context.Background(), got, fixedNow.Add(time.Hour))
	if err != nil || changed2 {
		t.Fatalf("second pass should be a no-op: changed=%v err=%v", changed2, err)
	}
	if len(got2) != len(got) {
		t.Fatalf("second pass length = %d, want %d", len(got2), len(got))
	}
	mu.Lock()
	if len(calls) != len(wantCalls) {
		mu.Unlock()
		t.Fatalf("second pass should not fetch again: %+v", calls)
	}
	mu.Unlock()

	// After 24h an empty excerpt is retried; a stored excerpt never is.
	retryItems := []NewsItem{
		{ID: "retry", URL: "https://93.184.216.34/retry", ArticleFetchedAt: &stale, ArticleError: "old"},
		{ID: "have", URL: "https://93.184.216.34/have", ArticleText: "existing", ArticleFetchedAt: &stale},
	}
	got3, changed3, err := svc.ensureArticleTexts(context.Background(), retryItems, fixedNow)
	if err != nil || !changed3 {
		t.Fatalf("stale empty excerpt should retry: changed=%v err=%v", changed3, err)
	}
	if got3[0].ArticleText != articleTestExcerpt || got3[0].ArticleError != "" {
		t.Fatalf("stale failure should be retried and cleared: %+v", got3[0])
	}
	if got3[0].ArticleFetchedAt == nil || !got3[0].ArticleFetchedAt.Equal(fixedNow) {
		t.Fatalf("retried item timestamp = %v, want %v", got3[0].ArticleFetchedAt, fixedNow)
	}
	if got3[1].ArticleText != "existing" {
		t.Fatalf("existing excerpt should be kept: %+v", got3[1])
	}
	mu.Lock()
	if calls["https://93.184.216.34/retry"] != 1 || calls["https://93.184.216.34/have"] != 0 {
		mu.Unlock()
		t.Fatalf("unexpected retry calls: %+v", calls)
	}
	mu.Unlock()
}

func TestEnsureArticleTextsBoundsConcurrencyAndTimeout(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	var (
		mu        sync.Mutex
		active    int
		maxActive int
		calls     int
	)
	release := make(chan struct{})
	started := make(chan struct{}, 9)
	svc.articleFetcher = func(_ context.Context, _ string) (string, error) {
		mu.Lock()
		active++
		calls++
		if active > maxActive {
			maxActive = active
		}
		mu.Unlock()
		started <- struct{}{}
		<-release
		mu.Lock()
		active--
		mu.Unlock()
		return articleTestExcerpt, nil
	}
	items := make([]NewsItem, 0, 9)
	for i := 0; i < 9; i++ {
		items = append(items, NewsItem{ID: fmt.Sprintf("c%d", i), URL: fmt.Sprintf("https://93.184.216.34/c%d", i)})
	}
	type ensureResult struct {
		items   []NewsItem
		changed bool
		err     error
	}
	done := make(chan ensureResult, 1)
	go func() {
		got, changed, err := svc.ensureArticleTexts(context.Background(), items, fixedNow)
		done <- ensureResult{got, changed, err}
	}()
	for i := 0; i < articleFetchConcurrency; i++ {
		select {
		case <-started:
		case <-time.After(2 * time.Second):
			close(release)
			t.Fatalf("only %d article fetches started", i)
		}
	}
	select {
	case <-started:
		close(release)
		t.Fatal("more than articleFetchConcurrency fetches ran concurrently")
	case <-time.After(50 * time.Millisecond):
	}
	mu.Lock()
	if maxActive != articleFetchConcurrency {
		activeNow := maxActive
		mu.Unlock()
		close(release)
		t.Fatalf("max active fetches = %d, want %d", activeNow, articleFetchConcurrency)
	}
	mu.Unlock()
	close(release)
	var res ensureResult
	select {
	case res = <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("ensureArticleTexts did not finish")
	}
	if res.err != nil || !res.changed {
		t.Fatalf("ensureArticleTexts = changed=%v err=%v", res.changed, res.err)
	}
	mu.Lock()
	if calls != 9 || maxActive != articleFetchConcurrency {
		gotCalls, gotMax := calls, maxActive
		mu.Unlock()
		t.Fatalf("calls=%d maxActive=%d, want 9 and %d", gotCalls, gotMax, articleFetchConcurrency)
	}
	mu.Unlock()
	for _, item := range res.items {
		if item.ArticleText != articleTestExcerpt {
			t.Fatalf("item %s missing excerpt: %+v", item.ID, item)
		}
	}

	// Every article fetch gets the 8s per-article deadline.
	svc2 := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	var (
		deadlineMu sync.Mutex
		deadlines  []time.Time
	)
	svc2.articleFetcher = func(ctx context.Context, _ string) (string, error) {
		deadline, ok := ctx.Deadline()
		if !ok {
			return "", errors.New("missing article deadline")
		}
		deadlineMu.Lock()
		deadlines = append(deadlines, deadline)
		deadlineMu.Unlock()
		return articleTestExcerpt, nil
	}
	before := time.Now()
	if _, _, err := svc2.ensureArticleTexts(context.Background(), []NewsItem{{ID: "t", URL: "https://93.184.216.34/t"}}, fixedNow); err != nil {
		t.Fatalf("ensureArticleTexts timeout probe: %v", err)
	}
	deadlineMu.Lock()
	defer deadlineMu.Unlock()
	if len(deadlines) != 1 {
		t.Fatalf("expected 1 deadline, got %d", len(deadlines))
	}
	remaining := deadlines[0].Sub(before)
	if remaining > articleFetchTimeout+time.Second || remaining < articleFetchTimeout-2*time.Second {
		t.Fatalf("article fetch deadline %s away, want about %s", remaining, articleFetchTimeout)
	}
}

func TestEnsureArticleTextsRecordsFailuresSafely(t *testing.T) {
	cfg := Config{
		DataFile:       filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey: "sk-super-secret-key",
		RefreshToken:   "refresh-secret",
	}
	svc := newService(cfg)
	var mu sync.Mutex
	calls := 0
	svc.articleFetcher = func(_ context.Context, rawURL string) (string, error) {
		mu.Lock()
		calls++
		mu.Unlock()
		switch {
		case strings.HasSuffix(rawURL, "/error"):
			return "", fmt.Errorf("fetch failed: Bearer refresh-secret sk-super-secret-key %s", strings.Repeat("x", 500))
		case strings.HasSuffix(rawURL, "/short"):
			return "tiny", nil
		case strings.HasSuffix(rawURL, "/deadline"):
			return "", context.DeadlineExceeded
		default:
			return "", errors.New("boom")
		}
	}
	items := []NewsItem{
		{ID: "error", URL: "https://93.184.216.34/error"},
		{ID: "short", URL: "https://93.184.216.34/short"},
		{ID: "deadline", URL: "https://93.184.216.34/deadline"},
		{ID: "keep", URL: "https://93.184.216.34/keep", ArticleText: "keep existing excerpt"},
	}
	got, changed, err := svc.ensureArticleTexts(context.Background(), items, fixedNow)
	if err != nil {
		t.Fatalf("article failures must not be returned: %v", err)
	}
	if !changed || len(got) != len(items) {
		t.Fatalf("ensureArticleTexts = changed=%v len=%d", changed, len(got))
	}
	byID := map[string]NewsItem{}
	for _, item := range got {
		byID[item.ID] = item
	}
	errItem := byID["error"]
	if errItem.ArticleText != "" || errItem.ArticleError == "" || errItem.ArticleFetchedAt == nil || !errItem.ArticleFetchedAt.Equal(fixedNow) {
		t.Fatalf("unexpected failure item state: %+v", errItem)
	}
	if n := utf8.RuneCountInString(errItem.ArticleError); n > articleErrorMaxRunes {
		t.Fatalf("article error has %d runes, want <= %d", n, articleErrorMaxRunes)
	}
	for _, leaked := range []string{"sk-super-secret-key", "refresh-secret"} {
		if strings.Contains(errItem.ArticleError, leaked) {
			t.Fatalf("article error leaked %q: %q", leaked, errItem.ArticleError)
		}
	}
	if !strings.Contains(errItem.ArticleError, "[REDACTED]") {
		t.Fatalf("article error should carry redaction marker: %q", errItem.ArticleError)
	}
	if item := byID["short"]; item.ArticleText != "" || !strings.Contains(item.ArticleError, "article text too short") || item.ArticleFetchedAt == nil {
		t.Fatalf("short excerpt should be recorded as a failure: %+v", item)
	}
	if item := byID["deadline"]; item.ArticleText != "" || !strings.Contains(item.ArticleError, "deadline exceeded") || item.ArticleFetchedAt == nil {
		t.Fatalf("per-article timeout should be recorded: %+v", item)
	}
	if item := byID["keep"]; item.ArticleText != "keep existing excerpt" || !strings.Contains(item.ArticleError, "boom") || item.ArticleFetchedAt == nil {
		t.Fatalf("existing excerpt should survive a failed refetch: %+v", item)
	}

	// Recent failed attempts are skipped, so the day does not retry each pass.
	_, changed, err = svc.ensureArticleTexts(context.Background(), got, fixedNow.Add(time.Hour))
	if err != nil || changed {
		t.Fatalf("recent failed attempts should be cached: changed=%v err=%v", changed, err)
	}
	mu.Lock()
	defer mu.Unlock()
	if calls != len(items) {
		t.Fatalf("fetch calls = %d, want %d", calls, len(items))
	}
}

func TestEnsureArticleTextsBlocksUnsafeURLs(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	if svc.articleFetcher == nil {
		t.Fatal("default article fetcher should be installed")
	}
	urls := []string{
		"ftp://93.184.216.34/article",
		"file:///etc/passwd",
		"javascript:alert(1)",
		"http://127.0.0.1/article",
		"http://localhost/article",
		"http://[::1]/article",
		"http://10.0.0.5/article",
		"http://169.254.169.254/latest/meta-data",
		"://bad-url",
	}
	items := make([]NewsItem, 0, len(urls))
	for i, rawURL := range urls {
		items = append(items, NewsItem{ID: fmt.Sprintf("u%d", i), URL: rawURL})
	}
	got, changed, err := svc.ensureArticleTexts(context.Background(), items, fixedNow)
	if err != nil {
		t.Fatalf("blocked urls must not return an error: %v", err)
	}
	if !changed {
		t.Fatal("blocked urls should record attempts")
	}
	for i, item := range got {
		if item.ArticleText != "" {
			t.Fatalf("blocked url %q extracted text: %q", urls[i], item.ArticleText)
		}
		if item.ArticleError == "" {
			t.Fatalf("blocked url %q should record an error", urls[i])
		}
		if item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(fixedNow) {
			t.Fatalf("blocked url %q timestamp = %v, want %v", urls[i], item.ArticleFetchedAt, fixedNow)
		}
	}
	if err := validateArticleURL(context.Background(), "https://1.1.1.1/article"); err != nil {
		t.Fatalf("public IP literal should be allowed: %v", err)
	}
}

func TestEnsureArticleTextsContextCancellation(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	fetchCalled := false
	svc.articleFetcher = func(context.Context, string) (string, error) {
		fetchCalled = true
		return articleTestExcerpt, nil
	}
	items := []NewsItem{{ID: "a", URL: "https://93.184.216.34/a"}}
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	got, changed, err := svc.ensureArticleTexts(ctx, items, fixedNow)
	if !errors.Is(err, context.Canceled) {
		t.Fatalf("err = %v, want context.Canceled", err)
	}
	if changed || fetchCalled || got[0].ArticleFetchedAt != nil {
		t.Fatalf("cancelled context should skip work: changed=%v called=%v item=%+v", changed, fetchCalled, got[0])
	}

	// Cancellation during an in-flight fetch leaves the item unattempted.
	svc2 := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	svc2.articleFetcher = func(ctx context.Context, _ string) (string, error) {
		<-ctx.Done()
		return "", ctx.Err()
	}
	ctx2, cancel2 := context.WithCancel(context.Background())
	done := make(chan struct{})
	var (
		got2     []NewsItem
		changed2 bool
		err2     error
	)
	go func() {
		got2, changed2, err2 = svc2.ensureArticleTexts(ctx2, []NewsItem{{ID: "b", URL: "https://93.184.216.34/b"}}, fixedNow)
		close(done)
	}()
	time.Sleep(20 * time.Millisecond)
	cancel2()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("ensureArticleTexts did not stop after cancellation")
	}
	if !errors.Is(err2, context.Canceled) {
		t.Fatalf("err2 = %v, want context.Canceled", err2)
	}
	if changed2 || got2[0].ArticleFetchedAt != nil || got2[0].ArticleError != "" {
		t.Fatalf("cancelled in-flight fetch should not be recorded: changed=%v item=%+v", changed2, got2[0])
	}
}

func TestLoadStateSanitizesArticleFields(t *testing.T) {
	path := filepath.Join(t.TempDir(), "news.json")
	stamp := fixedNow.UTC()
	rawText := "<p>Hello&nbsp;<strong>world</strong></p>\x00 " + strings.Repeat("字", articleMaxRunes+400)
	rawError := "<b>" + strings.Repeat("e", articleErrorMaxRunes+100) + "</b>"
	persisted := state{Items: []NewsItem{{
		ID: "a", Title: "Title", URL: "https://93.184.216.34/a", Source: "S", Category: "models", Language: "en",
		ArticleText: rawText, ArticleFetchedAt: &stamp, ArticleError: rawError,
	}}}
	data, err := json.Marshal(persisted)
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, data, 0o600); err != nil {
		t.Fatal(err)
	}
	loaded, err := loadState(path)
	if err != nil {
		t.Fatalf("loadState: %v", err)
	}
	if len(loaded.Items) != 1 {
		t.Fatalf("items = %d, want 1", len(loaded.Items))
	}
	item := loaded.Items[0]
	if strings.Contains(item.ArticleText, "<") || strings.Contains(item.ArticleText, "\x00") {
		t.Fatalf("article text was not sanitized: %q", item.ArticleText)
	}
	if n := utf8.RuneCountInString(item.ArticleText); n > articleMaxRunes {
		t.Fatalf("article text has %d runes, want <= %d", n, articleMaxRunes)
	}
	if !strings.HasPrefix(item.ArticleText, "Hello world") {
		prefix := []rune(item.ArticleText)
		if len(prefix) > 20 {
			prefix = prefix[:20]
		}
		t.Fatalf("article text prefix = %q", string(prefix))
	}
	if strings.Contains(item.ArticleError, "<b>") {
		t.Fatalf("article error was not sanitized: %q", item.ArticleError)
	}
	if n := utf8.RuneCountInString(item.ArticleError); n > articleErrorMaxRunes {
		t.Fatalf("article error has %d runes, want <= %d", n, articleErrorMaxRunes)
	}
	if item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(stamp) {
		t.Fatalf("article timestamp lost: %v", item.ArticleFetchedAt)
	}

	// A small HTML fragment is normalized for readability.
	smallPath := filepath.Join(t.TempDir(), "small.json")
	small := state{Items: []NewsItem{{
		ID: "b", Title: "T", URL: "https://93.184.216.34/b",
		ArticleText: "<p>Hello&nbsp;<strong>world</strong></p>", ArticleError: "<b>oops</b>",
	}}}
	smallData, err := json.Marshal(small)
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(smallPath, smallData, 0o600); err != nil {
		t.Fatal(err)
	}
	smallLoaded, err := loadState(smallPath)
	if err != nil {
		t.Fatalf("loadState small: %v", err)
	}
	if got := smallLoaded.Items[0].ArticleText; got != "Hello world" {
		t.Fatalf("sanitized article text = %q, want %q", got, "Hello world")
	}
	if got := smallLoaded.Items[0].ArticleError; got != "oops" {
		t.Fatalf("sanitized article error = %q, want %q", got, "oops")
	}
}

func TestNewsAPIAndHealthzOmitArticleFields(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json"), MaxItems: 10})
	stamp := fixedNow.UTC()
	svc.state.Items = []NewsItem{{
		ID: "hidden", Title: "Hidden article fields", URL: "https://93.184.216.34/hidden", Source: "Source",
		Category: "models", PublishedAt: fixedNow, FetchedAt: fixedNow, Language: "en",
		TitleZh: "隐藏文章字段", TitleEn: "Hidden article fields", SummaryEn: "Summary",
		ArticleText:      "SECRET ARTICLE EXCERPT " + articleTestExcerpt,
		ArticleFetchedAt: &stamp,
		ArticleError:     "SECRET ERROR DETAIL",
	}}
	handler := svc.handler()
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/news", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/news status=%d", rec.Code)
	}
	body := rec.Body.String()
	for _, forbidden := range []string{"articleText", "articleFetchedAt", "articleError", "SECRET ARTICLE EXCERPT", "SECRET ERROR DETAIL"} {
		if strings.Contains(body, forbidden) {
			t.Fatalf("GET /api/news leaked %q: %s", forbidden, body)
		}
	}
	var response newsResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if len(response.Items) != 1 || response.Items[0].ID != "hidden" || response.Items[0].TitleEn != "Hidden article fields" {
		t.Fatalf("unexpected news response items: %+v", response.Items)
	}
	snap := svc.snapshot()
	item := snap.Items[0]
	if item.ArticleText == "" || item.ArticleFetchedAt == nil || item.ArticleError != "SECRET ERROR DETAIL" {
		t.Fatalf("API response must not mutate stored article fields: %+v", item)
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /healthz status=%d", rec.Code)
	}
	if strings.Contains(rec.Body.String(), "SECRET") {
		t.Fatalf("healthz leaked article fields: %s", rec.Body.String())
	}
}

func TestMergeItemsPreservesArticleFields(t *testing.T) {
	stamp := fixedNow.Add(-2 * time.Hour)
	previous := NewsItem{
		ID: "dup", Title: "Old title", URL: "https://93.184.216.34/dup", Source: "Source",
		Category: "models", Summary: "old", PublishedAt: fixedNow.Add(-3 * time.Hour),
		ArticleText: "original excerpt", ArticleFetchedAt: &stamp, ArticleError: "old error",
	}
	incoming := NewsItem{
		ID: "dup", Title: "New title", URL: "https://93.184.216.34/dup", Source: "Source",
		Category: "models", Summary: "new", PublishedAt: fixedNow.Add(-2*time.Hour - 30*time.Minute),
	}
	merged := mergeItems([]NewsItem{previous}, []NewsItem{incoming}, fixedNow, 30*24*time.Hour, 10)
	if len(merged) != 1 {
		t.Fatalf("merged items = %d, want 1", len(merged))
	}
	got := merged[0]
	if got.Title != "New title" {
		t.Fatalf("incoming newer item should replace metadata: %+v", got)
	}
	if got.ArticleText != "original excerpt" || got.ArticleFetchedAt == nil || !got.ArticleFetchedAt.Equal(stamp) || got.ArticleError != "old error" {
		t.Fatalf("article fields were not preserved: %+v", got)
	}

	// Equal published time keeps the stored item and its fields.
	prevNoSummary := previous
	prevNoSummary.Summary = ""
	merged = mergeItems([]NewsItem{prevNoSummary}, []NewsItem{{
		ID: "dup", Title: "Same time", URL: "https://93.184.216.34/dup", PublishedAt: prevNoSummary.PublishedAt, Summary: "new summary",
	}}, fixedNow, 30*24*time.Hour, 10)
	if got := merged[0]; got.ArticleText != "original excerpt" || got.Summary != "new summary" || got.ArticleFetchedAt == nil || got.ArticleError != "old error" {
		t.Fatalf("equal-time merge lost article fields: %+v", got)
	}

	// An incoming duplicate that already carries article fields is kept as-is.
	newStamp := fixedNow.Add(-time.Hour)
	merged = mergeItems([]NewsItem{previous}, []NewsItem{{
		ID: "dup", Title: "Enriched incoming", URL: "https://93.184.216.34/dup",
		PublishedAt: fixedNow.Add(-time.Hour), ArticleText: "new excerpt", ArticleFetchedAt: &newStamp,
	}}, fixedNow, 30*24*time.Hour, 10)
	if got := merged[0]; got.ArticleText != "new excerpt" || got.ArticleFetchedAt == nil || !got.ArticleFetchedAt.Equal(newStamp) || got.ArticleError != "" {
		t.Fatalf("incoming article fields should win: %+v", got)
	}
}

func TestRefreshPreservesArticleFields(t *testing.T) {
	server := testServer(t)
	defer server.Close()
	cfg := testConfig(t, server.URL, "")
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	stamp := fixedNow.Add(-time.Hour)
	current := svc.snapshot()
	if len(current.Items) != 4 {
		t.Fatalf("expected 4 items, got %d", len(current.Items))
	}
	for i := range current.Items {
		current.Items[i].ArticleText = "stored excerpt " + current.Items[i].ID
		current.Items[i].ArticleFetchedAt = &stamp
		current.Items[i].ArticleError = "stored error"
	}
	svc.mu.Lock()
	svc.state = current
	svc.mu.Unlock()
	svc.now = func() time.Time { return fixedNow.Add(time.Hour) }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("second refresh: %v", err)
	}
	after := svc.snapshot()
	if len(after.Items) != 4 {
		t.Fatalf("expected 4 items after refresh, got %d", len(after.Items))
	}
	for _, item := range after.Items {
		if item.ArticleText != "stored excerpt "+item.ID || item.ArticleError != "stored error" {
			t.Fatalf("refresh dropped article fields: %+v", item)
		}
		if item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(stamp) {
			t.Fatalf("refresh dropped article timestamp: %+v", item)
		}
	}
	reloaded := newService(cfg)
	for _, item := range reloaded.snapshot().Items {
		if item.ArticleText != "stored excerpt "+item.ID || item.ArticleFetchedAt == nil || item.ArticleError != "stored error" {
			t.Fatalf("refresh persistence lost article fields: %+v", item)
		}
	}
}
