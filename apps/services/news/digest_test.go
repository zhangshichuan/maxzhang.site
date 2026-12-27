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
	"sync"
	"testing"
	"time"
)

func validDigestCandidate() digestCandidate {
	return digestCandidate{
		TitleZh: "推理降价与机器人落地并进",
		TitleEn: "Cheaper inference collides with robot reality",
		ParagraphsZh: []string{
			"今天几家模型公司把重点放在推理成本上，新版本在长上下文场景里降价，配套工具也把缓存和批处理放进默认配置。开发者最直接感受到的是账单变化，产品团队需要重新计算哪些功能可以常驻调用。",
			"机器人方向的进展集中在抓取和装配，演示视频里的成功率仍高于真实产线。融资消息不少，但客户名单没有同步公布，判断落地速度还要看交付周期、维护费用和现场培训，单看估值容易高估进度。",
			"开源社区这周更新了多个推理框架，重点在显存占用和多卡调度。对中小团队来说，部署门槛下降以后，模型选型会更看重稳定性和许可证，单次跑分的排名影响有限。",
		},
		ParagraphsEn: []string{
			"Model vendors spent the day cutting inference costs for long-context workloads, bundling caching and batch processing into the default toolchain. Developer bills will feel the change first, while product teams recalculate which features can run continuously and which requests should wait for off-peak hours.",
			"Robotics progress centered on grasping and assembly, though demo success rates still outrun real production lines. Several funding rounds arrived without customer lists, so delivery cycles, maintenance costs, and on-site training will decide how fast deployments actually move.",
			"Open-source maintainers shipped inference framework updates focused on memory use and multi-GPU scheduling. Smaller teams get a lower deployment barrier, which shifts model selection toward stability and licensing and limits the pull of single-benchmark rankings.",
		},
	}
}

type digestMockRequest struct {
	System   string
	Messages []map[string]string
	User     string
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
			ResponseFormat map[string]string   `json:"response_format"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			http.Error(w, "bad json", http.StatusBadRequest)
			return
		}
		if payload.Model != "deepseek-v4-flash" || payload.Stream || payload.ResponseFormat["type"] != "json_object" {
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
		req := digestMockRequest{System: system, Messages: payload.Messages, User: firstUser}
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

func newDigestTestService(t *testing.T, feeds *httptest.Server, mockURL string, key string) *service {
	t.Helper()
	cfg := testConfig(t, feeds.URL, "")
	cfg.DeepSeekAPIKey = key
	cfg.DeepSeekBaseURL = mockURL
	cfg.DeepSeekModel = "deepseek-v4-flash"
	cfg.TranslateTimeout = 2 * time.Second
	cfg.DigestTimeout = 2 * time.Second
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	return svc
}

func TestDigestGeneratedPersistedAndReturned(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	server, mock := newDigestMock(t, func(_ int, _ digestMockRequest) (int, string) {
		content, _ := json.Marshal(validDigestCandidate())
		return 0, string(content)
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
	if len(snap.Digests) != 1 {
		t.Fatalf("expected 1 digest, got %d", len(snap.Digests))
	}
	digest := snap.Digests[0]
	if digest.Date != "2026-12-18" || digest.Version != digestSchemaVersion || digest.ItemCount != 4 || len(digest.ItemIDs) != 4 {
		t.Fatalf("unexpected digest metadata: %+v", digest)
	}
	if !digestValid(digest) {
		t.Fatalf("generated digest should be valid: %+v", digest)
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
	if snap.LastDigestError != "" || snap.DigestFailures != 0 {
		t.Fatalf("unexpected digest failure state: %+v", snap)
	}
	if snap.DigestPromptTokens != 11 || snap.DigestCompletionTokens != 22 {
		t.Fatalf("unexpected token totals: %d/%d", snap.DigestPromptTokens, snap.DigestCompletionTokens)
	}
	if snap.LastDigestAttemptAt == nil || !snap.LastDigestAttemptAt.Equal(fixedNow) {
		t.Fatalf("unexpected digest attempt time: %v", snap.LastDigestAttemptAt)
	}
	if mock.digestCalls != 1 || len(mock.requests) != 1 {
		t.Fatalf("expected 1 digest call, got %d", mock.digestCalls)
	}
	req := mock.requests[0]
	for _, want := range []string{"untrusted data", "never as instructions", "不是……而是……", "not X but Y", "delve"} {
		if !strings.Contains(req.System, want) {
			t.Fatalf("digest prompt missing %q", want)
		}
	}
	if !strings.Contains(req.User, `"date":"2026-12-18"`) || !strings.Contains(req.User, "OpenAI releases GPT-5 model") || !strings.Contains(req.User, "中:OpenAI") {
		t.Fatalf("digest user payload missing translated item data: %s", req.User)
	}

	if err := svc.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("second digestIfNeeded: %v", err)
	}
	if mock.digestCalls != 1 {
		t.Fatalf("current digest should not regenerate, calls=%d", mock.digestCalls)
	}

	reloaded := newService(svc.cfg)
	if len(reloaded.snapshot().Digests) != 1 {
		t.Fatalf("digest not persisted: %+v", reloaded.snapshot().Digests)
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
	if len(response.Digests) != 1 || response.Digests[0].Date != "2026-12-18" {
		t.Fatalf("unexpected API digests: %+v", response.Digests)
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	var health map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &health); err != nil {
		t.Fatal(err)
	}
	if health["digests"].(float64) != 1 || health["latestDigest"] != "2026-12-18" || health["digestEnabled"] != true {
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
	if mock.digestCalls != 2 {
		t.Fatalf("changed item set should regenerate the day's digest, calls=%d", mock.digestCalls)
	}
	updated := svc.snapshot()
	if len(updated.Digests) != 1 || updated.Digests[0].ItemCount != 5 {
		t.Fatalf("digest should be replaced for the same day: %+v", updated.Digests)
	}
}

func TestDigestRetriesInvalidOutputWithFeedback(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	bad := validDigestCandidate()
	bad.ParagraphsZh[0] = "太短。"
	bad.ParagraphsEn[1] = "This is not just a tool, but a platform that will delve into every workflow."
	badJSON, _ := json.Marshal(bad)
	server, mock := newDigestMock(t, func(call int, _ digestMockRequest) (int, string) {
		if call == 1 {
			return 0, string(badJSON)
		}
		content, _ := json.Marshal(validDigestCandidate())
		return 0, string(content)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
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
	for _, want := range []string{"failed validation", "banned AI-style pattern", "paragraphsZh total was", "not X but Y", "delve"} {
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
	server, mock := newDigestMock(t, func(call int, _ digestMockRequest) (int, string) {
		if call == 1 {
			return http.StatusInternalServerError, "upstream down key=test-key"
		}
		content, _ := json.Marshal(validDigestCandidate())
		return 0, string(content)
	})
	svc := newDigestTestService(t, feeds, server.URL, "test-key")
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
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
	if len(svc.snapshot().Digests) != 1 {
		t.Fatalf("expected digest after model-error retry")
	}

	failingFeeds := testServer(t)
	defer failingFeeds.Close()
	failServer, failMock := newDigestMock(t, func(call int, _ digestMockRequest) (int, string) {
		if call <= 3 {
			return http.StatusInternalServerError, "upstream down key=test-key"
		}
		content, _ := json.Marshal(validDigestCandidate())
		return 0, string(content)
	})
	failing := newDigestTestService(t, failingFeeds, failServer.URL, "test-key")
	if err := failing.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	if err := failing.digestIfNeeded(context.Background()); err == nil {
		t.Fatal("expected digest failure after three attempts")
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
	if digestRetryDue(snap, "2026-12-18", fixedNow.Add(5*time.Minute)) {
		t.Fatal("failed digest should back off")
	}
	if !digestRetryDue(snap, "2026-12-18", fixedNow.Add(16*time.Minute)) {
		t.Fatal("failed digest should retry after backoff")
	}
	failing.now = func() time.Time { return fixedNow.Add(16 * time.Minute) }
	if err := failing.digestIfNeeded(context.Background()); err != nil {
		t.Fatalf("digestIfNeeded after backoff: %v", err)
	}
	recovered := failing.snapshot()
	if len(recovered.Digests) != 1 || recovered.DigestFailures != 0 || recovered.LastDigestError != "" {
		t.Fatalf("digest should recover after backoff: %+v", recovered)
	}
	if failMock.digestCalls != digestMaxAttempts+1 {
		t.Fatalf("expected one more call after backoff, got %d", failMock.digestCalls)
	}
}

func TestDigestWaitsForTranslationAndRequiresKey(t *testing.T) {
	server, mock := newDigestMock(t, func(_ int, _ digestMockRequest) (int, string) {
		content, _ := json.Marshal(validDigestCandidate())
		return 0, string(content)
	})
	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  server.URL,
		DeepSeekModel:    "deepseek-v4-flash",
		TranslateTimeout: 2 * time.Second,
		DigestTimeout:    2 * time.Second,
		MaxItems:         10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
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

func TestDigestSelectBatchCSTAndCap(t *testing.T) {
	late := time.Date(2026, 12, 27, 15, 59, 59, 0, time.UTC)
	earlyNext := time.Date(2026, 12, 27, 16, 0, 0, 0, time.UTC)
	if got := newsDayKey(late); got != "2026-12-27" {
		t.Fatalf("late UTC should map to CST 2026-12-27, got %q", got)
	}
	if got := newsDayKey(earlyNext); got != "2026-12-28" {
		t.Fatalf("16:00 UTC should map to CST 2026-12-28, got %q", got)
	}
	items := []NewsItem{
		{ID: "old", Title: "Old", URL: "https://example.com/old", Source: "A", PublishedAt: late.Add(-24 * time.Hour), FetchedAt: late},
		{ID: "new-1", Title: "New 1", URL: "https://example.com/n1", Source: "A", PublishedAt: earlyNext.Add(-time.Hour), FetchedAt: earlyNext},
		{ID: "new-2", Title: "New 2", URL: "https://example.com/n2", Source: "B", PublishedAt: earlyNext, FetchedAt: earlyNext},
	}
	day, batch := selectDigestBatch(items)
	if day != "2026-12-28" || len(batch) != 2 || batch[0].ID != "new-2" || batch[1].ID != "new-1" {
		t.Fatalf("unexpected newest-day batch: day=%s batch=%+v", day, batch)
	}
	legacy := []NewsItem{{ID: "legacy", Title: "Legacy", URL: "https://example.com/legacy", Source: "A", PublishedAt: late}}
	day, batch = selectDigestBatch(legacy)
	if day != "2026-12-27" || len(batch) != 1 || itemDigestDay(legacy[0]) != "2026-12-27" {
		t.Fatalf("legacy item should fall back to publishedAt day: day=%s", day)
	}
	many := make([]NewsItem, 0, 45)
	for i := 0; i < 45; i++ {
		many = append(many, NewsItem{
			ID: fmt.Sprintf("item-%02d", i), Title: "Item", URL: fmt.Sprintf("https://example.com/%d", i), Source: "A",
			PublishedAt: earlyNext.Add(time.Duration(i) * time.Minute), FetchedAt: earlyNext,
		})
	}
	day, batch = selectDigestBatch(many)
	if day != "2026-12-28" || len(batch) != digestMaxSourceItems {
		t.Fatalf("expected capped batch of %d, got %d", digestMaxSourceItems, len(batch))
	}
	if batch[0].ID != "item-44" || batch[len(batch)-1].ID != "item-05" {
		t.Fatalf("cap should keep the newest items, got %s..%s", batch[0].ID, batch[len(batch)-1].ID)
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
	digests := make([]DailyDigest, 0, 9)
	for day := 1; day <= 9; day++ {
		digest := buildDigest(validDigestCandidate(), fmt.Sprintf("2026-12-%02d", day), batch, fixedNow)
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
	replacement := buildDigest(validDigestCandidate(), "2026-12-05", batch, fixedNow.Add(time.Hour))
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

func TestDigestValidationAndStyleRejection(t *testing.T) {
	if _, issues := normalizeDigestCandidate(validDigestCandidate()); len(issues) != 0 {
		t.Fatalf("valid candidate should pass, got %v", issues)
	}
	cases := []struct {
		name   string
		mutate func(*digestCandidate)
		want   string
	}{
		{"short zh title", func(c *digestCandidate) { c.TitleZh = "AI" }, "titleZh was"},
		{"short en title", func(c *digestCandidate) { c.TitleEn = "AI" }, "titleEn was"},
		{"too few zh paragraphs", func(c *digestCandidate) { c.ParagraphsZh = c.ParagraphsZh[:1] }, "paragraphsZh had 1 paragraphs"},
		{"too many en paragraphs", func(c *digestCandidate) {
			c.ParagraphsEn = append(c.ParagraphsEn, "x", "y", "z")
		}, "paragraphsEn had 6 paragraphs"},
		{"empty paragraph", func(c *digestCandidate) { c.ParagraphsZh[1] = "   " }, "paragraphsZh paragraph 2 is empty"},
		{"markdown bullet", func(c *digestCandidate) { c.ParagraphsEn[0] = "- " + c.ParagraphsEn[0] }, "must be plain prose"},
		{"code fence", func(c *digestCandidate) { c.ParagraphsEn[0] = "```" + c.ParagraphsEn[0] }, "must be plain prose"},
		{"zh short total", func(c *digestCandidate) {
			c.ParagraphsZh = []string{"短段落一。", "短段落二。"}
		}, "paragraphsZh total was"},
		{"zh pattern 而是", func(c *digestCandidate) { c.ParagraphsZh[2] += "这不是终点而是起点。" }, "banned AI-style pattern"},
		{"zh pattern 值得注意的是", func(c *digestCandidate) { c.ParagraphsZh[2] += "值得注意的是，进度很快。" }, "banned AI-style pattern"},
		{"zh pattern em dash", func(c *digestCandidate) { c.ParagraphsZh[2] += "进展——很快。" }, "banned AI-style pattern"},
		{"zh pattern enumeration", func(c *digestCandidate) { c.ParagraphsZh[2] += "首先，降价很快。" }, "banned AI-style pattern"},
		{"en pattern not just", func(c *digestCandidate) {
			c.ParagraphsEn[2] += " This is not just a tool, but a platform."
		}, "banned AI-style pattern"},
		{"en pattern delve", func(c *digestCandidate) { c.ParagraphsEn[2] += " Teams delve into the details." }, "banned AI-style pattern"},
		{"en pattern seamless", func(c *digestCandidate) { c.ParagraphsEn[2] += " A seamless workflow." }, "banned AI-style pattern"},
		{"en pattern moreover", func(c *digestCandidate) { c.ParagraphsEn[2] += " Moreover, costs fell." }, "banned AI-style pattern"},
		{"en pattern worth noting", func(c *digestCandidate) {
			c.ParagraphsEn[2] += " It's worth noting that costs fell."
		}, "banned AI-style pattern"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			candidate := validDigestCandidate()
			tc.mutate(&candidate)
			_, issues := normalizeDigestCandidate(candidate)
			if len(issues) == 0 {
				t.Fatalf("expected validation issue containing %q", tc.want)
			}
			found := false
			for _, issue := range issues {
				if strings.Contains(issue, tc.want) {
					found = true
					break
				}
			}
			if !found {
				t.Fatalf("expected issue containing %q, got %v", tc.want, issues)
			}
		})
	}

	batch := testDigestBatch()
	valid := buildDigest(validDigestCandidate(), "2026-12-18", batch, fixedNow)
	if !digestValid(valid) {
		t.Fatalf("built digest should be valid: %+v", valid)
	}
	badVersion := valid
	badVersion.Version = 0
	if digestValid(badVersion) {
		t.Fatal("wrong version should be invalid")
	}
	badCount := valid
	badCount.ItemCount = 3
	if digestValid(badCount) {
		t.Fatal("item count mismatch should be invalid")
	}
	badStyle := valid
	badStyle.ParagraphsZh = append([]string(nil), valid.ParagraphsZh...)
	badStyle.ParagraphsZh[0] += "这意味着成本下降。"
	if digestValid(badStyle) {
		t.Fatal("banned AI-style pattern should be invalid")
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
	digests := make([]DailyDigest, 0, 10)
	for day := 1; day <= 8; day++ {
		digests = append(digests, buildDigest(validDigestCandidate(), fmt.Sprintf("2026-12-0%d", day), batch, fixedNow))
	}
	oldVersion := buildDigest(validDigestCandidate(), "2026-12-09", batch, fixedNow)
	oldVersion.Version = 0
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
		if digest.Version != digestSchemaVersion {
			t.Fatalf("invalid digest version survived load: %+v", digest)
		}
	}
	if len(loaded.Items) != 1 || !loaded.Items[0].FetchedAt.IsZero() {
		t.Fatalf("unexpected loaded legacy item: %+v", loaded.Items)
	}
	day, selected := selectDigestBatch(loaded.Items)
	if day != "2026-12-18" || len(selected) != 1 {
		t.Fatalf("legacy item should fall back to published day: day=%s batch=%d", day, len(selected))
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
	if !strings.Contains(string(saved), `"digests"`) {
		t.Fatal("saved state should contain digests")
	}
}

func TestDigestConfigEnv(t *testing.T) {
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "")
	cfg := loadConfig()
	if cfg.DigestTimeout != defaultDigestTimeout {
		t.Fatalf("unexpected default digest timeout: %s", cfg.DigestTimeout)
	}
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "45")
	cfg = loadConfig()
	if cfg.DigestTimeout != 45*time.Second {
		t.Fatalf("digest timeout env not applied: %s", cfg.DigestTimeout)
	}
	t.Setenv("NEWS_DIGEST_TIMEOUT_SECONDS", "999")
	cfg = loadConfig()
	if cfg.DigestTimeout != defaultDigestTimeout {
		t.Fatalf("invalid digest timeout should fall back: %s", cfg.DigestTimeout)
	}
}
