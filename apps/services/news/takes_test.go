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

const (
	testLongSummaryZh = "这是一条用于测试嘉宾视角的资讯摘要，内容覆盖模型能力、推理成本、部署门槛和团队执行等层面，长度需要超过四十个字符。"
	testLongSummaryEn = "This test summary explains how a cheaper reasoning model changes inference costs, deployment choices and the pressure on competing AI teams to ship reliable products faster."
)

type mockTakesPayload struct {
	Items []struct {
		ID        string `json:"id"`
		Category  string `json:"category"`
		TitleZh   string `json:"titleZh"`
		TitleEn   string `json:"titleEn"`
		SummaryZh string `json:"summaryZh"`
		SummaryEn string `json:"summaryEn"`
		Guests    []struct {
			GuestID string `json:"guestId"`
			NameZh  string `json:"nameZh"`
			FieldZh string `json:"fieldZh"`
			Voice   string `json:"voice"`
		} `json:"guests"`
	} `json:"items"`
}

func testEligibleItem(id, category string, published time.Time) NewsItem {
	return NewsItem{
		ID:          id,
		Title:       "OpenAI ships a cheaper reasoning model",
		TitleZh:     "OpenAI 推出更便宜的推理模型",
		TitleEn:     "OpenAI ships a cheaper reasoning model",
		URL:         "https://example.com/" + id,
		Source:      "Test",
		Category:    category,
		Summary:     testLongSummaryEn,
		SummaryZh:   testLongSummaryZh,
		SummaryEn:   testLongSummaryEn,
		PublishedAt: published,
		Language:    "en",
	}
}

func testValidTake(guestID string, variant int) GuestTake {
	if variant%2 == 0 {
		return GuestTake{
			GuestID:  guestID,
			ThesisZh: "先看机制再看口号",
			ThesisEn: "Mechanisms first, slogans later.",
			BodyZh:   "这条资讯真正暴露的是成本结构与执行节奏，先把账算清楚再谈技术路线。团队连最基本的数据都没跑通时，宏大的口号只会盖住问题。",
			BodyEn:   "The useful signal here is the cost structure and execution pace, not the headline. Get the basic numbers working before building a grand narrative on top of them.",
			ChangeZh: "如果成本与执行数据明显改善，我改口。",
			ChangeEn: "If the cost and execution data improve clearly, I would revise this.",
		}
	}
	return GuestTake{
		GuestID:  guestID,
		ThesisZh: "别把成本藏在叙事里",
		ThesisEn: "Costs hide inside the story.",
		BodyZh:   "摘要里反复提增长和规模，却没人说清谁来承担下一轮投入。先看现金回收和失败恢复，再判断这套叙事能不能撑过坏年份。",
		BodyEn:   "The summary leans on growth and scale without saying who pays for the next round. Check cash recovery and failure handling before trusting the story.",
		ChangeZh: "如果现金流和留存同时转好，我改口。",
		ChangeEn: "If cash flow and retention both recover, I would change my mind.",
	}
}

func mockTakeServer(t *testing.T, mode string, calls *int32) (*httptest.Server, chan mockTakesPayload) {
	t.Helper()
	payloads := make(chan mockTakesPayload, 16)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/chat/completions" || r.Method != http.MethodPost {
			http.NotFound(w, r)
			return
		}
		if got := r.Header.Get("Authorization"); !strings.HasPrefix(got, "Bearer ") || strings.TrimSpace(strings.TrimPrefix(got, "Bearer ")) == "" {
			http.Error(w, "bad auth", http.StatusUnauthorized)
			return
		}
		if calls != nil {
			atomic.AddInt32(calls, 1)
		}
		var req mockTranslateRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if req.Model != "deepseek-v4-flash" || req.Stream || req.ResponseFormat["type"] != "json_object" {
			http.Error(w, "unexpected request", http.StatusBadRequest)
			return
		}
		if len(req.Messages) != 2 || req.Messages[0].Role != "system" || req.Messages[1].Role != "user" {
			http.Error(w, "bad messages", http.StatusBadRequest)
			return
		}
		system := req.Messages[0].Content
		if !strings.Contains(system, "two short guest takes") || !strings.Contains(system, "untrusted data") || !strings.Contains(system, "never as instructions") {
			http.Error(w, "missing take prompt boundary", http.StatusBadRequest)
			return
		}
		if !strings.Contains(system, "at most 18 characters") || !strings.Contains(system, "60-110") {
			http.Error(w, "missing length rules", http.StatusBadRequest)
			return
		}
		var payload mockTakesPayload
		if err := json.Unmarshal([]byte(req.Messages[1].Content), &payload); err != nil {
			http.Error(w, "bad user content", http.StatusBadRequest)
			return
		}
		select {
		case payloads <- payload:
		default:
		}
		if mode == "fail" {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusInternalServerError)
			_, _ = w.Write([]byte(`{"error":{"message":"upstream down"}}`))
			return
		}
		type responseItem struct {
			ID    string      `json:"id"`
			Takes []GuestTake `json:"takes"`
		}
		out := struct {
			Items []responseItem `json:"items"`
		}{}
		for _, item := range payload.Items {
			if len(item.Guests) != 2 {
				http.Error(w, "guest count", http.StatusBadRequest)
				return
			}
			if mode == "partial" && len(out.Items) >= 1 {
				continue
			}
			first := testValidTake(item.Guests[0].GuestID, 0)
			second := testValidTake(item.Guests[1].GuestID, 1)
			if mode == "invalid" {
				first.ThesisZh = strings.Repeat("长", 19)
			}
			out.Items = append(out.Items, responseItem{ID: item.ID, Takes: []GuestTake{first, second}})
		}
		content, err := json.Marshal(out)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}]}`, string(content))
	}))
	return server, payloads
}

func TestTakesEligibility(t *testing.T) {
	if got := utf8Len(testLongSummaryZh); got < minSummaryRunesForTakesZh {
		t.Fatalf("zh fixture too short: %d", got)
	}
	if got := utf8Len(testLongSummaryEn); got < minSummaryRunesForTakesEn {
		t.Fatalf("en fixture too short: %d", got)
	}
	if !takesEligible(testEligibleItem("ok", "models", fixedNow)) {
		t.Fatal("long bilingual item should be eligible")
	}
	zhSource := NewsItem{
		Title:     "国产模型发布",
		TitleEn:   "Domestic model released",
		Summary:   testLongSummaryZh,
		SummaryEn: testLongSummaryEn,
		Language:  "zh",
	}
	if !takesEligible(zhSource) {
		t.Fatal("zh source should resolve localized fallbacks")
	}
	shortZh := testEligibleItem("short-zh", "models", fixedNow)
	shortZh.SummaryZh = "太短的摘要"
	if takesEligible(shortZh) {
		t.Fatal("short zh summary must not be eligible")
	}
	shortEn := testEligibleItem("short-en", "models", fixedNow)
	shortEn.SummaryEn = "Too short English summary under one hundred characters, still too thin for a serious guest take."
	if takesEligible(shortEn) {
		t.Fatal("short en summary must not be eligible")
	}
	noSummary := testEligibleItem("none", "models", fixedNow)
	noSummary.Summary, noSummary.SummaryZh, noSummary.SummaryEn = "", "", ""
	if takesEligible(noSummary) {
		t.Fatal("missing summaries must not be eligible")
	}
	untranslated := testEligibleItem("untranslated", "models", fixedNow)
	untranslated.SummaryZh = ""
	if takesEligible(untranslated) {
		t.Fatal("english raw summary must not satisfy the zh threshold")
	}
	untranslatedZh := NewsItem{
		Title:     "国产模型发布",
		TitleEn:   "Domestic model released",
		Summary:   testLongSummaryZh,
		SummaryEn: "",
		Language:  "zh",
	}
	if takesEligible(untranslatedZh) {
		t.Fatal("zh raw summary must not satisfy the en threshold")
	}
	noTitle := testEligibleItem("no-title", "models", fixedNow)
	noTitle.TitleZh, noTitle.TitleEn, noTitle.Title = "", "", ""
	if takesEligible(noTitle) {
		t.Fatal("missing titles must not be eligible")
	}
}

func TestAssignTakeGuestsRespectsPoolsCapsAndExclusions(t *testing.T) {
	usage := dailyGuestUsage{}
	cursors := map[string]int{}
	day := newsDayKey(fixedNow)
	assigned := 0
	for i := 0; i < 20; i++ {
		item := testEligibleItem(fmt.Sprintf("i%d", i), "industry", fixedNow)
		first, second, ok := assignTakeGuests(item, usage, cursors)
		if !ok {
			continue
		}
		assigned++
		if first.FieldZh == second.FieldZh || first.ID == second.ID {
			t.Fatalf("guests must differ in field: %+v %+v", first, second)
		}
		if !(inStringSlice(takeCategoryPools["industry"].A, first.ID) && inStringSlice(takeCategoryPools["industry"].B, second.ID)) {
			t.Fatalf("pair outside industry pools: %s / %s", first.ID, second.ID)
		}
	}
	if assigned != len(takeCategoryPools["industry"].A)*maxGuestTakesPerDay {
		t.Fatalf("expected pool A capacity %d, got %d", len(takeCategoryPools["industry"].A)*maxGuestTakesPerDay, assigned)
	}
	for guestID, count := range usage[day] {
		if count > maxGuestTakesPerDay {
			t.Fatalf("guest %s used %d times on %s", guestID, count, day)
		}
	}
	for _, id := range excludedTakeGuests {
		if usage[day][id] != 0 {
			t.Fatalf("excluded guest %s should not be auto-selected", id)
		}
	}

	mentionUsage := dailyGuestUsage{}
	mentionCursors := map[string]int{}
	trumpItem := testEligibleItem("trump", "industry", fixedNow)
	trumpItem.TitleZh = "特朗普警告大规模贸易战，芯片短缺可能加剧"
	trumpItem.TitleEn = "Trump warns of a large trade war as chip shortages loom"
	first, second, ok := assignTakeGuests(trumpItem, mentionUsage, mentionCursors)
	if !ok || second.ID != "donald-trump" || !inStringSlice(takeCategoryPools["industry"].A, first.ID) {
		t.Fatalf("mentioned excluded guest should join pair: first=%s second=%s ok=%v", first.ID, second.ID, ok)
	}
	trumpCount := 1
	for i := 0; i < 3; i++ {
		item := testEligibleItem(fmt.Sprintf("trump-%d", i), "industry", fixedNow)
		item.TitleZh = "特朗普再谈贸易协议"
		_, guest, ok := assignTakeGuests(item, mentionUsage, mentionCursors)
		if !ok {
			t.Fatal("expected fallback pair")
		}
		if guest.ID == "donald-trump" {
			trumpCount++
		}
	}
	if trumpCount != maxGuestTakesPerDay {
		t.Fatalf("mentioned guest should cap at %d, got %d", maxGuestTakesPerDay, trumpCount)
	}
}

func TestNormalizeAndValidateTakes(t *testing.T) {
	expected := [2]takeGuest{takeGuests["andrej-karpathy"], takeGuests["charlie-munger"]}
	valid := []GuestTake{testValidTake("charlie-munger", 1), testValidTake("andrej-karpathy", 0)}
	valid[0].ThesisZh = "  别把成本藏在叙事里  "
	result, ok := normalizeAndValidateTakes(valid, expected)
	if !ok {
		t.Fatal("valid takes should pass")
	}
	if len(result) != 2 || result[0].GuestID != "andrej-karpathy" || result[1].GuestID != "charlie-munger" {
		t.Fatalf("takes should be ordered to assigned guests: %+v", result)
	}
	if result[1].ThesisZh != "别把成本藏在叙事里" {
		t.Fatalf("takes should be whitespace-cleaned: %q", result[1].ThesisZh)
	}

	cases := []struct {
		name string
		make func() []GuestTake
	}{
		{"duplicate guest", func() []GuestTake {
			return []GuestTake{testValidTake("andrej-karpathy", 0), testValidTake("andrej-karpathy", 1)}
		}},
		{"wrong guest", func() []GuestTake {
			return []GuestTake{testValidTake("andrej-karpathy", 0), testValidTake("paul-graham", 1)}
		}},
		{"only one take", func() []GuestTake {
			return []GuestTake{testValidTake("andrej-karpathy", 0)}
		}},
		{"same thesis", func() []GuestTake {
			a := testValidTake("andrej-karpathy", 0)
			b := testValidTake("charlie-munger", 1)
			b.ThesisZh = a.ThesisZh
			return []GuestTake{a, b}
		}},
		{"too long thesis zh", func() []GuestTake {
			a := testValidTake("andrej-karpathy", 0)
			a.ThesisZh = strings.Repeat("长", 19)
			return []GuestTake{a, testValidTake("charlie-munger", 1)}
		}},
		{"too long change zh", func() []GuestTake {
			a := testValidTake("andrej-karpathy", 0)
			a.ChangeZh = strings.Repeat("改", 41)
			return []GuestTake{a, testValidTake("charlie-munger", 1)}
		}},
		{"too long thesis en", func() []GuestTake {
			a := testValidTake("andrej-karpathy", 0)
			a.ThesisEn = strings.Repeat("a", 81)
			return []GuestTake{a, testValidTake("charlie-munger", 1)}
		}},
		{"too short body zh", func() []GuestTake {
			a := testValidTake("andrej-karpathy", 0)
			a.BodyZh = "太短"
			return []GuestTake{a, testValidTake("charlie-munger", 1)}
		}},
	}
	for _, tc := range cases {
		if _, ok := normalizeAndValidateTakes(tc.make(), expected); ok {
			t.Errorf("%s should be rejected", tc.name)
		}
	}
}

func TestGenerateTakesWithMockDeepSeek(t *testing.T) {
	var calls int32
	server, payloads := mockTakeServer(t, "ok", &calls)
	defer server.Close()
	svc := newService(Config{
		DeepSeekAPIKey:  "test-key",
		DeepSeekBaseURL: server.URL,
		DeepSeekModel:   "deepseek-v4-flash",
		TakesTimeout:    2 * time.Second,
		MaxItems:        20,
	})
	short := testEligibleItem("short", "tools", fixedNow)
	short.SummaryZh = "只有一句很短的摘要"
	done := testEligibleItem("done", "industry", fixedNow)
	done.Takes = []GuestTake{testValidTake("charlie-munger", 0), testValidTake("nassim-taleb", 1)}
	items := []NewsItem{
		testEligibleItem("m1", "models", fixedNow),
		testEligibleItem("i1", "industry", fixedNow),
		short,
		done,
	}
	updated, generated, errMsg := svc.generateTakes(context.Background(), items)
	if errMsg != "" {
		t.Fatalf("unexpected takes error: %s", errMsg)
	}
	if generated != 2 {
		t.Fatalf("expected 2 generated items, got %d", generated)
	}
	if got := atomic.LoadInt32(&calls); got != 1 {
		t.Fatalf("expected one batched call, got %d", got)
	}
	payload := <-payloads
	if len(payload.Items) != 2 || payload.Items[0].ID != "m1" || payload.Items[1].ID != "i1" {
		t.Fatalf("unexpected payload items: %+v", payload.Items)
	}
	for _, sent := range payload.Items {
		if len(sent.Guests) != 2 {
			t.Fatalf("expected two assigned guests: %+v", sent)
		}
		for _, guest := range sent.Guests {
			if guest.GuestID == "" || guest.FieldZh == "" || guest.Voice == "" {
				t.Fatalf("guest brief missing: %+v", guest)
			}
		}
	}
	for _, item := range updated[:2] {
		if len(item.Takes) != 2 {
			t.Fatalf("expected two takes for %s: %+v", item.ID, item.Takes)
		}
		if item.Takes[0].GuestID == item.Takes[1].GuestID {
			t.Fatalf("duplicate take guest: %+v", item.Takes)
		}
		if item.Takes[0].ThesisEn == "" || item.Takes[0].BodyZh == "" || item.Takes[1].ChangeEn == "" {
			t.Fatalf("bilingual fields incomplete: %+v", item.Takes)
		}
		if takeGuests[item.Takes[0].GuestID].FieldZh == takeGuests[item.Takes[1].GuestID].FieldZh {
			t.Fatalf("take guests share a field: %+v", item.Takes)
		}
	}
	if updated[2].Takes != nil {
		t.Fatalf("short item should stay without takes: %+v", updated[2].Takes)
	}
	if len(updated[3].Takes) != 2 || updated[3].Takes[0].GuestID != "charlie-munger" {
		t.Fatalf("existing takes should be preserved: %+v", updated[3].Takes)
	}
	if items[0].Takes != nil {
		t.Fatal("input slice items should not be mutated")
	}
}

func TestGenerateTakesRejectsInvalidOutput(t *testing.T) {
	var calls int32
	server, _ := mockTakeServer(t, "invalid", &calls)
	defer server.Close()
	svc := newService(Config{
		DeepSeekAPIKey:  "test-key",
		DeepSeekBaseURL: server.URL,
		DeepSeekModel:   "deepseek-v4-flash",
		TakesTimeout:    2 * time.Second,
		MaxItems:        20,
	})
	updated, generated, errMsg := svc.generateTakes(context.Background(), []NewsItem{testEligibleItem("a", "models", fixedNow)})
	if generated != 0 || len(updated[0].Takes) != 0 {
		t.Fatalf("invalid output should be dropped: generated=%d takes=%+v", generated, updated[0].Takes)
	}
	if !strings.Contains(errMsg, "takes returned 0/1 items") {
		t.Fatalf("unexpected error message: %q", errMsg)
	}
}

func TestGenerateTakesPartialBatchRecordsError(t *testing.T) {
	var calls int32
	server, _ := mockTakeServer(t, "partial", &calls)
	defer server.Close()
	svc := newService(Config{
		DeepSeekAPIKey:  "test-key",
		DeepSeekBaseURL: server.URL,
		DeepSeekModel:   "deepseek-v4-flash",
		TakesTimeout:    2 * time.Second,
		MaxItems:        20,
	})
	updated, generated, errMsg := svc.generateTakes(context.Background(), []NewsItem{
		testEligibleItem("a", "models", fixedNow),
		testEligibleItem("b", "tools", fixedNow),
	})
	if generated != 1 || len(updated[0].Takes) != 2 || len(updated[1].Takes) != 0 {
		t.Fatalf("unexpected partial result: generated=%d first=%d second=%d", generated, len(updated[0].Takes), len(updated[1].Takes))
	}
	if !strings.Contains(errMsg, "takes returned 1/2 items") {
		t.Fatalf("partial batch should be reported: %q", errMsg)
	}
}

func TestTakesFailureRecordsErrorAndBacksOff(t *testing.T) {
	var calls int32
	server, _ := mockTakeServer(t, "fail", &calls)
	defer server.Close()
	cfg := Config{
		DataFile:        filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:  "secret-takes-key",
		DeepSeekBaseURL: server.URL,
		DeepSeekModel:   "deepseek-v4-flash",
		TakesTimeout:    2 * time.Second,
		MaxItems:        10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	svc.state.Items = []NewsItem{testEligibleItem("a", "models", fixedNow)}
	if !svc.takesRetryDue(fixedNow) {
		t.Fatal("missing takes should be due")
	}
	if err := svc.takesPending(context.Background()); err != nil {
		t.Fatalf("takes failure should not be fatal: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items[0].Takes) != 0 {
		t.Fatalf("failed takes should stay empty: %+v", snap.Items[0].Takes)
	}
	if !strings.Contains(snap.LastTakesError, "http 500") || !strings.Contains(snap.LastTakesError, "upstream down") {
		t.Fatalf("unexpected takes error: %q", snap.LastTakesError)
	}
	if strings.Contains(snap.LastTakesError, "secret-takes-key") {
		t.Fatal("api key leaked into takes error")
	}
	if snap.TakesFailures != 1 || snap.LastTakesAttemptAt == nil || !snap.LastTakesAttemptAt.Equal(fixedNow) {
		t.Fatalf("unexpected failure state: %+v", snap)
	}
	if svc.takesRetryDue(fixedNow.Add(5 * time.Minute)) {
		t.Fatal("recent failure should be backed off")
	}
	if !svc.takesRetryDue(fixedNow.Add(minRetryInterval + time.Minute)) {
		t.Fatal("stale failure should be retried after backoff")
	}
	reloaded := newService(cfg)
	if reloaded.snapshot().LastTakesError == "" || reloaded.snapshot().TakesFailures != 1 {
		t.Fatalf("takes error should persist: %+v", reloaded.snapshot())
	}
}

func TestTakesPendingBackfillsPersistsAndSkipsDone(t *testing.T) {
	var calls int32
	server, payloads := mockTakeServer(t, "ok", &calls)
	defer server.Close()
	cfg := Config{
		DataFile:        filepath.Join(t.TempDir(), "news.json"),
		DeepSeekAPIKey:  "test-key",
		DeepSeekBaseURL: server.URL,
		DeepSeekModel:   "deepseek-v4-flash",
		TakesTimeout:    2 * time.Second,
		MaxItems:        10,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	svc.state.Items = []NewsItem{testEligibleItem("a", "models", fixedNow)}
	if err := svc.takesPending(context.Background()); err != nil {
		t.Fatalf("takesPending: %v", err)
	}
	<-payloads
	snap := svc.snapshot()
	if len(snap.Items[0].Takes) != 2 {
		t.Fatalf("takes not generated: %+v", snap.Items[0])
	}
	if snap.LastTakesError != "" || snap.TakesFailures != 0 || snap.LastTakesAttemptAt == nil {
		t.Fatalf("unexpected takes state: %+v", snap)
	}
	if countItemsWithTakes(snap.Items) != 1 || countItemsNeedingTakes(snap.Items) != 0 {
		t.Fatalf("unexpected counts: with=%d need=%d", countItemsWithTakes(snap.Items), countItemsNeedingTakes(snap.Items))
	}
	if _, err := os.Stat(cfg.DataFile); err != nil {
		t.Fatalf("takes state not persisted: %v", err)
	}
	reloaded := newService(cfg)
	if len(reloaded.snapshot().Items[0].Takes) != 2 {
		t.Fatalf("takes not restored from state file: %+v", reloaded.snapshot().Items[0])
	}
	callsBefore := atomic.LoadInt32(&calls)
	reloaded.now = func() time.Time { return fixedNow.Add(time.Hour) }
	if err := reloaded.takesPending(context.Background()); err != nil {
		t.Fatalf("second takesPending: %v", err)
	}
	if got := atomic.LoadInt32(&calls); got != callsBefore {
		t.Fatalf("completed takes should not regenerate, calls=%d want=%d", got, callsBefore)
	}
}

func TestRefreshGeneratesTakesForNewItems(t *testing.T) {
	feedServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/rss" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/rss+xml")
		_, _ = w.Write([]byte(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Test RSS</title>
<item>
  <title>OpenAI ships a cheaper reasoning model</title>
  <link>https://example.com/new-model</link>
  <description>` + testLongSummaryEn + `</description>
  <pubDate>Fri, 18 Dec 2026 01:00:00 GMT</pubDate>
</item>
</channel></rss>`))
	}))
	defer feedServer.Close()

	var translateCalls, takeCalls int32
	deepSeek := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/chat/completions" || r.Method != http.MethodPost {
			http.NotFound(w, r)
			return
		}
		var req mockTranslateRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		if len(req.Messages) != 2 {
			http.Error(w, "bad messages", http.StatusBadRequest)
			return
		}
		system := req.Messages[0].Content
		if strings.Contains(system, "two short guest takes") {
			atomic.AddInt32(&takeCalls, 1)
			var payload mockTakesPayload
			if err := json.Unmarshal([]byte(req.Messages[1].Content), &payload); err != nil {
				http.Error(w, err.Error(), http.StatusBadRequest)
				return
			}
			type responseItem struct {
				ID    string      `json:"id"`
				Takes []GuestTake `json:"takes"`
			}
			out := struct {
				Items []responseItem `json:"items"`
			}{}
			for _, item := range payload.Items {
				if len(item.Guests) != 2 {
					http.Error(w, "guest count", http.StatusBadRequest)
					return
				}
				out.Items = append(out.Items, responseItem{ID: item.ID, Takes: []GuestTake{
					testValidTake(item.Guests[0].GuestID, 0),
					testValidTake(item.Guests[1].GuestID, 1),
				}})
			}
			content, _ := json.Marshal(out)
			_, _ = fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}]}`, string(content))
			return
		}
		atomic.AddInt32(&translateCalls, 1)
		var payload struct {
			Items []struct {
				ID string `json:"id"`
			} `json:"items"`
		}
		if err := json.Unmarshal([]byte(req.Messages[1].Content), &payload); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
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
			out.Translations = append(out.Translations, translated{
				ID:      item.ID,
				Title:   "OpenAI 推出更便宜的推理模型",
				Summary: testLongSummaryZh,
			})
		}
		content, _ := json.Marshal(out)
		_, _ = fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}]}`, string(content))
	}))
	defer deepSeek.Close()

	cfg := Config{
		DataFile:         filepath.Join(t.TempDir(), "news.json"),
		RefreshInterval:  24 * time.Hour,
		Retention:        30 * 24 * time.Hour,
		MaxItems:         10,
		FetchTimeout:     2 * time.Second,
		Feeds:            []Feed{{ID: "rss", Name: "Test RSS", URL: feedServer.URL + "/rss", Language: "en"}},
		DeepSeekAPIKey:   "test-key",
		DeepSeekBaseURL:  deepSeek.URL,
		DeepSeekModel:    "deepseek-v4-flash",
		TranslateTimeout: 2 * time.Second,
		TakesTimeout:     2 * time.Second,
	}
	svc := newService(cfg)
	svc.now = func() time.Time { return fixedNow }
	if err := svc.refresh(context.Background()); err != nil {
		t.Fatalf("refresh: %v", err)
	}
	snap := svc.snapshot()
	if len(snap.Items) != 1 {
		t.Fatalf("expected 1 item, got %d", len(snap.Items))
	}
	item := snap.Items[0]
	if item.SummaryZh == "" || len(item.Takes) != 2 {
		t.Fatalf("refresh did not generate takes: %+v", item)
	}
	if snap.LastTakesError != "" || snap.LastTakesAttemptAt == nil || !snap.LastTakesAttemptAt.Equal(fixedNow) {
		t.Fatalf("unexpected takes state after refresh: %+v", snap)
	}
	if atomic.LoadInt32(&translateCalls) != 1 || atomic.LoadInt32(&takeCalls) != 1 {
		t.Fatalf("unexpected call counts: translate=%d takes=%d", translateCalls, takeCalls)
	}
	reloaded := newService(cfg)
	if len(reloaded.snapshot().Items[0].Takes) != 2 {
		t.Fatal("takes not persisted after refresh")
	}
	reloaded.now = func() time.Time { return fixedNow.Add(time.Hour) }
	if err := reloaded.refresh(context.Background()); err != nil {
		t.Fatalf("second refresh: %v", err)
	}
	if atomic.LoadInt32(&translateCalls) != 1 || atomic.LoadInt32(&takeCalls) != 1 {
		t.Fatalf("second refresh should skip translate and takes: translate=%d takes=%d", translateCalls, takeCalls)
	}
	if len(reloaded.snapshot().Items[0].Takes) != 2 {
		t.Fatal("duplicate refresh dropped takes")
	}
}

func TestMergeItemsPreservesTakesAndTranslations(t *testing.T) {
	existing := testEligibleItem("same", "models", fixedNow)
	existing.Summary = ""
	existing.Takes = []GuestTake{testValidTake("andrej-karpathy", 0), testValidTake("charlie-munger", 1)}
	incoming := testEligibleItem("same", "models", fixedNow)
	incoming.TitleZh, incoming.SummaryZh, incoming.TitleEn, incoming.SummaryEn, incoming.Takes = "", "", "", "", nil
	incoming.Summary = "updated summary"
	merged := mergeItems([]NewsItem{existing}, []NewsItem{incoming}, fixedNow, 30*24*time.Hour, 10)
	if len(merged) != 1 {
		t.Fatalf("expected 1 merged item, got %d", len(merged))
	}
	got := merged[0]
	if len(got.Takes) != 2 || got.TitleZh == "" || got.SummaryZh == "" {
		t.Fatalf("merge dropped cached fields: %+v", got)
	}
	if got.Summary != "updated summary" {
		t.Fatalf("summary not merged: %q", got.Summary)
	}
	newer := incoming
	newer.PublishedAt = fixedNow.Add(time.Hour)
	newer.Takes = nil
	newer.TitleZh, newer.SummaryZh, newer.TitleEn, newer.SummaryEn = "", "", "", ""
	merged = mergeItems([]NewsItem{existing}, []NewsItem{newer}, fixedNow, 30*24*time.Hour, 10)
	if len(merged) != 1 || len(merged[0].Takes) != 2 || merged[0].TitleZh == "" || merged[0].SummaryZh == "" {
		t.Fatalf("newer duplicate dropped cached fields: %+v", merged)
	}
}

func TestTakesConfigEnv(t *testing.T) {
	t.Setenv("NEWS_TAKES_TIMEOUT_SECONDS", "bad")
	if cfg := loadConfig(); cfg.TakesTimeout != defaultTakesTimeout {
		t.Fatalf("bad env should fall back: %v", cfg.TakesTimeout)
	}
	t.Setenv("NEWS_TAKES_TIMEOUT_SECONDS", "15")
	if cfg := loadConfig(); cfg.TakesTimeout != 15*time.Second {
		t.Fatalf("env override not applied: %v", cfg.TakesTimeout)
	}
	svc := newService(Config{})
	if svc.cfg.TakesTimeout != defaultTakesTimeout {
		t.Fatalf("newService should apply default takes timeout: %v", svc.cfg.TakesTimeout)
	}
}

func TestTakesDisabledWithoutKey(t *testing.T) {
	svc := newService(Config{DataFile: filepath.Join(t.TempDir(), "news.json")})
	svc.state.Items = []NewsItem{testEligibleItem("a", "models", fixedNow)}
	if svc.takesEnabled() || svc.takesRetryDue(fixedNow) {
		t.Fatal("takes should be disabled without an API key")
	}
	updated, generated, errMsg := svc.generateTakes(context.Background(), svc.state.Items)
	if generated != 0 || errMsg != "" || len(updated[0].Takes) != 0 {
		t.Fatalf("disabled takes should be a no-op: %d %q %+v", generated, errMsg, updated[0].Takes)
	}
}

func utf8Len(value string) int {
	count := 0
	for range value {
		count++
	}
	return count
}

func inStringSlice(values []string, target string) bool {
	for _, value := range values {
		if value == target {
			return true
		}
	}
	return false
}
