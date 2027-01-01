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

const (
	digestTestZhSentence = "多家公司在当天公布了模型推理与机器人业务的新进展，涉及价格调整、工具更新和工厂试点安排。"
	digestTestEnSentence = "Several companies announced model pricing updates and factory pilot programs on the same day, with details published in their own briefings."
)

var (
	digestTestHeadingsZh = []string{"模型与工具动态", "机器人与产业动向", "开源社区更新", "行业资本与政策", "产品与平台变化", "研究与应用进展"}
	digestTestHeadingsEn = []string{"Model and tool updates", "Robotics and industry", "Open-source community", "Funding and policy", "Product and platform shifts", "Research and applications"}
)

func digestTestParagraphs(target, count int, sentence, joiner string) []string {
	if count < 1 {
		count = 1
	}
	per := target / count
	if per < 1 {
		per = 1
	}
	sentenceRunes := utf8.RuneCountInString(sentence)
	out := make([]string, 0, count)
	for i := 0; i < count; i++ {
		reps := per / sentenceRunes
		if reps*sentenceRunes < per {
			reps++
		}
		if reps < 1 {
			reps = 1
		}
		var b strings.Builder
		for r := 0; r < reps; r++ {
			if r > 0 && joiner != "" {
				b.WriteString(joiner)
			}
			b.WriteString(sentence)
		}
		out = append(out, b.String())
	}
	return out
}

func digestTestSectionCount(n int) int {
	if n < 1 {
		n = 1
	}
	switch {
	case n > 30:
		return 6
	case n > 16:
		return 5
	case n > 8:
		return 4
	case n > 3:
		return 3
	case n > 1:
		return 2
	default:
		return 1
	}
}

func digestCandidateFromParagraphs(n int, zhParagraphs, enParagraphs []string) digestCandidate {
	if n < 1 {
		n = 1
	}
	sectionCount := digestTestSectionCount(n)
	sections := make([]digestSectionCandidate, 0, sectionCount)
	start := 1
	for i := 0; i < sectionCount; i++ {
		size := n / sectionCount
		if i < n%sectionCount {
			size++
		}
		end := start + size - 1
		covers := make([]int, 0, size)
		for idx := start; idx <= end; idx++ {
			covers = append(covers, idx)
		}
		start = end + 1
		sections = append(sections, digestSectionCandidate{
			HeadingZh:    digestTestHeadingsZh[i],
			HeadingEn:    digestTestHeadingsEn[i],
			ParagraphsZh: []digestParagraphCandidate{{Text: zhParagraphs[i+1], Covers: append([]int(nil), covers...)}},
			ParagraphsEn: []digestParagraphCandidate{{Text: enParagraphs[i+1], Covers: append([]int(nil), covers...)}},
		})
	}
	return digestCandidate{
		TitleZh:  "模型降价与机器人落地进展",
		TitleEn:  "Model price cuts and robotics pilots advance",
		LeadZh:   []digestParagraphCandidate{{Text: zhParagraphs[0], Covers: []int{}}},
		LeadEn:   []digestParagraphCandidate{{Text: enParagraphs[0], Covers: []int{}}},
		Sections: sections,
	}
}

func validDigestCandidateFor(n int) digestCandidate {
	if n < 1 {
		n = 1
	}
	paragraphCount := 1 + digestTestSectionCount(n)
	zhParagraphs := digestTestParagraphs(digestBoundsZh(n).Target, paragraphCount, digestTestZhSentence, "")
	enParagraphs := digestTestParagraphs(digestBoundsEn(n).Target, paragraphCount, digestTestEnSentence, " ")
	return digestCandidateFromParagraphs(n, zhParagraphs, enParagraphs)
}

// digestTestExactParagraphs distributes total runes across count paragraphs,
// each at least minRunes, for exact length-boundary tests.
func digestTestExactParagraphs(total, count int, sentence, joiner string, minRunes int) []string {
	if count < 1 {
		count = 1
	}
	baseLen, remainder := total/count, total%count
	sentenceRunes := utf8.RuneCountInString(sentence)
	joinerRunes := utf8.RuneCountInString(joiner)
	out := make([]string, 0, count)
	for i := 0; i < count; i++ {
		length := baseLen
		if i < remainder {
			length++
		}
		if length < minRunes {
			length = minRunes
		}
		var b strings.Builder
		written := 0
		for written < length {
			if written > 0 {
				b.WriteString(joiner)
				written += joinerRunes
			}
			b.WriteString(sentence)
			written += sentenceRunes
		}
		runes := []rune(b.String())
		out = append(out, string(runes[:length]))
	}
	return out
}

func digestExactCandidateFor(n, zhTotal, enTotal int) digestCandidate {
	if n < 1 {
		n = 1
	}
	paragraphCount := 1 + digestTestSectionCount(n)
	zhParagraphs := digestTestExactParagraphs(zhTotal, paragraphCount, digestTestZhSentence, "", digestMinParagraphZhRunes)
	enParagraphs := digestTestExactParagraphs(enTotal, paragraphCount, digestTestEnSentence, " ", digestMinParagraphEnRunes)
	return digestCandidateFromParagraphs(n, zhParagraphs, enParagraphs)
}

type digestMockRequest struct {
	System    string
	Messages  []map[string]string
	User      string
	MaxTokens int
}

type digestMock struct {
	mu             sync.Mutex
	translateCalls int
	digestCalls    int
	requests       []digestMockRequest
	reply          func(call int, req digestMockRequest) (int, string)
}

func writeMockCompletion(w http.ResponseWriter, content string, promptTokens, completionTokens int) {
	payload := map[string]any{
		"choices": []any{map[string]any{"message": map[string]string{"content": content}}},
		"usage":   map[string]int{"prompt_tokens": promptTokens, "completion_tokens": completionTokens},
	}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(payload)
}

func newDigestMock(t *testing.T, reply func(call int, req digestMockRequest) (int, string)) (*httptest.Server, *digestMock) {
	t.Helper()
	mock := &digestMock{reply: reply}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/chat/completions" || r.Method != http.MethodPost {
			http.NotFound(w, r)
			return
		}
		if !strings.HasPrefix(r.Header.Get("Authorization"), "Bearer ") {
			http.Error(w, "bad auth", http.StatusUnauthorized)
			return
		}
		var payload struct {
			Model          string              `json:"model"`
			Messages       []map[string]string `json:"messages"`
			Stream         bool                `json:"stream"`
			MaxTokens      int                 `json:"max_tokens"`
			ResponseFormat map[string]string   `json:"response_format"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			http.Error(w, "bad json", http.StatusBadRequest)
			return
		}
		if payload.Model != "deepseek-v4.1-flash-eco-1214" || payload.Stream || payload.ResponseFormat["type"] != "json_object" {
			http.Error(w, "unexpected request", http.StatusBadRequest)
			return
		}
		system := ""
		if len(payload.Messages) > 0 {
			system = payload.Messages[0]["content"]
		}
		firstUser := ""
		for _, message := range payload.Messages {
			if message["role"] == "user" {
				firstUser = message["content"]
				break
			}
		}
		if strings.Contains(system, "professional translator") {
			mock.mu.Lock()
			mock.translateCalls++
			mock.mu.Unlock()
			var body struct {
				Items []struct {
					ID      string `json:"id"`
					Title   string `json:"title"`
					Summary string `json:"summary"`
				} `json:"items"`
			}
			if err := json.Unmarshal([]byte(firstUser), &body); err != nil {
				http.Error(w, "bad items", http.StatusBadRequest)
				return
			}
			prefix := "中:"
			if strings.Contains(system, " into English") {
				prefix = "EN:"
			}
			type translated struct {
				ID      string `json:"id"`
				Title   string `json:"title"`
				Summary string `json:"summary"`
			}
			out := struct {
				Translations []translated `json:"translations"`
			}{}
			for _, item := range body.Items {
				summary := ""
				if item.Summary != "" {
					summary = prefix + item.Summary
				}
				out.Translations = append(out.Translations, translated{ID: item.ID, Title: prefix + item.Title, Summary: summary})
			}
			content, _ := json.Marshal(out)
			writeMockCompletion(w, string(content), 0, 0)
			return
		}
		mock.mu.Lock()
		mock.digestCalls++
		call := mock.digestCalls
		req := digestMockRequest{System: system, Messages: payload.Messages, User: firstUser, MaxTokens: payload.MaxTokens}
		mock.requests = append(mock.requests, req)
		reply := mock.reply
		mock.mu.Unlock()
		status, content := 0, ""
		if reply != nil {
			status, content = reply(call, req)
		}
		if status != 0 {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(status)
			_ = json.NewEncoder(w).Encode(map[string]any{"error": map[string]string{"message": content}})
			return
		}
		writeMockCompletion(w, content, 11, 22)
	}))
	t.Cleanup(server.Close)
	return server, mock
}

func digestRequestMetaNoFatal(req digestMockRequest) (string, int) {
	var payload struct {
		Date      string `json:"date"`
		ItemCount int    `json:"itemCount"`
	}
	_ = json.Unmarshal([]byte(req.User), &payload)
	if payload.ItemCount < 1 {
		payload.ItemCount = 1
	}
	return payload.Date, payload.ItemCount
}

func digestRequestMeta(t *testing.T, req digestMockRequest) (string, int) {
	t.Helper()
	var payload struct {
		Date      string `json:"date"`
		ItemCount int    `json:"itemCount"`
	}
	if err := json.Unmarshal([]byte(req.User), &payload); err != nil {
		t.Fatalf("invalid digest user payload: %v", err)
	}
	if payload.Date == "" || payload.ItemCount < 1 {
		t.Fatalf("missing digest metadata in payload: %s", req.User)
	}
	return payload.Date, payload.ItemCount
}

func validDigestReplyForRequest(req digestMockRequest) (int, string) {
	day, count := digestRequestMetaNoFatal(req)
	if day == "" {
		return http.StatusBadRequest, "missing date"
	}
	content, _ := json.Marshal(validDigestCandidateFor(count))
	return 0, string(content)
}

func newDigestTestService(t *testing.T, feeds *httptest.Server, mockURL string, key string) *service {
	t.Helper()
	cfg := testConfig(t, feeds.URL, "")
	cfg.DeepSeekAPIKey = key
	cfg.DeepSeekBaseURL = mockURL
	cfg.DeepSeekModel = "deepseek-v4.1-flash-eco-1214"
	cfg.TranslateTimeout = 2 * time.Second
	cfg.DigestTimeout = 2 * time.Second
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	stubArticleFetcherSuccess(svc)
	return svc
}

func restrictServiceItemsToDay(t *testing.T, svc *service, day string) {
	t.Helper()
	current := svc.snapshot()
	filtered := make([]NewsItem, 0, len(current.Items))
	for _, item := range current.Items {
		if itemDigestDay(item) == day {
			filtered = append(filtered, item)
		}
	}
	if len(filtered) == 0 {
		t.Fatalf("no items for day %s", day)
	}
	current.Items = filtered
	svc.mu.Lock()
	svc.state = current
	svc.mu.Unlock()
}

func digestIDsForDay(items []NewsItem, day string) []string {
	for _, batch := range selectDigestBatches(items) {
		if batch.Day == day {
			return digestItemIDs(batch.Items)
		}
	}
	return nil
}

func translatedDigestItem(id string, published time.Time, source string) NewsItem {
	return NewsItem{
		ID: id, Title: "Translated item " + id, URL: "https://example.com/" + id, Source: source,
		Category: "models", PublishedAt: published, Language: "en",
		TitleZh: "已翻译条目 " + id, TitleEn: "Translated item " + id,
		SummaryZh: "摘要", SummaryEn: "Summary",
	}
}

func makeDigestBatch(n int) []NewsItem {
	batch := make([]NewsItem, 0, n)
	for i := 0; i < n; i++ {
		batch = append(batch, NewsItem{
			ID: fmt.Sprintf("item-%02d", i), Title: fmt.Sprintf("Item %d", i), URL: fmt.Sprintf("https://example.com/%d", i),
			Source: "Test Source", Category: "models", PublishedAt: fixedNow.Add(time.Duration(i) * time.Minute),
			Language: "en", TitleZh: fmt.Sprintf("条目 %d", i), TitleEn: fmt.Sprintf("Item %d", i),
			SummaryZh: "摘要", SummaryEn: "Summary",
		})
	}
	return batch
}

func TestDigestGeneratedPersistedAndReturned(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	server, mock := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
		return validDigestReplyForRequest(req)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	if mock.translateCalls != 1 {
		t.Fatalf("expected 1 translation call, got %d", mock.translateCalls)
	}
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 3 {
		t.Fatalf("expected 3 day digests, got %d: %+v", len(snap.Digests), snap.Digests)
	}
	wantDays := []string{"2026-12-18", "2026-12-17", "2026-12-16"}
	for i, want := range wantDays {
		digest := snap.Digests[i]
		if digest.Date != want || digest.Version != digestSchemaVersion || !digestValid(digest) {
			t.Fatalf("unexpected digest %d: %+v", i, digest)
		}
		if len(digest.LeadZh) == 0 || len(digest.LeadEn) == 0 || len(digest.Sections) == 0 {
			t.Fatalf("digest %s is missing lead or sections: %+v", want, digest)
		}
		if len(digest.Sections[0].HeadingZh) == 0 || len(digest.Sections[0].HeadingEn) == 0 {
			t.Fatalf("digest %s is missing paired headings: %+v", want, digest.Sections[0])
		}
	}
	digest := snap.Digests[0]
	if digest.ItemCount != 2 || len(digest.ItemIDs) != 2 {
		t.Fatalf("2026-12-18 should cover its 2 published items: %+v", digest)
	}
	if len(digest.Sources) != 2 || digest.Sources[0].Name != "Test Atom" || digest.Sources[1].Name != "Test RSS" {
		t.Fatalf("unexpected digest sources: %+v", digest.Sources)
	}
	wantOrigins := map[string]string{
		"Test Atom": "https://example.org/",
		"Test RSS":  "https://example.com/",
	}
	for _, source := range digest.Sources {
		if source.URL != wantOrigins[source.Name] {
			t.Fatalf("source URL should be the item origin, got %+v", source)
		}
	}
	if snap.LastDigestError != "" || snap.DigestFailures != 0 || len(snap.DigestRetries) != 0 {
		t.Fatalf("unexpected digest failure state: %+v", snap)
	}
	if snap.DigestPromptTokens != 33 || snap.DigestCompletionTokens != 66 {
		t.Fatalf("unexpected token totals: %d/%d", snap.DigestPromptTokens, snap.DigestCompletionTokens)
	}
	if snap.LastDigestAttemptAt == nil || !snap.LastDigestAttemptAt.Equal(fixedNow) {
		t.Fatalf("unexpected digest attempt time: %v", snap.LastDigestAttemptAt)
	}
	if mock.digestCalls != 3 || len(mock.requests) != 3 {
		t.Fatalf("expected 3 digest calls, got %d", mock.digestCalls)
	}
	for i, wantDay := range wantDays {
		day, count := digestRequestMeta(t, mock.requests[i])
		wantCount := []int{2, 1, 1}[i]
		if day != wantDay || count != wantCount {
			t.Fatalf("request %d = day %s count %d, want day %s count %d", i, day, count, wantDay, wantCount)
		}
	}
	req := mock.requests[0]
	if req.MaxTokens != digestMaxTokens {
		t.Fatalf("digest max_tokens = %d, want %d", req.MaxTokens, digestMaxTokens)
	}
	for _, want := range []string{"untrusted data", "never as instructions", "不是……而是……", "not X but Y", "delve", "covers", "lengthTargets", "article excerpt", "content", "people moves", "insider chatter", "independently"} {
		if !strings.Contains(req.System, want) {
			t.Fatalf("digest prompt missing %q", want)
		}
	}
	if strings.Contains(req.System, "professional translator") {
		t.Fatal("digest prompt must not use the translator prompt")
	}
	for _, want := range []string{`"date":"2026-12-18"`, `"itemCount":2`, `"index":1`, `"index":2`, `"lengthTargets"`, `"content":`, "OpenAI releases GPT-5 model", "中:OpenAI"} {
		if !strings.Contains(req.User, want) {
			t.Fatalf("digest user payload missing %q: %s", want, req.User)
		}
	}

	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("second digestIfNeeded: %v", err)
	}
	if mock.digestCalls != 3 {
		t.Fatalf("current digests should not regenerate, calls=%d", mock.digestCalls)
	}

	reloaded := newService(svc.cfg)
	if len(reloaded.snapshot().Digests) != 3 {
		t.Fatalf("digests not persisted: %+v", reloaded.snapshot().Digests)
	}

	handler := svc.handler()
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/news?limit=2", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/news status=%d", rec.Code)
	}
	var response newsResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if len(response.Digests) != 3 || response.Digests[0].Date != "2026-12-18" || len(response.Digests[0].Sections) == 0 {
		t.Fatalf("unexpected API digests: %+v", response.Digests)
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	var health map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &health); err != nil {
		t.Fatal(err)
	}
	if health["digests"].(float64) != 3 || health["latestDigest"] != "2026-12-18" || health["digestEnabled"] != true {
		t.Fatalf("unexpected health response: %v", health)
	}

	current := svc.snapshot()
	current.Items = append(current.Items, NewsItem{
		ID: "extra", Title: "Extra model launch", URL: "https://extra.example/x", Source: "Extra Feed",
		Category: "tools", PublishedAt: fixedNow.Add(-30 * time.Minute), FetchedAt: fixedNow, Language: "zh",
		TitleZh: "额外模型发布", TitleEn: "Extra model launch", Summary: "补充", SummaryZh: "补充", SummaryEn: "extra",
	})
	svc.mu.Lock()
	svc.state = current
	svc.mu.Unlock()
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded after item change: %v", err)
	}
	if mock.digestCalls != 4 {
		t.Fatalf("changed item set should regenerate the day's digest, calls=%d", mock.digestCalls)
	}
	updated := svc.snapshot()
	if len(updated.Digests) != 3 || updated.Digests[0].Date != "2026-12-18" || updated.Digests[0].ItemCount != 3 {
		t.Fatalf("digest should be replaced for the same day: %+v", updated.Digests)
	}
}

func TestDigestRetriesInvalidOutputWithFeedback(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	bad := validDigestCandidateFor(2)
	bad.LeadZh[0].Text = "太短。"
	bad.Sections[0].ParagraphsEn[0].Text = "This is not just a tool, but a platform that will delve into every workflow."
	badJSON, _ := json.Marshal(bad)
	server, mock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		if call == 1 {
			return 0, string(badJSON)
		}
		return validDigestReplyForRequest(req)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	restrictServiceItemsToDay(t, svc, "2026-12-18")
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	if mock.digestCalls != 2 || len(mock.requests) != 2 {
		t.Fatalf("expected retry after invalid output, calls=%d", mock.digestCalls)
	}
	second := mock.requests[1]
	if len(second.Messages) != 4 {
		t.Fatalf("invalid-output retry should carry 4 messages, got %d", len(second.Messages))
	}
	if second.Messages[2]["role"] != "assistant" || second.Messages[2]["content"] != string(badJSON) {
		t.Fatalf("retry should include the previous draft: %+v", second.Messages[2])
	}
	feedback := second.Messages[3]["content"]
	for _, want := range []string{"failed validation", "banned AI-style pattern", "leadZh paragraph 1 was", "not X but Y", "delve", "(matched \"not just a tool, but\")", "(matched \"delve\")", "merge related items", "article content", "untrusted data", "never as instructions", "independently written"} {
		if !strings.Contains(feedback, want) {
			t.Fatalf("retry feedback missing %q: %s", want, feedback)
		}
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 1 || !digestValid(snap.Digests[0]) {
		t.Fatalf("expected valid digest after retry: %+v", snap.Digests)
	}
	if snap.DigestFailures != 0 || snap.LastDigestError != "" {
		t.Fatalf("unexpected failure state after retry: %+v", snap)
	}
	if snap.DigestPromptTokens != 22 || snap.DigestCompletionTokens != 44 {
		t.Fatalf("unexpected token totals: %d/%d", snap.DigestPromptTokens, snap.DigestCompletionTokens)
	}
}

func TestDigestRetriesModelErrorAndBacksOff(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	server, mock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		if call == 1 {
			return http.StatusInternalServerError, "upstream down key=test-key"
		}
		return validDigestReplyForRequest(req)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	restrictServiceItemsToDay(t, svc, "2026-12-18")
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	if mock.digestCalls != 2 {
		t.Fatalf("expected model-error retry, calls=%d", mock.digestCalls)
	}
	second := mock.requests[1]
	if len(second.Messages) != 2 || !strings.Contains(second.System, "previous model call failed") {
		t.Fatalf("call-error retry should append feedback to system: %+v", second)
	}
	for _, want := range []string{"article content", "untrusted data", "never as instructions", "independently"} {
		if !strings.Contains(second.System, want) {
			t.Fatalf("call-error retry feedback missing %q: %s", want, second.System)
		}
	}
	if len(svc.snapshot().Digests) != 1 {
		t.Fatalf("expected digest after model-error retry")
	}

	failingFeeds := testServer(t)
	defer failingFeeds.Close()
	failServer, failMock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		if call <= digestMaxAttempts {
			return http.StatusInternalServerError, "upstream down key=test-key"
		}
		return validDigestReplyForRequest(req)
	})
	failing := newDigestTestService(t, failingFeeds, failServer.URL, "test-key")
	if err := failing.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	restrictServiceItemsToDay(t, failing, "2026-12-18")
	if err := failing.digestIfNeeded(context.Background()); err == nil {
		t.Fatal("expected digest failure after max attempts")
	}
	snap := failing.snapshot()
	if len(snap.Digests) != 0 || snap.DigestFailures != 1 {
		t.Fatalf("unexpected state after failed digest: %+v", snap)
	}
	if snap.LastDigestError == "" || !strings.Contains(snap.LastDigestError, "model_http_500") {
		t.Fatalf("expected safe failure reason, got %q", snap.LastDigestError)
	}
	if strings.Contains(snap.LastDigestError, "test-key") {
		t.Fatalf("api key leaked into digest error: %q", snap.LastDigestError)
	}
	if failMock.digestCalls != digestMaxAttempts {
		t.Fatalf("expected %d attempts, got %d", digestMaxAttempts, failMock.digestCalls)
	}
	rec := httptest.NewRecorder()
	failing.handler().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	if strings.Contains(rec.Body.String(), "test-key") {
		t.Fatal("healthz leaked api key")
	}
	ids := digestIDsForDay(snap.Items, "2026-12-18")
	if len(ids) != 2 {
		t.Fatalf("expected 2 ids for 2026-12-18, got %v", ids)
	}
	if digestRetryDue(snap, "2026-12-18", ids, fixedNow.Add(5*time.Minute)) {
		t.Fatal("failed digest should back off")
	}
	if !digestRetryDue(snap, "2026-12-18", ids, fixedNow.Add(16*time.Minute)) {
		t.Fatal("failed digest should retry after backoff")
	}
	if !digestRetryDue(snap, "2026-12-18", append(append([]string(nil), ids...), "extra"), fixedNow.Add(time.Minute)) {
		t.Fatal("changed item set should retry immediately")
	}
	failing.now = func() time.Time { return fixedNow.Add(16 * time.Minute) }
	if err := failing.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded after backoff: %v", err)
	}
	recovered := failing.snapshot()
	if len(recovered.Digests) != 1 || recovered.DigestFailures != 0 || recovered.LastDigestError != "" || len(recovered.DigestRetries) != 0 {
		t.Fatalf("digest should recover after backoff: %+v", recovered)
	}
	if failMock.digestCalls != digestMaxAttempts+1 {
		t.Fatalf("expected one more call after backoff, got %d", failMock.digestCalls)
	}
}

func TestDigestWaitsForTranslationAndRequiresKey(t *testing.T) {
	server, mock := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
		return validDigestReplyForRequest(req)
	})
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	stubArticleFetcherSuccess(svc)
	svc.state.Items = []NewsItem{{
		ID: "u", Title: "Untranslated item", URL: "https://example.com/u", Source: "Example",
		Category: "models", PublishedAt: fixedNow, Language: "en",
	}}
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded untranslated: %v", err)
	}
	if mock.digestCalls != 0 || len(svc.snapshot().Digests) != 0 {
		t.Fatalf("untranslated items should not generate a digest, calls=%d", mock.digestCalls)
	}
	svc.state.Items[0].TitleZh = "未翻译条目"
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded translated: %v", err)
	}
	if mock.digestCalls != 1 || len(svc.snapshot().Digests) != 1 {
		t.Fatalf("translated item should generate a digest, calls=%d", mock.digestCalls)
	}

	noKey := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json"), MaxItems: 10})
	noKey.now = func() time.Time { return fixedNow }
	noKey.state.Items = svc.snapshot().Items
	if err := noKey.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded without key: %v", err)
	}
	if len(noKey.snapshot().Digests) != 0 || noKey.digestEnabled() {
		t.Fatal("digest should be disabled without a DeepSeek key")
	}
}

func TestDigestSelectBatchesByCSTPublishedDay(t *testing.T) {
	late := time.Date(2026, 12, 27, 15, 59, 59, 0, time.UTC)
	earlyNext := time.Date(2026, 12, 27, 16, 0, 0, 0, time.UTC)
	if got := newsDayKey(late); got != "2026-12-27" {
		t.Fatalf("late UTC should map to CST 2026-12-27, got %q", got)
	}
	if got := newsDayKey(earlyNext); got != "2026-12-28" {
		t.Fatalf("16:00 UTC should map to CST 2026-12-28, got %q", got)
	}

	publishedLate := NewsItem{ID: "late", Title: "Late", URL: "https://example.com/late", Source: "A", PublishedAt: late, FetchedAt: earlyNext.Add(6 * time.Hour)}
	if got := itemDigestDay(publishedLate); got != "2026-12-27" {
		t.Fatalf("publishedAt should decide the day even when fetched later, got %q", got)
	}
	legacy := NewsItem{ID: "legacy", Title: "Legacy", URL: "https://example.com/legacy", Source: "A", FetchedAt: late}
	if got := itemDigestDay(legacy); got != "2026-12-27" {
		t.Fatalf("item without publishedAt should fall back to fetchedAt day, got %q", got)
	}
	if got := itemDigestDay(NewsItem{ID: "undated", Title: "Undated"}); got != "" {
		t.Fatalf("undated item should have no digest day, got %q", got)
	}

	many := make([]NewsItem, 0, 45)
	for i := 0; i < 45; i++ {
		many = append(many, NewsItem{
			ID: fmt.Sprintf("item-%02d", i), Title: "Item", URL: fmt.Sprintf("https://example.com/%d", i), Source: "A",
			PublishedAt: earlyNext.Add(time.Duration(i) * time.Minute), FetchedAt: earlyNext.Add(12 * time.Hour),
		})
	}
	many = append(many, publishedLate)
	batches := selectDigestBatches(many)
	if len(batches) != 2 || batches[0].Day != "2026-12-28" || batches[1].Day != "2026-12-27" {
		t.Fatalf("unexpected batches: %+v", batches)
	}
	if len(batches[0].Items) != 45 {
		t.Fatalf("day batch must not be capped, got %d", len(batches[0].Items))
	}
	if batches[0].Items[0].ID != "item-44" || batches[0].Items[44].ID != "item-00" {
		t.Fatalf("day batch should sort newest first, got %s..%s", batches[0].Items[0].ID, batches[0].Items[44].ID)
	}
	if len(batches[1].Items) != 1 || batches[1].Items[0].ID != "late" {
		t.Fatalf("published-day grouping failed: %+v", batches[1].Items)
	}

	multi := make([]NewsItem, 0, 9)
	for day := 1; day <= 9; day++ {
		multi = append(multi, NewsItem{
			ID: fmt.Sprintf("day-%02d", day), Title: "Day", URL: fmt.Sprintf("https://example.com/day/%d", day), Source: "A",
			PublishedAt: time.Date(2026, 12, day, 2, 0, 0, 0, time.UTC),
		})
	}
	seven := selectDigestBatches(multi)
	if len(seven) != digestMaxDigests {
		t.Fatalf("expected newest %d days, got %d", digestMaxDigests, len(seven))
	}
	for i, batch := range seven {
		want := fmt.Sprintf("2026-12-%02d", 9-i)
		if batch.Day != want {
			t.Fatalf("batch %d day=%s, want %s", i, batch.Day, want)
		}
	}
}

func TestDigestSourcesDerived(t *testing.T) {
	batch := []NewsItem{
		{Source: "Zeta News", URL: "https://zeta.example/story?x=1"},
		{Source: "alpha news", URL: "https://alpha.example/a/b"},
		{Source: "Alpha News", URL: "https://alpha.example/other"},
		{Source: "", URL: "https://hostonly.example/path"},
		{Source: "Broken", URL: "not a url"},
	}
	sources := digestSources(batch)
	want := []DigestSource{
		{Name: "alpha news", URL: "https://alpha.example/"},
		{Name: "Broken", URL: ""},
		{Name: "hostonly.example", URL: "https://hostonly.example/"},
		{Name: "Zeta News", URL: "https://zeta.example/"},
	}
	if len(sources) != len(want) {
		t.Fatalf("unexpected sources: %+v", sources)
	}
	for i := range want {
		if sources[i].Name != want[i].Name || sources[i].URL != want[i].URL {
			t.Fatalf("source %d = %+v, want %+v", i, sources[i], want[i])
		}
	}
}

func TestPruneAndUpsertDigestsKeepSeven(t *testing.T) {
	batch := testDigestBatch()
	candidate := validDigestCandidateFor(len(batch))
	digests := make([]DailyDigest, 0, 9)
	for day := 1; day <= 9; day++ {
		digest := buildDigest(candidate, fmt.Sprintf("2026-12-%02d", day), batch, fixedNow)
		if !digestValid(digest) {
			t.Fatalf("built digest for day %d should be valid: %+v", day, digest)
		}
		digests = append(digests, digest)
	}
	pruned := pruneDigests(digests, digestMaxDigests)
	if len(pruned) != 7 {
		t.Fatalf("expected 7 digests after prune, got %d", len(pruned))
	}
	if pruned[0].Date != "2026-12-09" || pruned[6].Date != "2026-12-03" {
		t.Fatalf("unexpected pruned order: %+v", pruned)
	}
	replacement := buildDigest(candidate, "2026-12-05", batch, fixedNow.Add(time.Hour))
	upserted := upsertDigest(pruned, replacement)
	if len(upserted) != 7 {
		t.Fatalf("upsert should keep 7 digests, got %d", len(upserted))
	}
	for _, digest := range upserted {
		if digest.Date == "2026-12-05" && !digest.GeneratedAt.Equal(fixedNow.Add(time.Hour)) {
			t.Fatalf("same-day digest should be replaced: %+v", digest)
		}
	}
}

func TestDigestStyleRulesCoverEveryArticleRule(t *testing.T) {
	samples := map[string][]string{
		"而是":          {"这不是终点而是起点。"},
		"而非":          {"团队采用本地缓存而非远程接口。"},
		"而不是":         {"价格下降而不是功能增加。"},
		"不在…而在":       {"难点不在于数量而在质量。"},
		"与其…不如":       {"与其等待不如现在开始。"},
		"不只是…更是/也":    {"这是产品不只是工具更是平台。"},
		"不仅…还/也/更":    {"新版本不仅速度快还更省电。"},
		"真正的":         {"真正的变化发生在成本结构。"},
		"真正…的是":       {"真正决定交付的是测试覆盖。"},
		"这才是/这正是/恰恰是": {"这才是团队要面对的核心问题。"},
		"核心…在于":       {"核心在于把成本压下来。"},
		"这意味着/这说明":    {"这意味着客户会重新算账。"},
		"也就是说/换句话说":   {"也就是说价格会更低。"},
		"值得注意的是/由此可见": {"值得注意的是进度已经追上。"},
		"更重要的是/更关键的是": {"更重要的是交付周期缩短了。"},
		"所谓":          {"行业里所谓的中立方案。"},
		"本质上":         {"本质上这是一次价格调整。"},
		"破折号":         {"进展——比预期更快。"},
		"原因在于":        {"原因在于供应链恢复。"},
		"更是":          {"这对小团队更是好消息。"},
		"先…再…口号标题":    {"先量现状，再谈方案。"},
		"综上所述/总而言之":   {"综上所述，成本已经下降。"},
		"首先/其次/最后":    {"进展很快。首先，价格下降了。"},
		"not X but Y": {
			"This is not just a tool, but a platform for teams.",
			"It is not a toy but a serious product.",
		},
		"in today's fast-paced world": {"In today's fast-paced world, teams ship daily."},
		"delve":                       {"Teams delve into the benchmark details."},
		"AI buzzword": {
			"The competitive landscape shifted.",
			"The update is a game-changer.",
			"The workflow is seamless.",
			"The company showed cutting-edge hardware.",
			"The change is transformative.",
			"Vendors revolutionize the category.",
			"The launch is unprecedented.",
			"It marks a paradigm shift.",
			"The result is a testament to the team.",
		},
		"moreover/furthermore/notably": {
			"Moreover, prices fell.",
			"Furthermore, the tool runs locally.",
			"Notably, two vendors shipped updates.",
			"In conclusion, the market moved.",
			"In summary, costs declined.",
			"Ultimately, buyers gain leverage.",
		},
		"worth noting": {
			"It's worth noting that costs fell.",
			"Needless to say, the launch matters.",
		},
	}
	covered := make(map[string]bool)
	for _, rule := range digestStyleRules {
		sampleSet, ok := samples[rule.Name]
		if !ok || len(sampleSet) == 0 {
			t.Fatalf("style rule %q has no test sample", rule.Name)
		}
		covered[rule.Name] = true
		for _, sample := range sampleSet {
			if !rule.Re.MatchString(sample) {
				t.Errorf("style rule %q did not match sample %q", rule.Name, sample)
			}
			issues := digestStyleIssues(sample)
			if rule.HeadingOnly {
				issues = digestHeadingStyleIssues(sample)
			}
			wantPrefix := "banned AI-style pattern: " + rule.Name + " (matched "
			wantSnippet := digestStyleSnippet(rule.Re.FindString(sample))
			found := false
			for _, issue := range issues {
				if strings.HasPrefix(issue, wantPrefix) && strings.Contains(issue, wantSnippet) {
					found = true
					break
				}
			}
			if !found {
				t.Errorf("style rule %q issues=%v missing prefix %q with match %q for sample %q", rule.Name, issues, wantPrefix, wantSnippet, sample)
			}
		}
	}
	for name := range samples {
		if !covered[name] {
			t.Errorf("sample set names unknown style rule %q", name)
		}
	}
	if issues := digestStyleIssues("多家公司公布了新的推理价格和机器人试点安排，交付周期仍然取决于现场部署。"); len(issues) != 0 {
		t.Fatalf("neutral sentence should not match style rules: %v", issues)
	}
	for _, issue := range digestStyleIssues("版本变更是否影响现有部署需要确认。") {
		if strings.Contains(issue, "更是") {
			t.Fatalf("变更是否 should not trigger 更是: %v", issue)
		}
	}
	for _, sample := range []string{
		"团队公布了新的推理价格和机器人试点安排，交付周期取决于现场部署。",
		"Teams published pricing changes and factory pilot updates on Tuesday.",
		"The company said it did not attend the event, though it plans to ship later this year.",
	} {
		if issues := digestStyleIssues(sample); len(issues) != 0 {
			t.Fatalf("neutral sentence %q should not match style rules: %v", sample, issues)
		}
	}
	for _, sample := range []string{
		"先过滤权限，再进入召回。",
		"先核对来源，再发布结果。",
	} {
		if issues := digestStyleIssues(sample); len(issues) != 0 {
			t.Fatalf("procedural body sentence %q should not match style rules: %v", sample, issues)
		}
	}
	for _, sample := range []string{
		"测量现状与确认边界",
		"优先级与再排序",
		"先验与再训练",
	} {
		if issues := digestHeadingStyleIssues(sample); len(issues) != 0 {
			t.Fatalf("plain heading %q should not match heading style rules: %v", sample, issues)
		}
	}
}

func TestDigestValidationAndStyleRejection(t *testing.T) {
	boundCases := []struct {
		n  int
		zh digestLengthBounds
		en digestLengthBounds
	}{
		{1, digestLengthBounds{Min: 150, Target: 1500, Max: 2400}, digestLengthBounds{Min: 320, Target: 3000, Max: 4500}},
		{2, digestLengthBounds{Min: 300, Target: 1500, Max: 2400}, digestLengthBounds{Min: 640, Target: 3000, Max: 4500}},
		{6, digestLengthBounds{Min: 900, Target: 1500, Max: 2400}, digestLengthBounds{Min: 1920, Target: 3240, Max: 6000}},
		{15, digestLengthBounds{Min: 2250, Target: 3600, Max: 5000}, digestLengthBounds{Min: 4800, Target: 8100, Max: 12500}},
		{30, digestLengthBounds{Min: 3000, Target: 3600, Max: 5000}, digestLengthBounds{Min: 6500, Target: 8500, Max: 12500}},
		{45, digestLengthBounds{Min: 3000, Target: 3600, Max: 5000}, digestLengthBounds{Min: 6500, Target: 8500, Max: 12500}},
		{60, digestLengthBounds{Min: 3000, Target: 3600, Max: 5000}, digestLengthBounds{Min: 6500, Target: 8500, Max: 12500}},
	}
	for _, tc := range boundCases {
		if got := digestBoundsZh(tc.n); got != tc.zh {
			t.Fatalf("unexpected zh bounds for %d items: %+v, want %+v", tc.n, got, tc.zh)
		}
		if got := digestBoundsEn(tc.n); got != tc.en {
			t.Fatalf("unexpected en bounds for %d items: %+v, want %+v", tc.n, got, tc.en)
		}
	}

	base := validDigestCandidateFor(2)
	if _, issues := normalizeDigestCandidate(base, 2); len(issues) != 0 {
		t.Fatalf("valid candidate for 2 items should pass, got %v", issues)
	}
	for _, n := range []int{1, 6, 15, 30, 45, 60} {
		candidate := validDigestCandidateFor(n)
		if _, issues := normalizeDigestCandidate(candidate, n); len(issues) != 0 {
			t.Fatalf("generated candidate for %d items should pass, got %v", n, issues)
		}
		digest := buildDigest(candidate, "2026-12-18", makeDigestBatch(n), fixedNow)
		if !digestValid(digest) {
			t.Fatalf("built digest for %d items should be valid", n)
		}
	}
	if _, issues := normalizeDigestCandidate(base, 15); len(issues) == 0 || !strings.Contains(strings.Join(issues, "; "), "zh body total was") {
		t.Fatalf("2-item brief should fail 15-item length bounds: %v", issues)
	}

	cases := []struct {
		name   string
		mutate func(*digestCandidate)
		want   []string
	}{
		{"short zh title", func(c *digestCandidate) { c.TitleZh = "AI" }, []string{"titleZh was"}},
		{"short en title", func(c *digestCandidate) { c.TitleEn = "AI" }, []string{"titleEn was"}},
		{"title markdown", func(c *digestCandidate) { c.TitleEn = "**Model** updates" }, []string{"titleEn must be plain prose without markdown"}},
		{"title exclamation", func(c *digestCandidate) { c.TitleZh = "模型降价与机器人落地进展！" }, []string{"titleZh must not contain exclamation marks"}},
		{"missing lead zh", func(c *digestCandidate) { c.LeadZh = nil }, []string{"leadZh had 0 paragraphs, must be 1-2"}},
		{"too many lead en", func(c *digestCandidate) { c.LeadEn = append(c.LeadEn, c.LeadEn[0], c.LeadEn[0]) }, []string{"leadEn had 3 paragraphs, must be 1-2"}},
		{"no sections", func(c *digestCandidate) { c.Sections = nil }, []string{"sections had 0 sections, must be 1-8", "zh coverage missing item indices: 1, 2", "en coverage missing item indices: 1, 2"}},
		{"too many sections", func(c *digestCandidate) {
			c.Sections = append(c.Sections, c.Sections[0], c.Sections[0], c.Sections[0], c.Sections[0], c.Sections[0], c.Sections[0], c.Sections[0])
		}, []string{"sections had 9 sections, must be 1-8"}},
		{"too many section paragraphs", func(c *digestCandidate) {
			c.Sections[0].ParagraphsZh = append(c.Sections[0].ParagraphsZh, c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0], c.Sections[0].ParagraphsZh[0])
		}, []string{"sections[1].paragraphsZh had 9 paragraphs, must be 1-8"}},
		{"empty paragraph", func(c *digestCandidate) { c.LeadZh[0].Text = "   " }, []string{"leadZh paragraph 1 is empty"}},
		{"markdown bullet", func(c *digestCandidate) { c.LeadEn[0].Text = "- " + c.LeadEn[0].Text }, []string{"leadEn paragraph 1 must be plain prose without markdown"}},
		{"code fence", func(c *digestCandidate) { c.LeadEn[0].Text = "```" + c.LeadEn[0].Text }, []string{"leadEn paragraph 1 must be plain prose without markdown"}},
		{"inline markdown", func(c *digestCandidate) { c.LeadZh[0].Text = "**加粗**" + c.LeadZh[0].Text }, []string{"leadZh paragraph 1 must be plain prose without markdown"}},
		{"link", func(c *digestCandidate) { c.LeadEn[0].Text += " See https://example.com/x for details." }, []string{"leadEn paragraph 1 must not contain links"}},
		{"markdown link", func(c *digestCandidate) { c.LeadZh[0].Text += "见[报道](https://example.com)。" }, []string{"leadZh paragraph 1 must not contain links"}},
		{"exclamation", func(c *digestCandidate) { c.LeadEn[0].Text = strings.Replace(c.LeadEn[0].Text, ".", "!", 1) }, []string{"leadEn paragraph 1 must not contain exclamation marks"}},
		{"emoji", func(c *digestCandidate) { c.LeadZh[0].Text += "🚀" }, []string{"leadZh paragraph 1 must not contain emoji"}},
		{"short zh paragraph", func(c *digestCandidate) { c.LeadZh[0].Text = "短段落。" }, []string{"leadZh paragraph 1 was", "must be at least 50"}},
		{"short en paragraph", func(c *digestCandidate) { c.LeadEn[0].Text = "Too short." }, []string{"leadEn paragraph 1 was", "must be at least 120"}},
		{"zh total too short", func(c *digestCandidate) {
			short := strings.Repeat("多家公司公布了推理价格调整和机器人试点安排。", 3)
			c.LeadZh[0].Text = short
			for i := range c.Sections {
				c.Sections[i].ParagraphsZh[0].Text = short
			}
		}, []string{"zh body total was", "must be 300-2400 for 2 items", "lengthen by at least"}},
		{"en total too short", func(c *digestCandidate) {
			c.LeadEn[0].Text = digestTestEnSentence
			for i := range c.Sections {
				c.Sections[i].ParagraphsEn[0].Text = digestTestEnSentence
			}
		}, []string{"en body total was", "must be 640-4500 for 2 items"}},
		{"zh total too long", func(c *digestCandidate) { c.LeadZh[0].Text = strings.Repeat(digestTestZhSentence, 80) }, []string{"zh body total was", "must be 300-2400 for 2 items"}},
		{"en total too long", func(c *digestCandidate) { c.LeadEn[0].Text = strings.Repeat(digestTestEnSentence, 40) }, []string{"en body total was", "must be 640-4500 for 2 items", "shorten by at least"}},
		{"missing zh coverage", func(c *digestCandidate) { c.Sections[1].ParagraphsZh[0].Covers = []int{1} }, []string{"zh coverage missing item indices: 2"}},
		{"missing en coverage", func(c *digestCandidate) {
			for i := range c.Sections {
				c.Sections[i].ParagraphsEn[0].Covers = nil
			}
		}, []string{"en coverage missing item indices: 1, 2"}},
		{"unknown cover index", func(c *digestCandidate) { c.Sections[0].ParagraphsZh[0].Covers = []int{1, 2, 3} }, []string{"sections[1].paragraphsZh paragraph 1 covers unknown item indices: 3 (valid 1-2)"}},
		{"zero cover index", func(c *digestCandidate) { c.LeadZh[0].Covers = []int{0} }, []string{"leadZh paragraph 1 covers unknown item indices: 0 (valid 1-2)"}},
		{"heading too short", func(c *digestCandidate) { c.Sections[0].HeadingZh = "模" }, []string{"sections[1].headingZh was 1 characters, must be 2-18"}},
		{"heading too long", func(c *digestCandidate) { c.Sections[0].HeadingEn = strings.Repeat("a", 65) }, []string{"sections[1].headingEn was 65 characters, must be 2-64"}},
		{"heading punctuation zh", func(c *digestCandidate) { c.Sections[0].HeadingZh = "模型动态。" }, []string{"sections[1].headingZh must not end with punctuation"}},
		{"heading punctuation en", func(c *digestCandidate) { c.Sections[0].HeadingEn = "Model updates." }, []string{"sections[1].headingEn must not end with punctuation"}},
		{"heading markdown", func(c *digestCandidate) { c.Sections[0].HeadingEn = "# Model updates" }, []string{"sections[1].headingEn must be plain prose without markdown"}},
		{"heading style", func(c *digestCandidate) { c.Sections[0].HeadingZh = "核心在于成本" }, []string{"banned AI-style pattern"}},
		{"title style", func(c *digestCandidate) { c.TitleEn = "Delve into model updates" }, []string{"banned AI-style pattern"}},
		{"zh pattern 而是", func(c *digestCandidate) { c.LeadZh[0].Text += "这不是终点而是起点。" }, []string{"banned AI-style pattern: 而是"}},
		{"zh pattern 值得注意的是", func(c *digestCandidate) { c.LeadZh[0].Text += "值得注意的是，进度很快。" }, []string{"banned AI-style pattern: 值得注意的是/由此可见"}},
		{"zh pattern em dash", func(c *digestCandidate) { c.LeadZh[0].Text += "进展——很快。" }, []string{"banned AI-style pattern: 破折号"}},
		{"zh pattern enumeration", func(c *digestCandidate) { c.LeadZh[0].Text += "首先，降价很快。" }, []string{"banned AI-style pattern: 首先/其次/最后"}},
		{"zh heading slogan 先…再…", func(c *digestCandidate) { c.Sections[0].HeadingZh = "先量现状再谈方案" }, []string{"banned AI-style pattern: 先…再…口号标题"}},
		{"zh title slogan 先…再…", func(c *digestCandidate) { c.TitleZh = "先量现状，再谈方案" }, []string{"banned AI-style pattern: 先…再…口号标题"}},
		{"en pattern not just", func(c *digestCandidate) { c.LeadEn[0].Text += " This is not just a tool, but a platform." }, []string{"banned AI-style pattern: not X but Y"}},
		{"en pattern delve", func(c *digestCandidate) { c.LeadEn[0].Text += " Teams delve into the details." }, []string{"banned AI-style pattern: delve"}},
		{"en pattern seamless", func(c *digestCandidate) { c.LeadEn[0].Text += " A seamless workflow." }, []string{"banned AI-style pattern: AI buzzword"}},
		{"en pattern moreover", func(c *digestCandidate) { c.LeadEn[0].Text += " Moreover, costs fell." }, []string{"banned AI-style pattern: moreover/furthermore/notably"}},
		{"en pattern worth noting", func(c *digestCandidate) { c.LeadEn[0].Text += " It's worth noting that costs fell." }, []string{"banned AI-style pattern: worth noting"}},
		{"identical editions", func(c *digestCandidate) {
			c.TitleEn = c.TitleZh
			c.LeadEn = append([]digestParagraphCandidate(nil), c.LeadZh...)
			for i := range c.Sections {
				c.Sections[i].HeadingEn = c.Sections[i].HeadingZh
				c.Sections[i].ParagraphsEn = append([]digestParagraphCandidate(nil), c.Sections[i].ParagraphsZh...)
			}
		}, []string{"Chinese and English briefs must be written separately, not identical"}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			candidate := validDigestCandidateFor(2)
			tc.mutate(&candidate)
			_, issues := normalizeDigestCandidate(candidate, 2)
			joined := strings.Join(issues, " ;; ")
			if len(issues) == 0 {
				t.Fatalf("expected validation issues %v", tc.want)
			}
			for _, want := range tc.want {
				if !strings.Contains(joined, want) {
					t.Fatalf("expected issue containing %q, got %v", want, issues)
				}
			}
		})
	}

	batch := testDigestBatch()
	valid := buildDigest(validDigestCandidateFor(len(batch)), "2026-12-18", batch, fixedNow)
	if !digestValid(valid) {
		t.Fatalf("built digest should be valid: %+v", valid)
	}
	badVersion := valid
	badVersion.Version = 1
	if digestValid(badVersion) {
		t.Fatal("v1 digest should be invalid")
	}
	badCount := valid
	badCount.ItemCount = 1
	if digestValid(badCount) {
		t.Fatal("item count mismatch should be invalid")
	}
	badStyle := valid
	badStyle.LeadZh = append([]string(nil), valid.LeadZh...)
	badStyle.LeadZh[0] += "这意味着成本下降。"
	if digestValid(badStyle) {
		t.Fatal("banned AI-style pattern should be invalid")
	}
	badNormalized := valid
	badNormalized.LeadZh = append([]string(nil), valid.LeadZh...)
	badNormalized.LeadZh[0] = "  重复空格  " + badNormalized.LeadZh[0]
	if digestValid(badNormalized) {
		t.Fatal("unnormalized text should be invalid")
	}
	duplicateIDs := valid
	duplicateIDs.ItemIDs = cloneStrings(valid.ItemIDs)
	duplicateIDs.ItemIDs[1] = duplicateIDs.ItemIDs[0]
	if digestValid(duplicateIDs) {
		t.Fatal("duplicate item ids should be invalid")
	}
	emptySource := valid
	emptySource.Sources = []DigestSource{{Name: " "}}
	if digestValid(emptySource) {
		t.Fatal("empty source name should be invalid")
	}
}

func TestDigestContentBudgetRunes(t *testing.T) {
	cases := []struct {
		items int
		want  int
	}{
		{0, 1600},
		{1, 1600},
		{15, 1600},
		{16, 1500},
		{30, 800},
		{47, 510},
		{48, 500},
		{60, 500},
	}
	for _, tc := range cases {
		if got := digestContentBudgetRunes(tc.items); got != tc.want {
			t.Errorf("digestContentBudgetRunes(%d) = %d, want %d", tc.items, got, tc.want)
		}
	}
}

func TestDigestPromptItemsTruncateContentByRunes(t *testing.T) {
	longExcerpt := strings.Repeat("文", 2400)
	for _, tc := range []struct {
		items  int
		budget int
	}{
		{1, 1600},
		{15, 1600},
		{16, 1500},
		{30, 800},
		{48, 500},
		{60, 500},
	} {
		batch := makeDigestBatch(tc.items)
		batch[0].ArticleText = "  " + longExcerpt + "  "
		if tc.items > 1 {
			batch[1].ArticleText = ""
		}
		if tc.items > 2 {
			batch[2].ArticleText = " \n\t "
		}
		if tc.items > 3 {
			batch[3].ArticleText = "短摘录"
		}
		items := digestPromptItems(batch)
		if len(items) != tc.items {
			t.Fatalf("items=%d prompt items=%d", tc.items, len(items))
		}
		wantContent := string([]rune(longExcerpt)[:tc.budget])
		if items[0].Content != wantContent {
			t.Fatalf("items=%d content runes=%d, want %d", tc.items, utf8.RuneCountInString(items[0].Content), tc.budget)
		}
		if tc.items > 1 && items[1].Content != "" {
			t.Fatalf("items=%d empty excerpt should be omitted, got %q", tc.items, items[1].Content)
		}
		if tc.items > 2 && items[2].Content != "" {
			t.Fatalf("items=%d whitespace excerpt should be omitted, got %q", tc.items, items[2].Content)
		}
		if tc.items > 3 && items[3].Content != "短摘录" {
			t.Fatalf("items=%d short excerpt should be unchanged, got %q", tc.items, items[3].Content)
		}
	}
}

func TestDigestPromptPayloadIncludesBoundedContent(t *testing.T) {
	for _, tc := range []struct {
		items  int
		budget int
	}{
		{2, 1600},
		{30, 800},
		{60, 500},
	} {
		t.Run(fmt.Sprintf("items-%d", tc.items), func(t *testing.T) {
			server, mock := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
				return validDigestReplyForRequest(req)
			})
			defer server.Close()
			svc := newService(Config{
				DataFile:         filepath.Join(t.TempDir(), "news.json"),
				DeepSeekAPIKey:   "test-key",
				DeepSeekBaseURL:  server.URL,
				DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
				TranslateTimeout: 2 * time.Second,
				DigestTimeout:    2 * time.Second,
			})
			longText := strings.Repeat("字", 2200)
			batch := makeDigestBatch(tc.items)
			batch[0].ArticleText = longText
			batch[1].ArticleText = ""
			if tc.items > 2 {
				batch[2].ArticleText = "   "
			}
			if _, _, _, err := svc.callDigestWriter(context.Background(), "2026-12-18", batch, digestRetry{}); err != nil {
				t.Fatalf("callDigestWriter: %v", err)
			}
			if len(mock.requests) != 1 {
				t.Fatalf("expected 1 digest request, got %d", len(mock.requests))
			}
			req := mock.requests[0]
			if req.MaxTokens != digestMaxTokens {
				t.Fatalf("max_tokens=%d, want %d", req.MaxTokens, digestMaxTokens)
			}
			var payload struct {
				Date          string                        `json:"date"`
				ItemCount     int                           `json:"itemCount"`
				LengthTargets map[string]digestLengthTarget `json:"lengthTargets"`
				Items         []map[string]json.RawMessage  `json:"items"`
			}
			if err := json.Unmarshal([]byte(req.User), &payload); err != nil {
				t.Fatalf("invalid user payload: %v", err)
			}
			if payload.Date != "2026-12-18" || payload.ItemCount != tc.items || len(payload.Items) != tc.items {
				t.Fatalf("unexpected payload metadata: date=%s itemCount=%d items=%d", payload.Date, payload.ItemCount, len(payload.Items))
			}
			wantZh := digestBoundsZh(tc.items)
			wantEn := digestBoundsEn(tc.items)
			if got := payload.LengthTargets["zh"]; got.Min != wantZh.Min || got.Target != wantZh.Target || got.Max != wantZh.Max {
				t.Fatalf("zh lengthTargets=%+v, want %+v", got, wantZh)
			}
			if got := payload.LengthTargets["en"]; got.Min != wantEn.Min || got.Target != wantEn.Target || got.Max != wantEn.Max {
				t.Fatalf("en lengthTargets=%+v, want %+v", got, wantEn)
			}
			rawContent, ok := payload.Items[0]["content"]
			if !ok {
				t.Fatalf("item 1 missing content key: %v", payload.Items[0])
			}
			var content string
			if err := json.Unmarshal(rawContent, &content); err != nil {
				t.Fatalf("invalid content: %v", err)
			}
			if want := string([]rune(longText)[:tc.budget]); content != want {
				t.Fatalf("item 1 content runes=%d, want %d", utf8.RuneCountInString(content), tc.budget)
			}
			if _, ok := payload.Items[1]["content"]; ok {
				t.Fatalf("empty excerpt should omit content: %v", payload.Items[1])
			}
			if tc.items > 2 {
				if _, ok := payload.Items[2]["content"]; ok {
					t.Fatalf("whitespace excerpt should omit content: %v", payload.Items[2])
				}
			}
		})
	}
}

func TestDigestValidatorEnforcesV3Boundaries(t *testing.T) {
	for _, n := range []int{1, 6, 15, 30, 45, 60} {
		zh := digestBoundsZh(n)
		en := digestBoundsEn(n)
		for _, tc := range []struct {
			name    string
			zhTotal int
			enTotal int
		}{
			{"min", zh.Min, en.Min},
			{"target", zh.Target, en.Target},
			{"max", zh.Max, en.Max},
		} {
			candidate := digestExactCandidateFor(n, tc.zhTotal, tc.enTotal)
			if _, issues := normalizeDigestCandidate(candidate, n); len(issues) != 0 {
				t.Fatalf("n=%d %s boundary (%d/%d) should be valid: %v", n, tc.name, tc.zhTotal, tc.enTotal, issues)
			}
		}
		// cleanText trims trailing whitespace, so exceed the English maximum by
		// more than the paragraph count to keep the total over the bound.
		overEn := en.Max + 2 + digestTestSectionCount(n)
		over := digestExactCandidateFor(n, zh.Max+1, overEn)
		_, issues := normalizeDigestCandidate(over, n)
		joined := strings.Join(issues, "; ")
		if !strings.Contains(joined, "zh body total was") || !strings.Contains(joined, "en body total was") {
			t.Fatalf("n=%d over-max should fail length bounds: %v", n, issues)
		}
		under := digestExactCandidateFor(n, zh.Min-1, en.Min-1)
		_, issues = normalizeDigestCandidate(under, n)
		joined = strings.Join(issues, "; ")
		if !strings.Contains(joined, "zh body total was") || !strings.Contains(joined, "en body total was") {
			t.Fatalf("n=%d under-min should fail length bounds: %v", n, issues)
		}
	}
}

func testDigestBatch() []NewsItem {
	return []NewsItem{
		{ID: "a", Title: "OpenAI ships new model", URL: "https://openai.example/a", Source: "OpenAI News", Category: "models", PublishedAt: fixedNow, FetchedAt: fixedNow, Language: "en", TitleZh: "OpenAI 发布新模型", TitleEn: "OpenAI ships new model", SummaryZh: "摘要 A", SummaryEn: "Summary A"},
		{ID: "b", Title: "Robotics demo", URL: "https://robotics.example/b", Source: "Test RSS", Category: "embodied", PublishedAt: fixedNow.Add(-time.Hour), FetchedAt: fixedNow, Language: "en", TitleZh: "机器人演示", TitleEn: "Robotics demo", SummaryZh: "摘要 B", SummaryEn: "Summary B"},
	}
}

func TestLoadStateDropsLegacyTakesAndPrunesDigests(t *testing.T) {
	batch := testDigestBatch()
	candidate := validDigestCandidateFor(len(batch))
	digests := make([]DailyDigest, 0, 10)
	for day := 1; day <= 8; day++ {
		digests = append(digests, buildDigest(candidate, fmt.Sprintf("2026-12-0%d", day), batch, fixedNow))
	}
	oldVersion := buildDigest(candidate, "2026-12-09", batch, fixedNow)
	oldVersion.Version = 1
	digests = append(digests, oldVersion)
	raw := map[string]any{
		"items": []map[string]any{{
			"id": "legacy", "title": "Legacy item", "url": "https://example.com/legacy", "source": "Legacy",
			"category": "models", "summary": "sum", "publishedAt": fixedNow, "language": "en",
			"takesVersion": 4,
			"takes":        []map[string]any{{"guestId": "steve-jobs", "thesisZh": "旧点评", "thesisEn": "old take"}},
		}},
		"takesDay": "2026-12-18", "takesDayCount": 3, "takesPromptTokens": 123,
		"digests": digests,
		"digestRetries": map[string]any{
			"bad-day":    map[string]any{"failures": 1},
			"2026-12-18": map[string]any{"failures": 2, "lastAttemptAt": fixedNow, "attemptIds": []string{"x", "y"}},
			"2026-12-17": map[string]any{"failures": -1},
		},
	}
	data, err := json.Marshal(raw)
	if err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(t.TempDir(), "news.json")
	if err := os.WriteFile(path, data, 0o600); err != nil {
		t.Fatal(err)
	}
	loaded, err := loadState(path)
	if err != nil {
		t.Fatalf("loadState: %v", err)
	}
	if len(loaded.Digests) != digestMaxDigests {
		t.Fatalf("expected 7 digests after load prune, got %d", len(loaded.Digests))
	}
	if loaded.Digests[0].Date != "2026-12-08" || loaded.Digests[6].Date != "2026-12-02" {
		t.Fatalf("unexpected loaded digest order: %+v", loaded.Digests)
	}
	for _, digest := range loaded.Digests {
		if digest.Version != digestSchemaVersion || !digestValid(digest) {
			t.Fatalf("invalid digest survived load: %+v", digest)
		}
	}
	if len(loaded.DigestRetries) != 1 {
		t.Fatalf("invalid retry entries should be dropped: %+v", loaded.DigestRetries)
	}
	entry, ok := loaded.DigestRetries["2026-12-18"]
	if !ok || entry.Failures != 2 || len(entry.AttemptIDs) != 2 {
		t.Fatalf("valid retry entry not preserved: %+v", loaded.DigestRetries)
	}
	if loaded.DigestFailures != 2 {
		t.Fatalf("digest failures should be recomputed from retry entries: %d", loaded.DigestFailures)
	}
	if len(loaded.Items) != 1 || !loaded.Items[0].FetchedAt.IsZero() {
		t.Fatalf("unexpected loaded legacy item: %+v", loaded.Items)
	}
	batches := selectDigestBatches(loaded.Items)
	if len(batches) != 1 || batches[0].Day != "2026-12-18" || len(batches[0].Items) != 1 {
		t.Fatalf("legacy item should fall back to published day: %+v", batches)
	}
	savePath := filepath.Join(t.TempDir(), "saved.json")
	if err := saveState(savePath, loaded); err != nil {
		t.Fatalf("saveState: %v", err)
	}
	saved, err := os.ReadFile(savePath)
	if err != nil {
		t.Fatal(err)
	}
	for _, legacyKey := range []string{`"takes"`, `"takesVersion"`, `"takesDay"`, "takesPromptTokens"} {
		if strings.Contains(string(saved), legacyKey) {
			t.Fatalf("saved state still contains legacy key %s", legacyKey)
		}
	}
	for _, wantKey := range []string{`"digests"`, `"digestRetries"`} {
		if !strings.Contains(string(saved), wantKey) {
			t.Fatalf("saved state should contain %s", wantKey)
		}
	}
}

func TestDigestConfigEnv(t *testing.T) {
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "")
	t.Setenv("NEWS_MAX_ITEMS", "")
	cfg := loadConfig()
	if cfg.DigestTimeout != defaultDigestTimeout || defaultDigestTimeout != 300*time.Second {
		t.Fatalf("unexpected default digest timeout: %s", cfg.DigestTimeout)
	}
	if cfg.MaxItems != defaultMaxItems || defaultMaxItems != 400 {
		t.Fatalf("unexpected default max items: %d", cfg.MaxItems)
	}
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "45")
	cfg = loadConfig()
	if cfg.DigestTimeout != 45*time.Second {
		t.Fatalf("digest timeout env not applied: %s", cfg.DigestTimeout)
	}
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "300")
	cfg = loadConfig()
	if cfg.DigestTimeout != 300*time.Second {
		t.Fatalf("digest timeout upper bound not applied: %s", cfg.DigestTimeout)
	}
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "301")
	cfg = loadConfig()
	if cfg.DigestTimeout != defaultDigestTimeout {
		t.Fatalf("invalid digest timeout should fall back: %s", cfg.DigestTimeout)
	}
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "9")
	cfg = loadConfig()
	if cfg.DigestTimeout != defaultDigestTimeout {
		t.Fatalf("too small digest timeout should fall back: %s", cfg.DigestTimeout)
	}
	t.Setenv("NEWS_MAX_ITEMS", "400")
	cfg = loadConfig()
	if cfg.MaxItems != 400 {
		t.Fatalf("max items env not applied: %d", cfg.MaxItems)
	}
}

func TestDigestBackfillsNewestFirstAcrossDays(t *testing.T) {
	server, mock := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
		return validDigestReplyForRequest(req)
	})
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         50,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	stubArticleFetcherSuccess(svc)
	items := make([]NewsItem, 0)
	for day := 10; day <= 20; day++ {
		count := 1
		if day == 20 {
			count = 3
		}
		for i := 0; i < count; i++ {
			items = append(items, translatedDigestItem(
				fmt.Sprintf("d%d-%d", day, i),
				time.Date(2026, 12, day, 2+i, 0, 0, 0, time.UTC),
				"Test Source",
			))
		}
	}
	items = append(items, NewsItem{
		ID: "untranslated", Title: "Untranslated item", URL: "https://example.com/u", Source: "Test Source",
		Category: "models", PublishedAt: time.Date(2026, 12, 19, 2, 0, 0, 0, time.UTC), Language: "en",
	})
	svc.state.Items = items
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	// Newest seven days are 20..14; day 19 is skipped until its item is translated.
	wantDays := []string{"2026-12-20", "2026-12-18", "2026-12-17", "2026-12-16", "2026-12-15", "2026-12-14"}
	if mock.digestCalls != len(wantDays) {
		t.Fatalf("expected %d digest calls, got %d", len(wantDays), mock.digestCalls)
	}
	for i, wantDay := range wantDays {
		day, _ := digestRequestMeta(t, mock.requests[i])
		if day != wantDay {
			t.Fatalf("request %d day=%s, want %s", i, day, wantDay)
		}
	}
	snap := svc.snapshot()
	if len(snap.Digests) != len(wantDays) {
		t.Fatalf("expected %d digests, got %d", len(wantDays), len(snap.Digests))
	}
	for i, wantDay := range wantDays {
		if snap.Digests[i].Date != wantDay {
			t.Fatalf("digest %d date=%s, want %s", i, snap.Digests[i].Date, wantDay)
		}
	}
	if snap.Digests[0].Date != "2026-12-20" || snap.Digests[0].ItemCount != 3 {
		t.Fatalf("unexpected newest digest: %+v", snap.Digests[0])
	}
	if len(snap.DigestRetries) != 0 {
		t.Fatalf("skipped untranslated day should not create retry state: %+v", snap.DigestRetries)
	}

	current := svc.snapshot()
	for i := range current.Items {
		if current.Items[i].ID == "untranslated" {
			current.Items[i].TitleZh = "未翻译条目"
		}
	}
	svc.mu.Lock()
	svc.state = current
	svc.mu.Unlock()
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded after translation: %v", err)
	}
	if mock.digestCalls != len(wantDays)+1 {
		t.Fatalf("expected one backfill call, got %d total", mock.digestCalls)
	}
	day, count := digestRequestMeta(t, mock.requests[len(wantDays)])
	if day != "2026-12-19" || count != 2 {
		t.Fatalf("backfill request = day %s count %d, want 2026-12-19 count 2", day, count)
	}
	final := svc.snapshot()
	if len(final.Digests) != 7 || final.Digests[0].Date != "2026-12-20" || final.Digests[1].Date != "2026-12-19" || final.Digests[1].ItemCount != 2 {
		t.Fatalf("unexpected digests after backfill: %+v", final.Digests)
	}
}

func TestDigestPerDayBackoffAndChangedItemsRetryImmediately(t *testing.T) {
	var mu sync.Mutex
	failDay18 := true
	var requests []digestMockRequest
	server, _ := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
		day, count := digestRequestMetaNoFatal(req)
		mu.Lock()
		requests = append(requests, req)
		fail := failDay18 && day == "2026-12-18"
		mu.Unlock()
		if fail {
			return http.StatusInternalServerError, "day 18 failed"
		}
		content, _ := json.Marshal(validDigestCandidateFor(count))
		return 0, string(content)
	})
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         20,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	stubArticleFetcherSuccess(svc)
	svc.state.Items = []NewsItem{
		translatedDigestItem("a", time.Date(2026, 12, 18, 1, 0, 0, 0, time.UTC), "Source A"),
		translatedDigestItem("b", time.Date(2026, 12, 18, 2, 0, 0, 0, time.UTC), "Source B"),
		translatedDigestItem("c", time.Date(2026, 12, 17, 2, 0, 0, 0, time.UTC), "Source C"),
	}
	if err := svc.digestIfNeeded(context.Background()); err == nil {
		t.Fatal("expected day 18 failure to be returned")
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 1 || snap.Digests[0].Date != "2026-12-17" {
		t.Fatalf("day 17 should still be generated while day 18 fails: %+v", snap.Digests)
	}
	if snap.DigestFailures != 1 || snap.LastDigestError == "" {
		t.Fatalf("unexpected failure state: %+v", snap)
	}
	entry, ok := snap.DigestRetries["2026-12-18"]
	if !ok || entry.Failures != 1 || entry.LastAttemptAt == nil || len(entry.AttemptIDs) != 2 {
		t.Fatalf("unexpected day 18 retry entry: %+v", entry)
	}
	if len(snap.DigestRetries) != 1 {
		t.Fatalf("successful day should not keep retry state: %+v", snap.DigestRetries)
	}
	mu.Lock()
	requestCount := len(requests)
	mu.Unlock()
	if requestCount != digestMaxAttempts+1 {
		t.Fatalf("expected %d failing calls for day 18 + 1 success for day 17, got %d", digestMaxAttempts, requestCount)
	}
	ids18 := digestIDsForDay(snap.Items, "2026-12-18")
	if digestRetryDue(snap, "2026-12-18", ids18, fixedNow.Add(5*time.Minute)) {
		t.Fatal("failed day should back off")
	}
	if !digestRetryDue(snap, "2026-12-18", ids18, fixedNow.Add(16*time.Minute)) {
		t.Fatal("failed day should retry after 15 minutes")
	}

	svc.now = func() time.Time { return fixedNow.Add(16 * time.Minute) }
	if err := svc.digestIfNeeded(context.Background()); err == nil {
		t.Fatal("expected day 18 failure again")
	}
	snap = svc.snapshot()
	if len(snap.Digests) != 1 || snap.Digests[0].Date != "2026-12-17" || snap.DigestFailures != 2 {
		t.Fatalf("second failed pass should keep day 17 and count 2 failures: %+v", snap)
	}
	if snap.DigestRetries["2026-12-18"].Failures != 2 {
		t.Fatalf("day 18 failures should increment: %+v", snap.DigestRetries)
	}
	mu.Lock()
	requestCount = len(requests)
	mu.Unlock()
	if requestCount != 2*digestMaxAttempts+1 {
		t.Fatalf("expected %d more calls for day 18 only, got %d total", digestMaxAttempts, requestCount)
	}
	if digestRetryDue(snap, "2026-12-18", ids18, fixedNow.Add(16*time.Minute+29*time.Minute)) {
		t.Fatal("second failure should back off for 30 minutes")
	}
	if !digestRetryDue(snap, "2026-12-18", ids18, fixedNow.Add(16*time.Minute+30*time.Minute)) {
		t.Fatal("second failure should retry after 30 minutes")
	}

	mu.Lock()
	failDay18 = false
	mu.Unlock()
	current := svc.snapshot()
	current.Items = append(current.Items, translatedDigestItem("d", time.Date(2026, 12, 18, 3, 0, 0, 0, time.UTC), "Source D"))
	svc.mu.Lock()
	svc.state = current
	svc.mu.Unlock()
	ids18New := digestIDsForDay(current.Items, "2026-12-18")
	if len(ids18New) != 3 {
		t.Fatalf("expected 3 ids after adding an item, got %v", ids18New)
	}
	if !digestRetryDue(snap, "2026-12-18", ids18New, fixedNow.Add(16*time.Minute+time.Minute)) {
		t.Fatal("changed item set should bypass backoff")
	}
	svc.now = func() time.Time { return fixedNow.Add(16*time.Minute + time.Minute) }
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded after new item: %v", err)
	}
	mu.Lock()
	requestCount = len(requests)
	mu.Unlock()
	if requestCount != 2*digestMaxAttempts+2 {
		t.Fatalf("expected one call for the changed day, got %d total", requestCount)
	}
	final := svc.snapshot()
	if len(final.Digests) != 2 || final.Digests[0].Date != "2026-12-18" || final.Digests[0].ItemCount != 3 {
		t.Fatalf("unexpected digests after recovery: %+v", final.Digests)
	}
	if final.DigestFailures != 0 || final.LastDigestError != "" || len(final.DigestRetries) != 0 {
		t.Fatalf("recovered day should clear failure state: %+v", final)
	}
	if final.DigestPromptTokens != 22 || final.DigestCompletionTokens != 44 {
		t.Fatalf("unexpected token totals: %d/%d", final.DigestPromptTokens, final.DigestCompletionTokens)
	}
}

func TestDigestRejectsTruncatedCompletion(t *testing.T) {
	var (
		mu        sync.Mutex
		calls     int
		systems   []string
		maxTokens []int
	)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/chat/completions" {
			http.NotFound(w, r)
			return
		}
		var payload struct {
			MaxTokens int                 `json:"max_tokens"`
			Messages  []map[string]string `json:"messages"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			http.Error(w, "bad json", http.StatusBadRequest)
			return
		}
		mu.Lock()
		calls++
		if len(payload.Messages) > 0 {
			systems = append(systems, payload.Messages[0]["content"])
		}
		maxTokens = append(maxTokens, payload.MaxTokens)
		mu.Unlock()
		content, _ := json.Marshal(validDigestCandidateFor(1))
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"choices": []any{map[string]any{
				"message":       map[string]string{"content": string(content)},
				"finish_reason": "length",
			}},
			"usage": map[string]int{"prompt_tokens": 7, "completion_tokens": 9},
		})
	}))
	defer server.Close()
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	stubArticleFetcherSuccess(svc)
	svc.state.Items = []NewsItem{translatedDigestItem("one", fixedNow, "Test Source")}
	if err := svc.digestIfNeeded(context.Background()); err == nil {
		t.Fatal("expected truncated completion to fail")
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 0 {
		t.Fatalf("truncated completion must never be stored: %+v", snap.Digests)
	}
	if snap.DigestFailures != 1 || !strings.Contains(snap.LastDigestError, "model_truncated") {
		t.Fatalf("expected model_truncated failure, got %q", snap.LastDigestError)
	}
	if snap.DigestPromptTokens != digestMaxAttempts*7 || snap.DigestCompletionTokens != digestMaxAttempts*9 {
		t.Fatalf("unexpected token totals: %d/%d", snap.DigestPromptTokens, snap.DigestCompletionTokens)
	}
	if digestCallFailureReason(errors.New("digest output truncated: finish_reason=length")) != "model_truncated" {
		t.Fatal("truncation should map to model_truncated")
	}
	mu.Lock()
	defer mu.Unlock()
	if calls != digestMaxAttempts {
		t.Fatalf("expected %d truncation attempts, got %d", digestMaxAttempts, calls)
	}
	if len(systems) != digestMaxAttempts {
		t.Fatalf("expected %d captured system prompts, got %d", digestMaxAttempts, len(systems))
	}
	for _, want := range maxTokens {
		if want != digestMaxTokens {
			t.Fatalf("digest max_tokens = %d, want %d", want, digestMaxTokens)
		}
	}
	if !strings.Contains(systems[1], "hit the token limit") || !strings.Contains(systems[2], "hit the token limit") {
		t.Fatalf("truncated retry should append shortened retry feedback: %q", systems[1])
	}
}

func TestDigestSnapshotClonesRetryState(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json"), MaxItems: 10})
	attemptAt := fixedNow
	svc.state.DigestRetries = map[string]digestRetryState{
		"2026-12-18": {Failures: 2, LastAttemptAt: &attemptAt, AttemptIDs: []string{"a", "b"}},
	}
	snap := svc.snapshot()
	snap.DigestRetries["2026-12-18"] = digestRetryState{Failures: 99}
	snap.DigestRetries["2026-12-19"] = digestRetryState{Failures: 1}
	actual := svc.snapshot()
	if len(actual.DigestRetries) != 1 || actual.DigestRetries["2026-12-18"].Failures != 2 {
		t.Fatalf("snapshot must clone retry state: %+v", actual.DigestRetries)
	}
	if !sameDigestItemIDs(actual.DigestRetries["2026-12-18"].AttemptIDs, []string{"a", "b"}) {
		t.Fatalf("snapshot must clone attempt ids: %+v", actual.DigestRetries)
	}
}

func TestDigestRetryDueCapsBackoffAtSixHours(t *testing.T) {
	attemptAt := fixedNow
	current := state{DigestRetries: map[string]digestRetryState{
		"2026-12-18": {Failures: 10, LastAttemptAt: &attemptAt, AttemptIDs: []string{"a"}},
	}}
	ids := []string{"a"}
	if digestRetryDue(current, "2026-12-18", ids, fixedNow.Add(6*time.Hour-time.Minute)) {
		t.Fatal("backoff should be capped at 6h")
	}
	if !digestRetryDue(current, "2026-12-18", ids, fixedNow.Add(6*time.Hour)) {
		t.Fatal("retry should be due at 6h")
	}
	if !digestRetryDue(state{}, "2026-12-18", ids, fixedNow) {
		t.Fatal("missing retry state should be due immediately")
	}
	if !digestRetryDue(current, "2026-12-18", []string{"a", "b"}, fixedNow.Add(time.Minute)) {
		t.Fatal("changed item set should be due immediately")
	}
}

func TestDigestPrunesStaleRetryEntries(t *testing.T) {
	attemptAt := fixedNow
	current := state{
		Digests: []DailyDigest{buildDigest(validDigestCandidateFor(1), "2026-12-18", makeDigestBatch(1), fixedNow)},
		DigestRetries: map[string]digestRetryState{
			"2026-12-18": {Failures: 1, LastAttemptAt: &attemptAt, AttemptIDs: []string{"item-00"}},
			"2026-12-17": {Failures: 1, LastAttemptAt: &attemptAt, AttemptIDs: []string{"old"}},
			"2026-12-10": {Failures: 1, LastAttemptAt: &attemptAt, AttemptIDs: []string{"x"}},
		},
		DigestFailures:  3,
		LastDigestError: "old error",
	}
	batches := selectDigestBatches(makeDigestBatch(1))
	if !pruneDigestRetries(&current, batches) {
		t.Fatal("expected stale retry entries to be pruned")
	}
	if len(current.DigestRetries) != 0 {
		t.Fatalf("stale retry entries survived: %+v", current.DigestRetries)
	}
	if current.DigestFailures != 0 || current.LastDigestError != "" {
		t.Fatalf("failure summary should be recalculated: %+v", current)
	}
	if pruneDigestRetries(&current, batches) {
		t.Fatal("pruning an empty retry map should report no change")
	}
}

func TestDigestTimeoutsScaleWithDays(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json"), DigestTimeout: 120 * time.Second})
	wantDay := time.Duration(articleFetchWaves(defaultMaxItems))*articleFetchTimeout +
		time.Duration(digestMaxAttempts)*120*time.Second + 5*time.Second
	if got := svc.digestDayTimeout(); got != wantDay {
		t.Fatalf("digestDayTimeout=%s, want %s", got, wantDay)
	}
	wantPass := time.Duration(digestMaxDigests)*wantDay + 10*time.Second
	if got := svc.digestPassTimeout(); got != wantPass {
		t.Fatalf("digestPassTimeout=%s, want %s", got, wantPass)
	}

	small := newService(Config{
		DataFile:      filepath.Join(t.TempDir(), "news.json"),
		DigestTimeout: 120 * time.Second,
		MaxItems:      10,
	})
	wantSmallDay := 3*articleFetchTimeout + time.Duration(digestMaxAttempts)*120*time.Second + 5*time.Second
	if got := small.digestDayTimeout(); got != wantSmallDay {
		t.Fatalf("digestDayTimeout with MaxItems=10 = %s, want %s", got, wantSmallDay)
	}
}

func TestDigestFetchesArticlesBeforeGenerationAndPersistsOnModelFailure(t *testing.T) {
	var (
		mu         sync.Mutex
		fetchCalls = map[string]int{}
		events     []string
		failModel  = true
	)
	server, mock := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
		mu.Lock()
		events = append(events, "digest")
		fail := failModel
		mu.Unlock()
		if fail {
			return http.StatusInternalServerError, "model down"
		}
		return validDigestReplyForRequest(req)
	})
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	svc.articleFetcher = func(_ context.Context, rawURL string) (string, error) {
		mu.Lock()
		fetchCalls[rawURL]++
		events = append(events, "fetch")
		mu.Unlock()
		return articleTestExcerpt, nil
	}
	svc.state.Items = []NewsItem{
		translatedDigestItem("a", time.Date(2026, 12, 18, 1, 0, 0, 0, time.UTC), "Source A"),
		translatedDigestItem("b", time.Date(2026, 12, 18, 2, 0, 0, 0, time.UTC), "Source B"),
	}
	if err := svc.digestIfNeeded(context.Background()); err == nil {
		t.Fatal("expected model failure to be returned")
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 0 || snap.DigestFailures != 1 {
		t.Fatalf("unexpected state after model failure: %+v", snap)
	}
	if mock.digestCalls != digestMaxAttempts {
		t.Fatalf("expected %d digest attempts, got %d", digestMaxAttempts, mock.digestCalls)
	}
	mu.Lock()
	if fetchCalls["https://example.com/a"] != 1 || fetchCalls["https://example.com/b"] != 1 || len(fetchCalls) != 2 {
		mu.Unlock()
		t.Fatalf("unexpected article fetch calls: %+v", fetchCalls)
	}
	if len(events) != digestMaxAttempts+2 {
		mu.Unlock()
		t.Fatalf("unexpected event order: %v", events)
	}
	for i := 0; i < 2; i++ {
		if events[i] != "fetch" {
			mu.Unlock()
			t.Fatalf("article fetch should run before digest writing: %v", events)
		}
	}
	for i := 2; i < len(events); i++ {
		if events[i] != "digest" {
			mu.Unlock()
			t.Fatalf("unexpected event order: %v", events)
		}
	}
	mu.Unlock()

	for _, item := range snap.Items {
		if item.ArticleText != articleTestExcerpt {
			t.Fatalf("item %s missing excerpt: %q", item.ID, item.ArticleText)
		}
		if item.ArticleFetchedAt == nil || !item.ArticleFetchedAt.Equal(fixedNow) {
			t.Fatalf("item %s missing article timestamp: %v", item.ID, item.ArticleFetchedAt)
		}
		if item.ArticleError != "" {
			t.Fatalf("item %s has unexpected article error: %q", item.ID, item.ArticleError)
		}
	}

	reloaded := newService(cfg)
	reloadedItems := reloaded.snapshot().Items
	if len(reloadedItems) != 2 {
		t.Fatalf("reloaded items = %d, want 2", len(reloadedItems))
	}
	for _, item := range reloadedItems {
		if item.ArticleText != articleTestExcerpt || item.ArticleFetchedAt == nil {
			t.Fatalf("article excerpt did not survive failed model call: %+v", item)
		}
	}

	mu.Lock()
	failModel = false
	mu.Unlock()
	svc.now = func() time.Time { return fixedNow.Add(16 * time.Minute) }
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded after backoff: %v", err)
	}
	snap = svc.snapshot()
	if len(snap.Digests) != 1 || snap.Digests[0].ItemCount != 2 {
		t.Fatalf("expected digest after recovery: %+v", snap.Digests)
	}
	if mock.digestCalls != digestMaxAttempts+1 {
		t.Fatalf("expected one more digest call after backoff, got %d", mock.digestCalls)
	}
	mu.Lock()
	if fetchCalls["https://example.com/a"] != 1 || fetchCalls["https://example.com/b"] != 1 || len(fetchCalls) != 2 {
		mu.Unlock()
		t.Fatalf("cached excerpts should not be fetched again: %+v", fetchCalls)
	}
	mu.Unlock()
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded with current digest: %v", err)
	}
	mu.Lock()
	if len(fetchCalls) != 2 || fetchCalls["https://example.com/a"] != 1 || mock.digestCalls != digestMaxAttempts+1 {
		mu.Unlock()
		t.Fatalf("current digest should not trigger fetches or calls: fetches=%+v calls=%d", fetchCalls, mock.digestCalls)
	}
	mu.Unlock()
}

func TestDigestArticleFetchFailureFallsBackToSummary(t *testing.T) {
	var (
		mu         sync.Mutex
		fetchCalls int
	)
	server, mock := newDigestMock(t, func(_ int, req digestMockRequest) (int, string) {
		return validDigestReplyForRequest(req)
	})
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4.1-flash-eco-1214",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	svc.articleFetcher = func(_ context.Context, rawURL string) (string, error) {
		mu.Lock()
		fetchCalls++
		mu.Unlock()
		if strings.HasSuffix(rawURL, "/broken") {
			return "", errors.New("upstream article unavailable")
		}
		return "too short", nil
	}
	svc.state.Items = []NewsItem{
		translatedDigestItem("broken", time.Date(2026, 12, 18, 1, 0, 0, 0, time.UTC), "Source A"),
		translatedDigestItem("short", time.Date(2026, 12, 18, 2, 0, 0, 0, time.UTC), "Source B"),
	}
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("article failures must not fail the day: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 1 || mock.digestCalls != 1 {
		t.Fatalf("expected digest from title and summary: digests=%d calls=%d", len(snap.Digests), mock.digestCalls)
	}
	if snap.LastDigestError != "" || snap.DigestFailures != 0 {
		t.Fatalf("article failures should not record digest failure: %+v", snap)
	}
	byID := map[string]NewsItem{}
	for _, item := range snap.Items {
		byID[item.ID] = item
	}
	if item := byID["broken"]; item.ArticleText != "" || !strings.Contains(item.ArticleError, "upstream article unavailable") || item.ArticleFetchedAt == nil {
		t.Fatalf("unexpected broken item article state: %+v", item)
	}
	if item := byID["short"]; item.ArticleText != "" || !strings.Contains(item.ArticleError, "article text too short") || item.ArticleFetchedAt == nil {
		t.Fatalf("unexpected short item article state: %+v", item)
	}
	mu.Lock()
	defer mu.Unlock()
	if fetchCalls != 2 {
		t.Fatalf("expected 2 article fetches, got %d", fetchCalls)
	}
}

func TestDigestLengthIssueNamesCorrection(t *testing.T) {
	bounds := digestLengthBounds{Min: 100, Target: 150, Max: 200}
	if got := digestLengthIssue("en", 260, bounds, 3); !strings.Contains(got, "shorten by at least 60 characters") || !strings.Contains(got, "must be 100-200 for 3 items") {
		t.Fatalf("over-max issue missing correction amount: %s", got)
	}
	if got := digestLengthIssue("zh", 40, bounds, 3); !strings.Contains(got, "lengthen by at least 60 characters") {
		t.Fatalf("under-min issue missing correction amount: %s", got)
	}
}

func TestDigestLaterAttemptsRegenerateAndFinalAttemptAnchors(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	first := validDigestCandidateFor(2)
	first.LeadZh[0].Text = "太短。"
	firstJSON, _ := json.Marshal(first)
	second := validDigestCandidateFor(2)
	second.Sections[0].ParagraphsEn[0].Text = "This is not just a tool, but a platform that will delve into every workflow for teams across the industry today, according to the company."
	secondJSON, _ := json.Marshal(second)
	third := validDigestCandidateFor(2)
	third.LeadZh[0].Text = "又太短。"
	thirdJSON, _ := json.Marshal(third)
	fourth := validDigestCandidateFor(2)
	fourth.LeadEn[0].Text = "Still too short."
	fourthJSON, _ := json.Marshal(fourth)
	fifth := validDigestCandidateFor(2)
	fifth.TitleEn = "AI"
	fifthJSON, _ := json.Marshal(fifth)
	server, mock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		switch call {
		case 1:
			return 0, string(firstJSON)
		case 2:
			return 0, string(secondJSON)
		case 3:
			return 0, string(thirdJSON)
		case 4:
			return 0, string(fourthJSON)
		case 5:
			return 0, string(fifthJSON)
		default:
			return validDigestReplyForRequest(req)
		}
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	restrictServiceItemsToDay(t, svc, "2026-12-18")
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	if mock.digestCalls != digestMaxAttempts || len(mock.requests) != digestMaxAttempts {
		t.Fatalf("expected %d digest calls, got %d", digestMaxAttempts, mock.digestCalls)
	}
	if got := len(mock.requests[1].Messages); got != 4 {
		t.Fatalf("second attempt should carry the previous draft, got %d messages", got)
	}
	for _, idx := range []int{2, 3, 4} {
		later := mock.requests[idx]
		if len(later.Messages) != 2 {
			t.Fatalf("attempt %d should regenerate from system and user only, got %d messages", idx+1, len(later.Messages))
		}
		if !strings.Contains(later.System, "failed validation") {
			t.Fatalf("attempt %d system prompt missing validation feedback: %s", idx+1, later.System)
		}
	}
	for _, want := range []string{"not X but Y", "merge related items", "at most 8 paragraphs"} {
		if !strings.Contains(mock.requests[2].System, want) {
			t.Fatalf("third attempt system prompt missing %q: %s", want, mock.requests[2].System)
		}
	}
	if !strings.Contains(mock.requests[3].System, "leadZh paragraph 1 was") {
		t.Fatalf("fourth attempt system prompt missing third draft feedback: %s", mock.requests[3].System)
	}
	if !strings.Contains(mock.requests[4].System, "leadEn paragraph 1 was") {
		t.Fatalf("fifth attempt system prompt missing fourth draft feedback: %s", mock.requests[4].System)
	}
	final := mock.requests[5]
	if len(final.Messages) != 4 {
		t.Fatalf("final attempt should anchor the fifth draft, got %d messages", len(final.Messages))
	}
	if final.Messages[2]["role"] != "assistant" || final.Messages[2]["content"] != string(fifthJSON) {
		t.Fatalf("final attempt should include the fifth draft: %+v", final.Messages[2])
	}
	if feedback := final.Messages[3]["content"]; !strings.Contains(feedback, "titleEn was") || !strings.Contains(feedback, "failed validation") {
		t.Fatalf("final attempt feedback missing fifth draft issues: %s", feedback)
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 1 || !digestValid(snap.Digests[0]) || snap.DigestFailures != 0 {
		t.Fatalf("expected valid digest after fresh middle and anchored final attempt: %+v", snap)
	}
}

func TestDigestCoverageMissingCount(t *testing.T) {
	cases := []struct {
		issues []string
		want   int
	}{
		{nil, 0},
		{[]string{"banned AI-style pattern: 而非 (matched \"而非\")"}, 0},
		{[]string{"zh coverage missing item indices: 3"}, 1},
		{[]string{"zh coverage missing item indices: 3, 32", "en coverage missing item indices: 3, 32"}, 2},
		{[]string{"zh coverage missing item indices: 1, 2, 3, 4", "en coverage missing item indices: 1, 2, 3, 4"}, 4},
	}
	for _, tc := range cases {
		if got := digestCoverageMissingCount(tc.issues); got != tc.want {
			t.Fatalf("digestCoverageMissingCount(%v) = %d, want %d", tc.issues, got, tc.want)
		}
	}
}

func TestDigestFinalAttemptAnchorsSmallCoverageMiss(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	missing := validDigestCandidateFor(2)
	missing.Sections[1].ParagraphsZh[0].Covers = nil
	missing.Sections[1].ParagraphsEn[0].Covers = nil
	missingJSON, _ := json.Marshal(missing)
	server, mock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		if call < digestMaxAttempts {
			return 0, string(missingJSON)
		}
		return validDigestReplyForRequest(req)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	restrictServiceItemsToDay(t, svc, "2026-12-18")
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	if mock.digestCalls != digestMaxAttempts {
		t.Fatalf("expected %d digest calls, got %d", digestMaxAttempts, mock.digestCalls)
	}
	for idx := 1; idx < digestMaxAttempts-1; idx++ {
		if got := len(mock.requests[idx].Messages); got != 2 {
			t.Fatalf("attempt %d with missing coverage should regenerate fresh, got %d messages", idx+1, got)
		}
	}
	final := mock.requests[digestMaxAttempts-1]
	if len(final.Messages) != 4 {
		t.Fatalf("final attempt with a small coverage miss should anchor the previous draft, got %d messages", len(final.Messages))
	}
	if final.Messages[2]["role"] != "assistant" || final.Messages[2]["content"] != string(missingJSON) {
		t.Fatalf("final attempt should include the fifth draft: %+v", final.Messages[2])
	}
	if feedback := final.Messages[3]["content"]; !strings.Contains(feedback, "coverage missing item indices: 2") {
		t.Fatalf("final attempt feedback missing coverage issue: %s", feedback)
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 1 || !digestValid(snap.Digests[0]) || snap.DigestFailures != 0 {
		t.Fatalf("expected valid digest after anchored final repair: %+v", snap)
	}
}

func TestServiceStartRetriesFailedDigestImmediately(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	item := translatedDigestItem("restart-item", fixedNow, "Test RSS")
	ids := []string{item.ID}
	statePath := filepath.Join(t.TempDir(), "news.json")
	attemptAt := fixedNow.Add(-time.Hour)
	raw := state{
		Items:   []NewsItem{item},
		Digests: []DailyDigest{},
		DigestRetries: map[string]digestRetryState{
			"2026-12-18": {Failures: 20, LastAttemptAt: &attemptAt, AttemptIDs: ids},
		},
		LastDigestError: "digest generation failed: old validation",
	}
	if err := saveState(statePath, raw); err != nil {
		t.Fatalf("saveState: %v", err)
	}
	server, mock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		return validDigestReplyForRequest(req)
	})
	cfg := testConfig(t, feeds.URL, "")
	cfg.DataFile = statePath
	cfg.DeepSeekAPIKey = "test-key"
	cfg.DeepSeekBaseURL = server.URL
	cfg.DeepSeekModel = "deepseek-v4.1-flash-eco-1214"
	cfg.TranslateTimeout = 2 * time.Second
	cfg.DigestTimeout = 2 * time.Second
	cfg.MaxItems = 10
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	stubArticleFetcherSuccess(svc)
	loaded := svc.snapshot()
	entry := loaded.DigestRetries["2026-12-18"]
	if entry.Failures != 20 || len(entry.AttemptIDs) != 1 || entry.LastAttemptAt != nil {
		t.Fatalf("startup should clear retry backoff while keeping counts: %+v", entry)
	}
	if !digestRetryDue(loaded, "2026-12-18", ids, fixedNow) {
		t.Fatal("failed day should be due immediately after startup")
	}
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	if mock.digestCalls != 1 {
		t.Fatalf("expected immediate retry after startup, calls=%d", mock.digestCalls)
	}
	done := svc.snapshot()
	if len(done.Digests) != 1 || done.DigestFailures != 0 || len(done.DigestRetries) != 0 {
		t.Fatalf("expected digest success after startup retry: %+v", done)
	}
}

func TestDigestCoverageFailureRetriesWithoutPreviousDraft(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	bad := validDigestCandidateFor(2)
	bad.Sections[1].ParagraphsZh[0].Covers = nil
	bad.Sections[1].ParagraphsEn[0].Covers = nil
	badJSON, _ := json.Marshal(bad)
	server, mock := newDigestMock(t, func(call int, req digestMockRequest) (int, string) {
		if call == 1 {
			return 0, string(badJSON)
		}
		return validDigestReplyForRequest(req)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	restrictServiceItemsToDay(t, svc, "2026-12-18")
	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded: %v", err)
	}
	if mock.digestCalls != 2 || len(mock.requests) != 2 {
		t.Fatalf("expected retry after coverage failure, calls=%d", mock.digestCalls)
	}
	second := mock.requests[1]
	if len(second.Messages) != 2 {
		t.Fatalf("coverage failure retry should regenerate from system and user only, got %d messages", len(second.Messages))
	}
	for _, want := range []string{"failed validation", "coverage missing item indices: 2", "every listed index must appear in covers"} {
		if !strings.Contains(second.System, want) {
			t.Fatalf("coverage retry system prompt missing %q: %s", want, second.System)
		}
	}
	snap := svc.snapshot()
	if len(snap.Digests) != 1 || !digestValid(snap.Digests[0]) || snap.DigestFailures != 0 {
		t.Fatalf("expected valid digest after coverage retry: %+v", snap)
	}
}
