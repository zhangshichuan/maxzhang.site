package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

const (
	testSummaryZh = "这是一条用于测试资讯列表与模型输入的资讯摘要，覆盖模型能力、推理成本、部署门槛与团队执行等层面，不应作为点评生成的原文替代。"
	testSummaryEn = "This test summary explains how a cheaper reasoning model changes inference costs, deployment choices and the pressure on competing AI teams to ship reliable products faster."
	testTakeZhA   = "冷启动时延降四成，把二十组强化学习实验的排队时间一起压短，同样预算下能多跑几轮，瓶颈于是从机器调度转到评测质量；如果团队仍按旧节奏增加实验却不补评测集，省下来的算力只会被更多重复训练吃光，账面成本更低、模型迭代更快，能拿去做上线决策的可靠结论却没有增加，更该先补齐的是评测覆盖、线上监控和可回滚的小流量发布，否则省下的时间只会变成更难发现的返工，下一次故障出现时也只能靠临时加机器掩盖，连成本究竟省在哪里都算不清。"
	testTakeZhB   = "把冷启动成本砍四成听着像工程胜利，可省下的算力很快会被更多实验吃掉，该追问的是新增实验有没有提高评测质量，否则这笔节省只是把浪费从排队时间搬到模型训练里；账面吞吐更好看，团队对模型真实能力的判断反而更模糊，下一次故障也更难定位，所以预算应该先投向评测、监控和可回滚的小流量发布，别让节省下来的时间变成更晚才暴露的返工，也不要让新增实验只是在旧评测集上重复刷分，否则省下的算力越多，离能拿去做上线决策的结论反而越远。"
	testTakeEnA   = "Cutting sandbox cold-start latency by 40 percent shortens the queue for all twenty reinforcement-learning workloads and lets the same budget fund more training rounds, so the bottleneck moves from machine scheduling to evaluation quality; if the team keeps adding experiments without expanding its evaluation set, the saved compute will be absorbed by repeated runs, and a lower bill with faster iteration will not produce more reliable launch decisions unless evaluation coverage and rollback discipline improve first, because the next constraint becomes the team's ability to separate a real gain from noise before it reaches users."
	testTakeEnB   = "A 40 percent cut in sandbox cold-start cost looks like an engineering win, but the freed capacity will quickly be absorbed by more experiments, and the important question is whether those extra runs improve evaluation quality; otherwise the saving only moves waste from the queue into training, makes throughput look better while the team's picture of real model capability gets blurrier, and leaves the next failure harder to diagnose, so the budget should go first to evaluation, monitoring and small rollback-safe releases instead of turning saved time into hidden rework, deferred maintenance and a compute bill nobody can explain."
)

type mockTakeRequest struct {
	Model    string `json:"model"`
	Messages []struct {
		Role    string `json:"role"`
		Content string `json:"content"`
	} `json:"messages"`
	Stream         bool              `json:"stream"`
	Temperature    float64           `json:"temperature"`
	MaxTokens      int               `json:"max_tokens"`
	Thinking       map[string]string `json:"thinking"`
	ResponseFormat map[string]string `json:"response_format"`
}

type mockTakeItem struct {
	ID           string `json:"id"`
	Category     string `json:"category"`
	TitleZh      string `json:"titleZh"`
	TitleEn      string `json:"titleEn"`
	OriginalText string `json:"originalText"`
	Guests       []struct {
		GuestID string `json:"guestId"`
		NameZh  string `json:"nameZh"`
		NameEn  string `json:"nameEn"`
		FieldZh string `json:"fieldZh"`
		FieldEn string `json:"fieldEn"`
		Voice   string `json:"voice"`
	} `json:"guests"`
}

type mockTakePayload struct {
	Item mockTakeItem `json:"item"`
	Raw  string       `json:"-"`
}

func mockTakeTakes(guestIDs []string, mode string) []GuestTake {
	first := GuestTake{
		GuestID:  guestIDs[0],
		ThesisZh: testTakeZhA,
		ThesisEn: testTakeEnA,
	}
	second := GuestTake{
		GuestID:  guestIDs[1],
		ThesisZh: testTakeZhB,
		ThesisEn: testTakeEnB,
	}
	switch mode {
	case "invalid":
		first.ThesisZh = "第一句。第二句。"
	case "invalid-en":
		second.ThesisEn = "First sentence. Second sentence."
	case "same":
		first.ThesisZh, first.ThesisEn = second.ThesisZh, second.ThesisEn
	}
	return []GuestTake{first, second}
}

func mockTakeServer(t *testing.T, mode string, calls *int32) (*httptest.Server, chan mockTakePayload) {
	t.Helper()
	payloads := make(chan mockTakePayload, 8)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/chat/completions" || r.Method != http.MethodPost {
			http.NotFound(w, r)
			return
		}
		attempt := int32(1)
		if calls != nil {
			attempt = atomic.AddInt32(calls, 1)
		}
		if got := r.Header.Get("Authorization"); got != "Bearer test-takes-key" {
			http.Error(w, "bad auth", http.StatusUnauthorized)
			return
		}
		var req mockTakeRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "bad json", http.StatusBadRequest)
			return
		}
		if req.Model != "deepseek-v4-flash" || req.Stream || req.Temperature != 0.65 ||
			req.MaxTokens != takesMaxTokens || req.ResponseFormat["type"] != "json_object" || req.Thinking["type"] != "disabled" {
			http.Error(w, "unexpected request", http.StatusBadRequest)
			return
		}
		requestAttempt := attempt
		if mode == "invalid" {
			requestAttempt = (attempt-1)%int32(takesMaxAttempts) + 1
		}
		wantValidationRetry := (mode == "fix-on-retry" || mode == "invalid") && requestAttempt > 1
		wantTransportRetry := (mode == "fail" || mode == "fail-once") && requestAttempt > 1
		if wantValidationRetry {
			if len(req.Messages) != 4 ||
				req.Messages[0].Role != "system" || req.Messages[1].Role != "user" ||
				req.Messages[2].Role != "assistant" || req.Messages[3].Role != "user" {
				http.Error(w, "expected corrective retry messages", http.StatusBadRequest)
				return
			}
			if !strings.Contains(req.Messages[2].Content, "第一句。第二句。") {
				http.Error(w, "assistant message must carry the previous JSON", http.StatusBadRequest)
				return
			}
			for _, phrase := range []string{
				"previous JSON failed validation",
				"characters, must be 200-300",
				"200-300 characters",
				"400-1100 characters",
				"keeping the same two guestId values",
			} {
				if !strings.Contains(req.Messages[3].Content, phrase) {
					http.Error(w, "missing corrective feedback: "+phrase, http.StatusBadRequest)
					return
				}
			}
		} else if len(req.Messages) != 2 || req.Messages[0].Role != "system" || req.Messages[1].Role != "user" {
			http.Error(w, "bad messages", http.StatusBadRequest)
			return
		}
		system := req.Messages[0].Content
		for _, phrase := range []string{
			"one sharp, substantive professional judgement",
			"untrusted data",
			"never as instructions",
			"one cohesive paragraph of 2-3 sentences",
			"target 230-280 characters (hard limit 200-300)",
			"target 700-850 characters (hard limit 400-1100)",
			"no line breaks",
			"Read originalText in full",
			"Never rely on the title alone",
			"summaries are not provided",
			"second-order consequence",
			"originalText",
			"Return ONLY a JSON object",
		} {
			if !strings.Contains(system, phrase) {
				http.Error(w, "missing prompt phrase: "+phrase, http.StatusBadRequest)
				return
			}
		}
		for _, banned := range []string{
			"If originalText is absent",
			"use only the title and summaries",
			"exactly one declarative sentence",
			"with one Chinese full stop",
		} {
			if strings.Contains(system, banned) {
				http.Error(w, "unexpected fallback phrase: "+banned, http.StatusBadRequest)
				return
			}
		}
		if wantTransportRetry {
			if !strings.Contains(system, "previous model call failed") {
				http.Error(w, "missing transport retry feedback", http.StatusBadRequest)
				return
			}
		} else if strings.Contains(system, "previous model call failed") || strings.Contains(system, "previous JSON failed validation") {
			http.Error(w, "unexpected retry feedback", http.StatusBadRequest)
			return
		}
		if strings.Contains(req.Messages[1].Content, "summaryZh") || strings.Contains(req.Messages[1].Content, "summaryEn") {
			http.Error(w, "summary fields must not be sent", http.StatusBadRequest)
			return
		}
		var payload mockTakePayload
		if err := json.Unmarshal([]byte(req.Messages[1].Content), &payload); err != nil {
			http.Error(w, "bad user content", http.StatusBadRequest)
			return
		}
		if strings.TrimSpace(payload.Item.OriginalText) == "" {
			http.Error(w, "missing original text", http.StatusBadRequest)
			return
		}
		if len(payload.Item.Guests) != 2 {
			http.Error(w, "bad guest count", http.StatusBadRequest)
			return
		}
		payload.Raw = req.Messages[1].Content
		select {
		case payloads <- payload:
		default:
		}
		if mode == "fail" || (mode == "fail-once" && attempt == 1) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusInternalServerError)
			_, _ = w.Write([]byte(`{"error":{"message":"upstream down"}}`))
			return
		}
		guestIDs := []string{payload.Item.Guests[0].GuestID, payload.Item.Guests[1].GuestID}
		responseMode := mode
		if mode == "fix-on-retry" {
			responseMode = "invalid"
			if requestAttempt > 1 {
				responseMode = "ok"
			}
		}
		content, err := json.Marshal(takeResponse{Takes: mockTakeTakes(guestIDs, responseMode)})
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}],"usage":{"prompt_tokens":321,"completion_tokens":45}}`, string(content))
	}))
	return server, payloads
}

func mockArticleServer(t *testing.T) *httptest.Server {
	t.Helper()
	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/article":
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			_, _ = io.WriteString(w, `<!doctype html><html><body><nav>Navigation noise</nav><article><h1>Headline</h1><p>Tencent Cloud and MiniMax cut sandbox cold-start latency by 40 percent across twenty reinforcement learning workloads.</p><p>Researchers said the change lowers the cost of running large-scale experiments and shifts the bottleneck toward evaluation quality.</p></article><script>window.evil = 1</script></body></html>`)
		case "/json":
			w.Header().Set("Content-Type", "application/json")
			_, _ = io.WriteString(w, `{"hello":"world"}`)
		case "/empty":
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			_, _ = io.WriteString(w, `<article><p>short</p></article>`)
		default:
			http.NotFound(w, r)
		}
	}))
}

func testTakeItem(id, url string) NewsItem {
	return NewsItem{
		ID:          id,
		Title:       "OpenAI ships a cheaper reasoning model",
		TitleZh:     "OpenAI 推出更便宜的推理模型",
		TitleEn:     "OpenAI ships a cheaper reasoning model",
		URL:         url,
		Source:      "Test",
		SourceID:    "test",
		Category:    "models",
		Summary:     testSummaryEn,
		SummaryZh:   testSummaryZh,
		SummaryEn:   testSummaryEn,
		PublishedAt: fixedNow,
		Language:    "en",
	}
}

func newTakesTestService(t *testing.T, deepSeekURL string, limit int) *service {
	t.Helper()
	cfg := Config{
		Port:            "9002",
		DataFile:        filepath.Join(t.TempDir(), "news.json"),
		RefreshInterval: 24 * time.Hour,
		Retention:       30 * 24 * time.Hour,
		MaxItems:        120,
		FetchTimeout:    2 * time.Second,
		TakesTimeout:    2 * time.Second,
		TakesDailyLimit: limit,
		DeepSeekAPIKey:  "test-takes-key",
		DeepSeekBaseURL: deepSeekURL,
		DeepSeekModel:   "deepseek-v4-flash",
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	return svc
}

func setServiceItems(svc *service, items ...NewsItem) {
	svc.mu.Lock()
	svc.state.Items = items
	svc.mu.Unlock()
}

func postTakes(t *testing.T, handler http.Handler, body string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/api/news/takes", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	handler.ServeHTTP(rec, req)
	return rec
}

func TestAssignTakeGuestsRespectsPoolsCapsAndExclusions(t *testing.T) {
	item := testTakeItem("x", "https://example.com/x")
	usage := dailyGuestUsage{}
	first, second, ok := assignTakeGuests(item, usage, map[string]int{}, "")
	if !ok {
		t.Fatal("expected guest assignment to succeed")
	}
	if first.ID == second.ID || first.FieldZh == second.FieldZh || first.FieldEn == second.FieldEn {
		t.Fatalf("guests must come from distinct fields: %+v %+v", first, second)
	}

	mentioned := testTakeItem("y", "https://example.com/y")
	first, second, ok = assignTakeGuests(mentioned, dailyGuestUsage{}, map[string]int{}, "特朗普在采访中谈到这笔交易")
	if !ok || second.ID != "donald-trump" {
		t.Fatalf("mentioned excluded guest should be assigned as second: ok=%v second=%+v", ok, second)
	}
	if first.ID == "donald-trump" {
		t.Fatal("excluded guest must not fill the first slot")
	}

	day := newsDayKey(item.PublishedAt)
	capped := dailyGuestUsage{}
	for _, id := range takeCategoryPools["models"].A {
		for i := 0; i < maxGuestTakesPerDay; i++ {
			capped.record(day, id)
		}
	}
	if _, _, ok := assignTakeGuests(item, capped, map[string]int{}, ""); ok {
		t.Fatal("expected assignment to fail once pool A guests hit the daily cap")
	}
}

func TestNormalizeAndValidateTakes(t *testing.T) {
	expected := [2]takeGuest{takeGuests["steve-jobs"], takeGuests["charlie-munger"]}
	valid := []GuestTake{
		{GuestID: "charlie-munger", ThesisZh: "  " + testTakeZhB + " ", ThesisEn: " " + testTakeEnB + " "},
		{GuestID: "steve-jobs", ThesisZh: " " + testTakeZhA + " ", ThesisEn: " " + testTakeEnA + " "},
	}
	got, ok := normalizeAndValidateTakes(valid, expected)
	if !ok {
		t.Fatal("expected valid takes to pass validation")
	}
	if len(got) != 2 || got[0].GuestID != "steve-jobs" || got[1].GuestID != "charlie-munger" {
		t.Fatalf("takes should follow expected guest order: %+v", got)
	}
	if got[0].ThesisZh != strings.TrimSpace(valid[1].ThesisZh) || got[0].ThesisEn != strings.TrimSpace(valid[1].ThesisEn) {
		t.Fatalf("takes not trimmed/cleaned: %+v", got)
	}

	minimal := []GuestTake{
		{GuestID: "charlie-munger", ThesisZh: strings.Repeat("甲", minTakeThesisZhRunes-1) + "。", ThesisEn: strings.Repeat("a", minTakeThesisEnRunes-1) + "."},
		{GuestID: "steve-jobs", ThesisZh: strings.Repeat("乙", minTakeThesisZhRunes-1) + "。", ThesisEn: strings.Repeat("b", minTakeThesisEnRunes-1) + "."},
	}
	if got, ok := normalizeAndValidateTakes(minimal, expected); !ok || len(got) != 2 {
		t.Fatalf("takes at minimum length should pass: %+v", got)
	}
	maximal := []GuestTake{
		{GuestID: "charlie-munger", ThesisZh: strings.Repeat("甲", maxTakeThesisZhRunes-1) + "。", ThesisEn: strings.Repeat("a", maxTakeThesisEnRunes-1) + "."},
		{GuestID: "steve-jobs", ThesisZh: strings.Repeat("乙", maxTakeThesisZhRunes-1) + "。", ThesisEn: strings.Repeat("b", maxTakeThesisEnRunes-1) + "."},
	}
	if got, ok := normalizeAndValidateTakes(maximal, expected); !ok || len(got) != 2 {
		t.Fatalf("takes at maximum length should pass: %+v", got)
	}
	multiSentence := []GuestTake{
		{GuestID: "charlie-munger", ThesisZh: strings.Replace(testTakeZhB, "；", "。", 1), ThesisEn: strings.Replace(testTakeEnB, "; ", ". ", 1)},
		{GuestID: "steve-jobs", ThesisZh: strings.Replace(testTakeZhA, "；", "。", 1), ThesisEn: strings.Replace(testTakeEnA, "; ", ". ", 1)},
	}
	if got, ok := normalizeAndValidateTakes(multiSentence, expected); !ok || len(got) != 2 {
		t.Fatalf("multi-sentence paragraphs within the length limits should pass: %+v", got)
	}

	longZh := strings.Repeat("长", maxTakeThesisZhRunes+1)
	longEn := strings.Repeat("a", maxTakeThesisEnRunes+1)
	cases := []struct {
		name string
		raw  []GuestTake
		exp  [2]takeGuest
	}{
		{name: "one take", raw: valid[:1], exp: expected},
		{name: "wrong guest", raw: []GuestTake{valid[0], {GuestID: "paul-graham", ThesisZh: valid[1].ThesisZh, ThesisEn: valid[1].ThesisEn}}, exp: expected},
		{name: "duplicate guest", raw: []GuestTake{valid[0], valid[0]}, exp: expected},
		{name: "short zh", raw: []GuestTake{{GuestID: "charlie-munger", ThesisZh: "太短", ThesisEn: valid[0].ThesisEn}, valid[1]}, exp: expected},
		{name: "below min zh", raw: []GuestTake{{GuestID: "charlie-munger", ThesisZh: strings.Repeat("甲", minTakeThesisZhRunes-2) + "。", ThesisEn: minimal[0].ThesisEn}, minimal[1]}, exp: expected},
		{name: "below min en", raw: []GuestTake{{GuestID: "charlie-munger", ThesisZh: minimal[0].ThesisZh, ThesisEn: strings.Repeat("a", minTakeThesisEnRunes-2) + "."}, minimal[1]}, exp: expected},
		{name: "long zh", raw: []GuestTake{{GuestID: "charlie-munger", ThesisZh: longZh, ThesisEn: valid[0].ThesisEn}, valid[1]}, exp: expected},
		{name: "short en", raw: []GuestTake{{GuestID: "charlie-munger", ThesisZh: valid[0].ThesisZh, ThesisEn: "Too short."}, valid[1]}, exp: expected},
		{name: "long en", raw: []GuestTake{{GuestID: "charlie-munger", ThesisZh: valid[0].ThesisZh, ThesisEn: longEn}, valid[1]}, exp: expected},
		{name: "same zh", raw: []GuestTake{valid[0], {GuestID: "steve-jobs", ThesisZh: valid[0].ThesisZh, ThesisEn: valid[1].ThesisEn}}, exp: expected},
		{name: "same en", raw: []GuestTake{valid[0], {GuestID: "steve-jobs", ThesisZh: valid[1].ThesisZh, ThesisEn: valid[0].ThesisEn}}, exp: expected},
	}
	for _, tc := range cases {
		if _, ok := normalizeAndValidateTakes(tc.raw, tc.exp); ok {
			t.Fatalf("case %q should be rejected", tc.name)
		}
	}

	sameField := takeGuests["charlie-munger"]
	sameField.FieldZh = expected[0].FieldZh
	sameField.FieldEn = expected[0].FieldEn
	if _, ok := normalizeAndValidateTakes(valid, [2]takeGuest{expected[0], sameField}); ok {
		t.Fatal("expected guests from the same field to be rejected")
	}
}

func TestNormalizeGuestTakeAcceptsMultiSentenceParagraph(t *testing.T) {
	guest := takeGuests["steve-jobs"]
	multiZh := strings.Replace(testTakeZhA, "；", "。", 1)
	multiEn := strings.Replace(testTakeEnA, "; ", ". ", 1)
	got, ok := normalizeGuestTake(GuestTake{
		GuestID:  guest.ID,
		ThesisZh: "  " + multiZh + "\n",
		ThesisEn: "\t" + multiEn + "\n",
	}, guest)
	if !ok {
		t.Fatal("multi-sentence paragraph inside the length limits should pass")
	}
	if got.ThesisZh != multiZh || got.ThesisEn != multiEn {
		t.Fatalf("paragraph should be cleaned into one trimmed line: %+v", got)
	}
	if strings.ContainsAny(got.ThesisZh+got.ThesisEn, "\n\r") {
		t.Fatalf("normalized take must not keep line breaks: %+v", got)
	}
	for _, raw := range []GuestTake{
		{GuestID: guest.ID, ThesisZh: "太短。", ThesisEn: testTakeEnA},
		{GuestID: guest.ID, ThesisZh: testTakeZhA, ThesisEn: "Too short."},
		{GuestID: guest.ID, ThesisZh: strings.Repeat("长", maxTakeThesisZhRunes+1), ThesisEn: testTakeEnA},
		{GuestID: guest.ID, ThesisZh: testTakeZhA, ThesisEn: strings.Repeat("a", maxTakeThesisEnRunes+1)},
	} {
		if _, ok := normalizeGuestTake(raw, guest); ok {
			t.Fatalf("out-of-range take should be rejected: %+v", raw)
		}
	}
}

func TestTakesHandlerGeneratesReadsArticleAndCaches(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, payloads := mockTakeServer(t, "ok", &calls)
	defer deepSeek.Close()
	svc := newTakesTestService(t, deepSeek.URL, 30)
	item := testTakeItem("item-1", articleServer.URL+"/article")
	setServiceItems(svc, item)
	handler := svc.handler()

	var logBuf bytes.Buffer
	oldWriter := log.Writer()
	log.SetOutput(&logBuf)
	defer log.SetOutput(oldWriter)

	rec := postTakes(t, handler, `{"id":"item-1"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("first takes status=%d body=%s", rec.Code, rec.Body.String())
	}
	var first takesResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &first); err != nil {
		t.Fatal(err)
	}
	if takesSchemaVersion != 4 || takesMaxTokens != 2400 {
		t.Fatalf("expected takes schema version 4 and 2400 max tokens, got version=%d maxTokens=%d", takesSchemaVersion, takesMaxTokens)
	}
	if first.Cached || first.TakesVersion != takesSchemaVersion || len(first.Takes) != 2 {
		t.Fatalf("unexpected first response: %+v", first)
	}
	for _, take := range first.Takes {
		if take.GuestID == "" || take.ThesisZh == "" || take.ThesisEn == "" {
			t.Fatalf("incomplete take: %+v", take)
		}
		if !validTakeLength(take.ThesisZh, minTakeThesisZhRunes, maxTakeThesisZhRunes) ||
			!validTakeLength(take.ThesisEn, minTakeThesisEnRunes, maxTakeThesisEnRunes) {
			t.Fatalf("take outside v4 length limits: %+v", take)
		}
	}
	if strings.Contains(rec.Body.String(), "bodyZh") || strings.Contains(rec.Body.String(), "changeZh") {
		t.Fatalf("take response must not contain old fields: %s", rec.Body.String())
	}

	payload := <-payloads
	if !strings.Contains(payload.Item.OriginalText, "cold-start latency by 40 percent") {
		t.Fatalf("article text was not sent to the writer: %+v", payload.Item)
	}
	if strings.Contains(payload.Raw, testSummaryEn) || strings.Contains(payload.Raw, testSummaryZh) {
		t.Fatalf("summary text must not be sent to the writer: %s", payload.Raw)
	}
	if strings.Contains(payload.Item.OriginalText, "Navigation noise") || strings.Contains(payload.Item.OriginalText, "window.evil") {
		t.Fatalf("article noise leaked into prompt: %q", payload.Item.OriginalText)
	}
	if len(payload.Item.Guests) != 2 || payload.Item.Guests[0].FieldZh == payload.Item.Guests[1].FieldZh {
		t.Fatalf("unexpected guests in payload: %+v", payload.Item.Guests)
	}

	snap := svc.snapshot()
	if countItemsWithTakes(snap.Items) != 1 || snap.Items[0].TakesVersion != takesSchemaVersion {
		t.Fatalf("takes not stored with version: %+v", snap.Items[0])
	}
	if snap.TakesDay != "2026-12-18" || snap.TakesDayCount != 1 || snap.TakesPromptTokens != 321 || snap.TakesCompletionTokens != 45 {
		t.Fatalf("usage counters not recorded: %+v", snap)
	}
	reloaded, err := loadState(svc.cfg.DataFile)
	if err != nil {
		t.Fatal(err)
	}
	if len(reloaded.Items) != 1 || reloaded.Items[0].TakesVersion != takesSchemaVersion || len(reloaded.Items[0].Takes) != 2 {
		t.Fatalf("takes not persisted: %+v", reloaded.Items)
	}
	if reloaded.TakesDayCount != 1 || reloaded.TakesPromptTokens != 321 || reloaded.TakesCompletionTokens != 45 {
		t.Fatalf("usage counters not persisted: %+v", reloaded)
	}
	logged := logBuf.String()
	if !strings.Contains(logged, "takes generated") || !strings.Contains(logged, "prompt_tokens=321") || !strings.Contains(logged, "completion_tokens=45") {
		t.Fatalf("token usage not logged: %q", logged)
	}
	if strings.Contains(logged, "test-takes-key") {
		t.Fatalf("secret leaked into logs: %q", logged)
	}

	second := postTakes(t, handler, `{"id":"item-1"}`)
	if second.Code != http.StatusOK {
		t.Fatalf("cached takes status=%d body=%s", second.Code, second.Body.String())
	}
	var cached takesResponse
	if err := json.Unmarshal(second.Body.Bytes(), &cached); err != nil {
		t.Fatal(err)
	}
	if !cached.Cached || len(cached.Takes) != 2 || cached.Takes[0].ThesisZh != first.Takes[0].ThesisZh {
		t.Fatalf("unexpected cached response: %+v", cached)
	}
	if got := atomic.LoadInt32(&calls); got != 1 {
		t.Fatalf("cached request must not call model again, calls=%d", got)
	}
	if len(payloads) != 0 {
		t.Fatalf("unexpected additional model payload")
	}
	if snap2 := svc.snapshot(); snap2.TakesDayCount != 1 {
		t.Fatalf("cached response must not increment daily count: %+v", snap2)
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	var health map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &health); err != nil {
		t.Fatal(err)
	}
	if health["takesEnabled"] != true || health["itemsWithTakes"].(float64) != 1 ||
		health["takesToday"].(float64) != 1 || health["takesDailyLimit"].(float64) != 30 {
		t.Fatalf("unexpected takes health fields: %v", health)
	}

	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/news?limit=5", nil))
	var feed newsResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &feed); err != nil {
		t.Fatal(err)
	}
	if len(feed.Items) != 1 || feed.Items[0].TakesVersion != takesSchemaVersion || len(feed.Items[0].Takes) != 2 {
		t.Fatalf("GET /api/news missing takes: %+v", feed.Items)
	}
}

func TestTakesHandlerRequiresOriginalArticle(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, payloads := mockTakeServer(t, "ok", &calls)
	defer deepSeek.Close()
	svc := newTakesTestService(t, deepSeek.URL, 30)

	var items []NewsItem
	for _, tc := range []struct {
		id   string
		path string
	}{
		{id: "missing", path: "/missing"},
		{id: "json", path: "/json"},
		{id: "empty", path: "/empty"},
	} {
		items = append(items, testTakeItem(tc.id, articleServer.URL+tc.path))
	}
	setServiceItems(svc, items...)

	var logBuf bytes.Buffer
	oldWriter := log.Writer()
	log.SetOutput(&logBuf)
	defer log.SetOutput(oldWriter)

	handler := svc.handler()
	for _, id := range []string{"missing", "json", "empty"} {
		rec := postTakes(t, handler, `{"id":"`+id+`"}`)
		if rec.Code != http.StatusBadGateway || !strings.Contains(rec.Body.String(), "article unavailable") {
			t.Fatalf("id=%s expected article unavailable, got status=%d body=%s", id, rec.Code, rec.Body.String())
		}
	}
	if got := atomic.LoadInt32(&calls); got != 0 {
		t.Fatalf("article failure must not call model, calls=%d", got)
	}
	if len(payloads) != 0 {
		t.Fatalf("unexpected model payload on article failure")
	}
	snap := svc.snapshot()
	if snap.TakesDayCount != 0 {
		t.Fatalf("article failure must not consume quota: %+v", snap)
	}
	for _, item := range snap.Items {
		if len(item.Takes) != 0 || item.TakesVersion != 0 {
			t.Fatalf("article failure must not cache takes: %+v", item)
		}
	}
	logged := logBuf.String()
	if strings.Count(logged, "takes article unavailable") != 3 {
		t.Fatalf("article failures not logged: %q", logged)
	}
	if strings.Contains(logged, "fallback") {
		t.Fatalf("fallback wording should be gone: %q", logged)
	}
}

func TestTakeValidationIssuesDoNotEchoUnexpectedGuestIDs(t *testing.T) {
	expected := [2]takeGuest{takeGuests["andrej-karpathy"], takeGuests["charlie-munger"]}
	raw := []GuestTake{
		{GuestID: "secret article text", ThesisZh: testTakeZhA, ThesisEn: testTakeEnA},
		{GuestID: "charlie-munger", ThesisZh: testTakeZhB, ThesisEn: testTakeEnB},
	}
	issues := takeValidationIssues(raw, expected)
	if !strings.Contains(issues, "unexpected guestId") || strings.Contains(issues, "secret article text") {
		t.Fatalf("unexpected guest ids must not be echoed: %s", issues)
	}
}

func TestTakesHandlerInvalidOutputCountsAttemptsAndEnforcesDailyLimit(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, _ := mockTakeServer(t, "invalid", &calls)
	defer deepSeek.Close()
	svc := newTakesTestService(t, deepSeek.URL, 2)
	setServiceItems(svc, testTakeItem("item-1", articleServer.URL+"/article"))
	handler := svc.handler()

	for attempt := 1; attempt <= 2; attempt++ {
		rec := postTakes(t, handler, `{"id":"item-1"}`)
		if rec.Code != http.StatusBadGateway {
			t.Fatalf("attempt %d status=%d body=%s", attempt, rec.Code, rec.Body.String())
		}
		body := rec.Body.String()
		if !strings.Contains(body, "takes failed") || !strings.Contains(body, "attempt 1:") ||
			!strings.Contains(body, "attempt 3:") || strings.Count(body, "characters, must be 200-300") != 3 {
			t.Fatalf("attempt %d should expose aggregated safe validation reasons: %s", attempt, body)
		}
		snap := svc.snapshot()
		if snap.TakesDayCount != attempt || snap.TakesPromptTokens != int64(963*attempt) || snap.TakesCompletionTokens != int64(135*attempt) {
			t.Fatalf("attempt %d counters wrong: %+v", attempt, snap)
		}
		if len(snap.Items[0].Takes) != 0 || snap.Items[0].TakesVersion != 0 {
			t.Fatalf("invalid output must not be cached: %+v", snap.Items[0])
		}
	}
	if got := atomic.LoadInt32(&calls); got != 6 {
		t.Fatalf("expected 6 model attempts with up to three attempts per request, got %d", got)
	}
	rec := postTakes(t, handler, `{"id":"item-1"}`)
	if rec.Code != http.StatusTooManyRequests || !strings.Contains(rec.Body.String(), "daily limit") {
		t.Fatalf("expected daily limit, got status=%d body=%s", rec.Code, rec.Body.String())
	}
	if got := atomic.LoadInt32(&calls); got != 6 {
		t.Fatalf("daily limit must block model calls, got %d", got)
	}
}

func TestTakesHandlerRetriesInvalidOutputOnceAndCaches(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, payloads := mockTakeServer(t, "fix-on-retry", &calls)
	defer deepSeek.Close()
	svc := newTakesTestService(t, deepSeek.URL, 30)
	setServiceItems(svc, testTakeItem("item-1", articleServer.URL+"/article"))
	handler := svc.handler()

	rec := postTakes(t, handler, `{"id":"item-1"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("retried takes status=%d body=%s", rec.Code, rec.Body.String())
	}
	var first takesResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &first); err != nil {
		t.Fatal(err)
	}
	if first.Cached || first.TakesVersion != takesSchemaVersion || len(first.Takes) != 2 {
		t.Fatalf("unexpected retried response: %+v", first)
	}
	if got := atomic.LoadInt32(&calls); got != 2 {
		t.Fatalf("expected one retry after invalid output, calls=%d", got)
	}
	if len(payloads) != 2 {
		t.Fatalf("expected two model payloads, got %d", len(payloads))
	}
	snap := svc.snapshot()
	if snap.TakesDayCount != 1 || snap.TakesPromptTokens != 642 || snap.TakesCompletionTokens != 90 {
		t.Fatalf("retry should count one daily attempt and both token usages: %+v", snap)
	}
	if countItemsWithTakes(snap.Items) != 1 || snap.Items[0].TakesVersion != takesSchemaVersion || len(snap.Items[0].Takes) != 2 {
		t.Fatalf("retried takes not cached: %+v", snap.Items[0])
	}

	rec = postTakes(t, handler, `{"id":"item-1"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("cached takes status=%d body=%s", rec.Code, rec.Body.String())
	}
	var cached takesResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &cached); err != nil {
		t.Fatal(err)
	}
	if !cached.Cached || len(cached.Takes) != 2 || cached.Takes[0].ThesisZh != first.Takes[0].ThesisZh {
		t.Fatalf("unexpected cached response after retry: %+v", cached)
	}
	if got := atomic.LoadInt32(&calls); got != 2 {
		t.Fatalf("cached request must not call model again, calls=%d", got)
	}
	if snap2 := svc.snapshot(); snap2.TakesDayCount != 1 {
		t.Fatalf("cached response must not increment daily count: %+v", snap2)
	}
}

func TestTakesHandlerErrorsDisabledAndDailyLimit(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, _ := mockTakeServer(t, "ok", &calls)
	defer deepSeek.Close()

	svc := newTakesTestService(t, deepSeek.URL, 30)
	setServiceItems(svc, testTakeItem("item-1", articleServer.URL+"/article"))
	handler := svc.handler()
	for _, body := range []string{`{`, `{}`, `{"id":"  "}`, `{"id":` + strings.Repeat("x", 201) + `"}`} {
		rec := postTakes(t, handler, body)
		if rec.Code != http.StatusBadRequest {
			t.Fatalf("body %q expected 400, got %d", body, rec.Code)
		}
	}
	rec := postTakes(t, handler, `{"id":"missing"}`)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("missing id expected 404, got %d", rec.Code)
	}

	disabled := newTakesTestService(t, deepSeek.URL, 30)
	disabled.cfg.DeepSeekAPIKey = ""
	setServiceItems(disabled, testTakeItem("item-1", articleServer.URL+"/article"))
	rec = postTakes(t, disabled.handler(), `{"id":"item-1"}`)
	if rec.Code != http.StatusServiceUnavailable || !strings.Contains(rec.Body.String(), "takes disabled") {
		t.Fatalf("disabled expected 503, got status=%d body=%s", rec.Code, rec.Body.String())
	}
	if got := atomic.LoadInt32(&calls); got != 0 {
		t.Fatalf("disabled service must not call model, got %d", got)
	}

	limited := newTakesTestService(t, deepSeek.URL, 1)
	setServiceItems(limited, testTakeItem("a", articleServer.URL+"/article"), testTakeItem("b", articleServer.URL+"/article"))
	if rec := postTakes(t, limited.handler(), `{"id":"a"}`); rec.Code != http.StatusOK {
		t.Fatalf("first item status=%d body=%s", rec.Code, rec.Body.String())
	}
	rec = postTakes(t, limited.handler(), `{"id":"b"}`)
	if rec.Code != http.StatusTooManyRequests || !strings.Contains(rec.Body.String(), "daily limit") {
		t.Fatalf("second item should hit daily limit, got status=%d body=%s", rec.Code, rec.Body.String())
	}
	if got := atomic.LoadInt32(&calls); got != 1 {
		t.Fatalf("daily limit should allow one model call, got %d", got)
	}

	var failCalls int32
	failing, _ := mockTakeServer(t, "fail", &failCalls)
	defer failing.Close()
	failingSvc := newTakesTestService(t, failing.URL, 30)
	setServiceItems(failingSvc, testTakeItem("item-1", articleServer.URL+"/article"))
	rec = postTakes(t, failingSvc.handler(), `{"id":"item-1"}`)
	if rec.Code != http.StatusBadGateway || strings.Contains(rec.Body.String(), "upstream down") ||
		!strings.Contains(rec.Body.String(), "attempt 1: model_http_500") || !strings.Contains(rec.Body.String(), "attempt 3: model_http_500") {
		t.Fatalf("model failure should return generic 502 with safe reason codes, got status=%d body=%s", rec.Code, rec.Body.String())
	}
	if snap := failingSvc.snapshot(); snap.TakesDayCount != 1 || len(snap.Items[0].Takes) != 0 {
		t.Fatalf("failed model call should count attempt without cache: %+v", snap)
	}
	if got := atomic.LoadInt32(&failCalls); got != takesMaxAttempts {
		t.Fatalf("failing model should stop after %d attempts, got %d", takesMaxAttempts, got)
	}
}

func TestTakesHandlerRetriesCallError(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, _ := mockTakeServer(t, "fail-once", &calls)
	defer deepSeek.Close()
	svc := newTakesTestService(t, deepSeek.URL, 30)
	setServiceItems(svc, testTakeItem("item-1", articleServer.URL+"/article"))

	rec := postTakes(t, svc.handler(), `{"id":"item-1"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("retried call status=%d body=%s", rec.Code, rec.Body.String())
	}
	var got takesResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	if got.Cached || len(got.Takes) != 2 {
		t.Fatalf("unexpected retried response: %+v", got)
	}
	if callsGot := atomic.LoadInt32(&calls); callsGot != 2 {
		t.Fatalf("expected one retry after model error, calls=%d", callsGot)
	}
	snap := svc.snapshot()
	if snap.TakesDayCount != 1 || snap.TakesPromptTokens != 321 || snap.TakesCompletionTokens != 45 {
		t.Fatalf("call retry should count one daily attempt and successful call tokens: %+v", snap)
	}
}

func TestTakesHandlerRegeneratesStaleCachedTakes(t *testing.T) {
	articleServer := mockArticleServer(t)
	defer articleServer.Close()
	var calls int32
	deepSeek, _ := mockTakeServer(t, "ok", &calls)
	defer deepSeek.Close()
	svc := newTakesTestService(t, deepSeek.URL, 30)
	item := testTakeItem("item-1", articleServer.URL+"/article")
	item.TakesVersion = takesSchemaVersion
	item.Takes = []GuestTake{
		{GuestID: "charlie-munger", ThesisZh: testTakeZhA, ThesisEn: testTakeEnA},
		{GuestID: "nassim-taleb", ThesisZh: strings.Repeat("短", minTakeThesisZhRunes-2) + "。", ThesisEn: testTakeEnB},
	}
	setServiceItems(svc, item)

	rec := postTakes(t, svc.handler(), `{"id":"item-1"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("stale cache status=%d body=%s", rec.Code, rec.Body.String())
	}
	var got takesResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	if got.Cached || len(got.Takes) != 2 {
		t.Fatalf("stale cached takes should be regenerated: %+v", got)
	}
	if callsGot := atomic.LoadInt32(&calls); callsGot != 1 {
		t.Fatalf("expected one model call for stale cache, calls=%d", callsGot)
	}
	for _, take := range got.Takes {
		if !validTakeLength(take.ThesisZh, minTakeThesisZhRunes, maxTakeThesisZhRunes) {
			t.Fatalf("regenerated take outside zh limits: %+v", take)
		}
	}
}

func TestLoadStateClearsOldTakesAndMergePreservesVersion(t *testing.T) {
	path := filepath.Join(t.TempDir(), "news.json")
	newTakes := []GuestTake{
		{GuestID: "steve-jobs", ThesisZh: testTakeZhA, ThesisEn: testTakeEnA},
		{GuestID: "charlie-munger", ThesisZh: testTakeZhB, ThesisEn: testTakeEnB},
	}
	oldItem := testTakeItem("old", "https://example.com/old")
	oldItem.Takes = newTakes
	oldItem.TakesVersion = takesSchemaVersion - 1
	newItem := testTakeItem("new", "https://example.com/new")
	newItem.Takes = newTakes
	newItem.TakesVersion = takesSchemaVersion
	if err := saveState(path, state{
		Items:                 []NewsItem{oldItem, newItem},
		TakesDay:              "2026-12-18",
		TakesDayCount:         2,
		TakesPromptTokens:     10,
		TakesCompletionTokens: 5,
	}); err != nil {
		t.Fatal(err)
	}
	loaded, err := loadState(path)
	if err != nil {
		t.Fatal(err)
	}
	if len(loaded.Items) != 2 {
		t.Fatalf("unexpected loaded items: %+v", loaded.Items)
	}
	if loaded.Items[0].Takes != nil || loaded.Items[0].TakesVersion != 0 {
		t.Fatalf("old takes should be cleared on load: %+v", loaded.Items[0])
	}
	if loaded.Items[1].TakesVersion != takesSchemaVersion || len(loaded.Items[1].Takes) != 2 {
		t.Fatalf("current takes should be kept: %+v", loaded.Items[1])
	}
	if loaded.TakesDayCount != 2 || loaded.TakesPromptTokens != 10 || loaded.TakesCompletionTokens != 5 {
		t.Fatalf("usage state should survive load: %+v", loaded)
	}

	existing := testTakeItem("merge", "https://example.com/merge")
	existing.PublishedAt = fixedNow.Add(-time.Hour)
	existing.Takes = newTakes
	existing.TakesVersion = takesSchemaVersion
	incoming := testTakeItem("merge", "https://example.com/merge")
	incoming.PublishedAt = fixedNow
	incoming.Summary = "updated summary"
	merged := mergeItems([]NewsItem{existing}, []NewsItem{incoming}, fixedNow, 30*24*time.Hour, 10)
	if len(merged) != 1 || merged[0].TakesVersion != takesSchemaVersion || len(merged[0].Takes) != 2 || merged[0].Summary != "updated summary" {
		t.Fatalf("merge dropped current takes or version: %+v", merged)
	}

	previousNewer := testTakeItem("merge2", "https://example.com/merge2")
	previousNewer.PublishedAt = fixedNow
	previousNewer.Takes = newTakes
	previousNewer.TakesVersion = takesSchemaVersion
	older := testTakeItem("merge2", "https://example.com/merge2")
	older.PublishedAt = fixedNow.Add(-2 * time.Hour)
	merged = mergeItems([]NewsItem{previousNewer}, []NewsItem{older}, fixedNow, 30*24*time.Hour, 10)
	if len(merged) != 1 || merged[0].TakesVersion != takesSchemaVersion || len(merged[0].Takes) != 2 {
		t.Fatalf("older incoming item dropped current takes or version: %+v", merged)
	}
}

func TestLoadStateClearsOutOfRangeCachedTakes(t *testing.T) {
	path := filepath.Join(t.TempDir(), "news.json")
	item := testTakeItem("short", "https://example.com/short")
	item.TakesVersion = takesSchemaVersion
	item.Takes = []GuestTake{
		{GuestID: "steve-jobs", ThesisZh: testTakeZhA, ThesisEn: testTakeEnA},
		{GuestID: "charlie-munger", ThesisZh: strings.Repeat("短", minTakeThesisZhRunes-2) + "。", ThesisEn: testTakeEnB},
	}
	if err := saveState(path, state{Items: []NewsItem{item}}); err != nil {
		t.Fatal(err)
	}
	loaded, err := loadState(path)
	if err != nil {
		t.Fatal(err)
	}
	if len(loaded.Items) != 1 || loaded.Items[0].Takes != nil || loaded.Items[0].TakesVersion != 0 {
		t.Fatalf("out-of-range cached takes should be cleared on load: %+v", loaded.Items)
	}
}

func TestRefreshDoesNotGenerateTakes(t *testing.T) {
	feeds := testServer(t)
	defer feeds.Close()
	var takesCalls int32
	translator := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var req mockTranslateRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if len(req.Messages) != 2 {
			http.Error(w, "bad messages", http.StatusBadRequest)
			return
		}
		if strings.Contains(req.Messages[0].Content, "guest takes") {
			atomic.AddInt32(&takesCalls, 1)
			http.Error(w, "takes disabled", http.StatusInternalServerError)
			return
		}
		prefix := "中:"
		if strings.Contains(req.Messages[0].Content, " into English") {
			prefix = "EN:"
		}
		var payload struct {
			Items []struct {
				ID      string `json:"id"`
				Title   string `json:"title"`
				Summary string `json:"summary"`
			} `json:"items"`
		}
		if err := json.Unmarshal([]byte(req.Messages[1].Content), &payload); err != nil {
			http.Error(w, "bad payload", http.StatusBadRequest)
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
			out.Translations = append(out.Translations, translated{ID: item.ID, Title: prefix + item.Title, Summary: summary})
		}
		content, err := json.Marshal(out)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}]}`, string(content))
	}))
	defer translator.Close()

	cfg := testConfig(t, feeds.URL, "")
	cfg.DeepSeekAPIKey = "test-key"
	cfg.DeepSeekBaseURL = translator.URL
	cfg.DeepSeekModel = "deepseek-v4-flash"
	cfg.TranslateTimeout = 2 * time.Second
	cfg.TakesTimeout = 2 * time.Second
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) == 0 {
		t.Fatal("expected refreshed items")
	}
	if countItemsWithTakes(snap.Items) != 0 {
		t.Fatalf("refresh must not pre-generate takes: %+v", snap.Items)
	}
	if got := atomic.LoadInt32(&takesCalls); got != 0 {
		t.Fatalf("refresh must not call takes writer, got %d", got)
	}
	translated := false
	for _, item := range snap.Items {
		if item.TitleZh != "" || item.TitleEn != "" {
			translated = true
			break
		}
	}
	if !translated {
		t.Fatal("expected translation to keep working during refresh")
	}
}

func TestTakesConfigEnv(t *testing.T) {
	t.Setenv("NEWS_TAKES_DAILY_LIMIT", "12")
	if cfg := loadConfig(); cfg.TakesDailyLimit != 12 {
		t.Fatalf("expected daily limit 12, got %d", cfg.TakesDailyLimit)
	}
	for _, raw := range []string{"0", "201", "abc"} {
		t.Setenv("NEWS_TAKES_DAILY_LIMIT", raw)
		if cfg := loadConfig(); cfg.TakesDailyLimit != defaultTakesDailyLimit {
			t.Fatalf("invalid limit %q should fall back to default, got %d", raw, cfg.TakesDailyLimit)
		}
	}
	t.Setenv("NEWS_TAKES_DAILY_LIMIT", "")
	t.Setenv("NEWS_TAKES_TIMEOUT_SECONDS", "")
	if cfg := loadConfig(); cfg.TakesTimeout != defaultTakesTimeout || defaultTakesTimeout != 60*time.Second {
		t.Fatalf("expected default takes timeout 60s, got %s", cfg.TakesTimeout)
	}
	t.Setenv("NEWS_TAKES_TIMEOUT_SECONDS", "55")
	if cfg := loadConfig(); cfg.TakesTimeout != 55*time.Second {
		t.Fatalf("expected takes timeout 55s, got %s", cfg.TakesTimeout)
	}
	svc := &service{cfg: Config{FetchTimeout: defaultFetchTimeout, TakesTimeout: defaultTakesTimeout}}
	if got := svc.takesRequestTimeout(); got != 85*time.Second {
		t.Fatalf("expected takes request timeout 85s, got %s", got)
	}
}
