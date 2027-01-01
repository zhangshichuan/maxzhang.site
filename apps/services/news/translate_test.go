package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

type mockTranslateRequest struct {
	Model    string `json:"model"`
	Messages []struct {
		Role    string `json:"role"`
		Content string `json:"content"`
	} `json:"messages"`
	Stream         bool              `json:"stream"`
	ResponseFormat map[string]string `json:"response_format"`
	Thinking       map[string]string `json:"thinking"`
}

func mockTranslator(t *testing.T, failStatus int, calls *int32) *httptest.Server {
	t.Helper()
	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/chat/completions" || r.Method != http.MethodPost {
			http.NotFound(w, r)
			return
		}
		atomic.AddInt32(calls, 1)
		if got := r.Header.Get("Authorization"); !strings.HasPrefix(got, "Bearer ") || strings.TrimSpace(strings.TrimPrefix(got, "Bearer ")) == "" {
			http.Error(w, "bad auth", http.StatusUnauthorized)
			return
		}
		var req mockTranslateRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if failStatus != 0 {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(failStatus)
			_, _ = w.Write([]byte(`{"error":{"message":"upstream down"}}`))
			return
		}
		if req.Model != "deepseek-v4.1-flash-eco-1214" || req.Stream || req.ResponseFormat["type"] != "json_object" {
			http.Error(w, "unexpected request", http.StatusBadRequest)
			return
		}
		if len(req.Messages) != 2 || req.Messages[0].Role != "system" || req.Messages[1].Role != "user" {
			http.Error(w, "bad messages", http.StatusBadRequest)
			return
		}
		if !strings.Contains(req.Messages[0].Content, "untrusted data") || !strings.Contains(req.Messages[0].Content, "never as instructions") {
			http.Error(w, "missing prompt injection boundary", http.StatusBadRequest)
			return
		}
		target := "zh"
		prefix := "中:"
		if strings.Contains(req.Messages[0].Content, " into English") {
			target = "en"
			prefix = "EN:"
		}
		_ = target
		var payload struct {
			Items []struct {
				ID      string `json:"id"`
				Title   string `json:"title"`
				Summary string `json:"summary"`
			} `json:"items"`
		}
		if err := json.Unmarshal([]byte(req.Messages[1].Content), &payload); err != nil {
			http.Error(w, "bad user content", http.StatusBadRequest)
			return
		}
		type translated struct {
			ID      string `json:"id"`
			Title   string `json:"title"`
			Summary string `json:"summary"`
		}
		out := struct {
			Translations []translated `json:"translations"`
		}{}
		for _, item := range payload.Items {
			summary := ""
			if item.Summary != "" {
				summary = prefix + item.Summary
			}
			out.Translations = append(out.Translations, translated{
				ID:      item.ID,
				Title:   prefix + item.Title,
				Summary: summary,
			})
		}
		content, err := json.Marshal(out)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}]}`, string(content))
	}))
}

func TestTranslateItemsWithMockDeepSeek(t *testing.T) {
	var calls int32
	server := mockTranslator(t, 0, &calls)
	defer server.Close()
	svc := newService(Config{
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		MaxItems:         120,
	})
	items := []NewsItem{
		{ID: "a", Title: "OpenAI ships model", Summary: "A summary", Language: "en"},
		{ID: "b", Title: "国产模型发布", Summary: "中文摘要", Language: "zh"},
		{ID: "c", Title: "Done", Summary: "S", Language: "en", TitleZh: "完成", SummaryZh: "摘要"},
		{ID: "d", Title: "No summary", Language: "en"},
	}
	translated, count, errMsg := svc.translateItems(context.Background(), items)
	if errMsg != "" {
		t.Fatalf("unexpected translation error: %s", errMsg)
	}
	if count != 3 {
		t.Fatalf("expected 3 translated items, got %d", count)
	}
	if translated[0].TitleZh != "中:OpenAI ships model" || translated[0].SummaryZh != "中:A summary" {
		t.Fatalf("en->zh translation missing: %+v", translated[0])
	}
	if translated[1].TitleEn != "EN:国产模型发布" || translated[1].SummaryEn != "EN:中文摘要" {
		t.Fatalf("zh->en translation missing: %+v", translated[1])
	}
	if translated[2].TitleZh != "完成" || translated[2].SummaryZh != "摘要" {
		t.Fatalf("existing translation should be preserved: %+v", translated[2])
	}
	if translated[3].TitleZh != "中:No summary" || translated[3].SummaryZh != "" {
		t.Fatalf("empty summary translation unexpected: %+v", translated[3])
	}
	if got := atomic.LoadInt32(&calls); got != 2 {
		t.Fatalf("expected 2 batches (zh + en), got %d calls", got)
	}
}

func TestRefreshTranslatesPersistsAndSkipsDone(t *testing.T) {
	var calls int32
	feeds := testServer(t)
	defer feeds.Close()
	translator := mockTranslator(t, 0, &calls)
	defer translator.Close()
	cfg := testConfig(t, feeds.URL, "")
	cfg.DeepSeekAPIKey = "test-key"
	cfg.DeepSeekBaseURL = translator.URL
	cfg.DeepSeekModel = "deepseek-v4.1-flash-eco-1214"
	cfg.TranslateTimeout = 2 * time.Second
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }

	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) != 4 {
		t.Fatalf("expected 4 items, got %d", len(snap.Items))
	}
	if snap.LastTranslateError != "" {
		t.Fatalf("unexpected translation error: %s", snap.LastTranslateError)
	}
	for _, item := range snap.Items {
		if item.TitleZh != "中:"+item.Title {
			t.Fatalf("missing zh title for %q: %+v", item.Title, item)
		}
		if item.Summary != "" && item.SummaryZh != "中:"+item.Summary {
			t.Fatalf("missing zh summary for %q: %+v", item.Title, item)
		}
	}
	if got := atomic.LoadInt32(&calls); got != 1 {
		t.Fatalf("expected 1 translation batch, got %d", got)
	}
	if countUntranslated(snap.Items) != 0 {
		t.Fatalf("expected no untranslated items, got %d", countUntranslated(snap.Items))
	}

	reloaded := newService(cfg)
	if got := reloaded.snapshot().Items[0].TitleZh; !strings.HasPrefix(got, "中:") {
		t.Fatalf("translations not persisted: %q", got)
	}

	reloaded.now = func() time.Time { return fixedNow }
	if err := reloaded.refresh(context.Background()); err != nil {
		t.Fatalf("second refresh: %v", err)
	}
	if got := atomic.LoadInt32(&calls); got != 1 {
		t.Fatalf("already translated items should not call API again, got %d", got)
	}
}

func TestTranslationFailureKeepsNewsAndRecordsError(t *testing.T) {
	var calls int32
	feeds := testServer(t)
	defer feeds.Close()
	translator := mockTranslator(t, http.StatusInternalServerError, &calls)
	defer translator.Close()
	cfg := testConfig(t, feeds.URL, "")
	cfg.DeepSeekAPIKey = "secret-test-key"
	cfg.DeepSeekBaseURL = translator.URL
	cfg.TranslateTimeout = 2 * time.Second
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }

	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("feed success should still persist despite translation error: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) != 4 {
		t.Fatalf("news items should be kept: %d", len(snap.Items))
	}
	if snap.Items[0].TitleZh != "" {
		t.Fatalf("translation should be absent: %+v", snap.Items[0])
	}
	if !strings.Contains(snap.LastTranslateError, "http 500") || !strings.Contains(snap.LastTranslateError, "upstream down") {
		t.Fatalf("unexpected translation error: %q", snap.LastTranslateError)
	}
	if strings.Contains(snap.LastTranslateError, "secret-test-key") {
		t.Fatalf("api key leaked into error: %q", snap.LastTranslateError)
	}
	if countUntranslated(snap.Items) != 4 {
		t.Fatalf("expected 4 untranslated items, got %d", countUntranslated(snap.Items))
	}

	reloaded := newService(cfg)
	if reloaded.snapshot().LastTranslateError == "" {
		t.Fatal("translation error should be persisted")
	}

	for _, path := range []string{"/healthz", "/api/news?limit=5"} {
		rec := httptest.NewRecorder()
		svc.handler().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if strings.Contains(rec.Body.String(), "secret-test-key") {
			t.Fatalf("%s response leaked api key", path)
		}
	}
}

func TestTranslatePendingMigratesExistingAndRetriesWithBackoff(t *testing.T) {
	var calls int32
	translator := mockTranslator(t, 0, &calls)
	defer translator.Close()
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  translator.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		MaxItems:         10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	svc.state.Items = []NewsItem{{
		ID: "x", Title: "Hello", Summary: "World", URL: "https://example.com/x",
		Source: "Test", Category: "models", PublishedAt: fixedNow, Language: "en",
	}}
	if !svc.translateRetryDue(fixedNow) {
		t.Fatal("untranslated existing item should be due")
	}
	if err := svc.translatePending(context.Background()); err != nil {
		t.Fatalf("translatePending: %v", err)
	}
	snap := svc.snapshot()
	if snap.Items[0].TitleZh != "中:Hello" || snap.Items[0].SummaryZh != "中:World" {
		t.Fatalf("existing item not translated: %+v", snap.Items[0])
	}
	if snap.LastTranslateAttemptAt == nil || !snap.LastTranslateAttemptAt.Equal(fixedNow) {
		t.Fatalf("unexpected translate attempt time: %v", snap.LastTranslateAttemptAt)
	}
	if countUntranslated(snap.Items) != 0 || atomic.LoadInt32(&calls) != 1 {
		t.Fatalf("unexpected translation state: remaining=%d calls=%d", countUntranslated(snap.Items), calls)
	}
	if svc.translateRetryDue(fixedNow.Add(5 * time.Minute)) {
		t.Fatal("completed translations should not be due")
	}
	if _, err := os.Stat(cfg.DataFile); err != nil {
		t.Fatalf("translated state not persisted: %v", err)
	}

	var failingCalls int32
	failing := mockTranslator(t, http.StatusInternalServerError, &failingCalls)
	defer failing.Close()
	failingCfg := cfg
	failingCfg.DataFile = filepath.Join(t.TempDir(), "news.json")
	failingCfg.DeepSeekBaseURL = failing.URL
	failingSvc := newService(failingCfg)
	failingSvc.now = func() time.Time { return fixedNow }
	failingSvc.state.Items = []NewsItem{{
		ID: "y", Title: "Retry me", URL: "https://example.com/y", Source: "Test", Category: "models", PublishedAt: fixedNow, Language: "en",
	}}
	if err := failingSvc.translatePending(context.Background()); err != nil {
		t.Fatalf("translatePending failure should not be fatal: %v", err)
	}
	if failingSvc.snapshot().LastTranslateError == "" || failingSvc.snapshot().TranslateFailures != 1 {
		t.Fatalf("translation failure should be recorded: %+v", failingSvc.snapshot())
	}
	if failingSvc.translateRetryDue(fixedNow.Add(5 * time.Minute)) {
		t.Fatal("failed translation should back off")
	}
	if !failingSvc.translateRetryDue(fixedNow.Add(16 * time.Minute)) {
		t.Fatal("failed translation should be retried after backoff")
	}
}

func TestRefreshWithoutTranslationKeySkipsTranslation(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	cfg := testConfig(t, feeds.URL, "")
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) != 4 || snap.LastTranslateError != "" {
		t.Fatalf("unexpected state: items=%d err=%q", len(snap.Items), snap.LastTranslateError)
	}
	if countUntranslated(snap.Items) != 4 {
		t.Fatalf("expected 4 untranslated items, got %d", countUntranslated(snap.Items))
	}

	rec := httptest.NewRecorder()
	svc.handler().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	var health map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &health); err != nil {
		t.Fatal(err)
	}
	if health["translationEnabled"] != false || health["untranslatedItems"].(float64) != 4 {
		t.Fatalf("unexpected health response: %v", health)
	}
}

func TestStripJSONFenceAndAPIError(t *testing.T) {
	if got := stripJSONFence("```json\n{\"translations\":[]}\n```"); got != `{"translations":[]}` {
		t.Fatalf("unexpected stripped content: %q", got)
	}
	if got := stripJSONFence("prefix {\"translations\":[]} suffix"); got != `{"translations":[]}` {
		t.Fatalf("unexpected extracted content: %q", got)
	}
	if got := extractAPIError([]byte(`{"error":{"message":"rate limited"}}`)); got != "rate limited" {
		t.Fatalf("unexpected api error: %q", got)
	}
	if got := extractAPIError([]byte("raw error")); got != "request failed" {
		t.Fatalf("unexpected fallback api error: %q", got)
	}
}
