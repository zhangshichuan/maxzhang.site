package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"sync"
	"testing"
)

func newTestMux() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/v1/chat/stream", handleStream)
	return mux
}

func postStream(t *testing.T, handler http.Handler, body string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/chat/stream", strings.NewReader(body))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, req)
	return recorder
}

func requestBody(messages ...chatMessage) string {
	body, _ := json.Marshal(chatRequest{Messages: messages})
	return string(body)
}

func parseEvents(t *testing.T, body string) []streamEvent {
	t.Helper()
	events := make([]streamEvent, 0)
	for _, line := range strings.Split(body, "\n") {
		line = strings.TrimSpace(line)
		if !strings.HasPrefix(line, "data:") {
			continue
		}
		payload := strings.TrimSpace(strings.TrimPrefix(line, "data:"))
		if payload == "" {
			continue
		}
		var event streamEvent
		if err := json.Unmarshal([]byte(payload), &event); err != nil {
			t.Fatalf("invalid event %q: %v", payload, err)
		}
		events = append(events, event)
	}
	return events
}

func systemPrompt(t *testing.T, payload map[string]any) string {
	t.Helper()
	messages := messagesOf(t, payload)
	if len(messages) == 0 {
		t.Fatal("no messages in payload")
	}
	if messages[0]["role"] != "system" {
		t.Fatalf("first message is not system: %v", messages[0])
	}
	return messages[0]["content"]
}

func messagesOf(t *testing.T, payload map[string]any) []map[string]string {
	t.Helper()
	raw, ok := payload["messages"].([]any)
	if !ok {
		t.Fatalf("messages = %v", payload["messages"])
	}
	out := make([]map[string]string, 0, len(raw))
	for _, item := range raw {
		message, ok := item.(map[string]any)
		if !ok {
			t.Fatalf("message = %v", item)
		}
		role, _ := message["role"].(string)
		content, _ := message["content"].(string)
		out = append(out, map[string]string{"role": role, "content": content})
	}
	return out
}

func completionJSON(content string) string {
	payload, _ := json.Marshal(map[string]any{
		"choices": []any{map[string]any{"message": map[string]string{"content": content}}},
	})
	return string(payload)
}

func sseStream(contents ...string) string {
	var builder strings.Builder
	for _, content := range contents {
		payload, _ := json.Marshal(map[string]any{
			"choices": []any{map[string]any{"delta": map[string]string{"content": content}}},
		})
		fmt.Fprintf(&builder, "data: %s\n\n", payload)
	}
	builder.WriteString("data: [DONE]\n")
	return builder.String()
}

type upstreamCall struct {
	stream  bool
	payload map[string]any
}

type fakeUpstream struct {
	mu           sync.Mutex
	calls        []upstreamCall
	guestCount   int
	routerReply  string
	routerStatus int
	guestReplies []string
	guestStatus  int
	guestRaw     string
}

func (f *fakeUpstream) start(t *testing.T) *httptest.Server {
	t.Helper()
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var payload map[string]any
		_ = json.NewDecoder(r.Body).Decode(&payload)
		stream, _ := payload["stream"].(bool)

		f.mu.Lock()
		f.calls = append(f.calls, upstreamCall{stream: stream, payload: payload})
		routerReply := f.routerReply
		routerStatus := f.routerStatus
		guestReplies := append([]string(nil), f.guestReplies...)
		guestStatus := f.guestStatus
		guestRaw := f.guestRaw
		guestIndex := f.guestCount
		if stream {
			f.guestCount++
		}
		f.mu.Unlock()

		if !stream {
			if routerStatus != 0 && routerStatus != http.StatusOK {
				http.Error(w, "router boom", routerStatus)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			_, _ = io.WriteString(w, completionJSON(routerReply))
			return
		}
		if guestStatus != 0 && guestStatus != http.StatusOK {
			http.Error(w, "guest boom", guestStatus)
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		if guestRaw != "" {
			_, _ = io.WriteString(w, guestRaw)
			return
		}
		reply := "好的。"
		if len(guestReplies) > 0 {
			if guestIndex >= len(guestReplies) {
				guestIndex = len(guestReplies) - 1
			}
			reply = guestReplies[guestIndex]
		}
		_, _ = io.WriteString(w, sseStream(reply))
	}))
	t.Cleanup(server.Close)
	return server
}

func (f *fakeUpstream) snapshot() []upstreamCall {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]upstreamCall(nil), f.calls...)
}

func TestStreamRequiresAPIKey(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "")
	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "hi"}))
	if recorder.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusServiceUnavailable)
	}
}

func TestStreamRejectsInvalidRequests(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	validUser := chatMessage{Role: "user", Content: "hi"}
	cases := []struct {
		name       string
		body       string
		wantStatus int
		wantCode   string
	}{
		{"empty body", ``, http.StatusBadRequest, errInvalidMessage},
		{"empty messages", requestBody(), http.StatusBadRequest, errInvalidMessage},
		{"invalid role", requestBody(chatMessage{Role: "system", Content: "hi"}), http.StatusBadRequest, errInvalidMessage},
		{"empty content", requestBody(chatMessage{Role: "user", Content: "  "}), http.StatusBadRequest, errInvalidMessage},
		{
			"assistant missing guest",
			requestBody(chatMessage{Role: "assistant", Content: "hi"}, validUser),
			http.StatusBadRequest,
			errInvalidMessage,
		},
		{
			"assistant unknown guest",
			requestBody(chatMessage{Role: "assistant", Content: "hi", Guest: "nobody"}, validUser),
			http.StatusBadRequest,
			errInvalidMessage,
		},
		{
			"user carries guest",
			requestBody(chatMessage{Role: "user", Content: "hi", Guest: "charlie-munger"}),
			http.StatusBadRequest,
			errInvalidMessage,
		},
		{
			"user too long",
			requestBody(chatMessage{Role: "user", Content: strings.Repeat("长", maxUserRunes+1)}),
			http.StatusRequestEntityTooLarge,
			errMessageTooLong,
		},
		{
			"assistant last",
			requestBody(chatMessage{Role: "user", Content: "hi"}, chatMessage{Role: "assistant", Content: "ok", Guest: "steve-jobs"}),
			http.StatusBadRequest,
			errInvalidMessage,
		},
		{
			"assistant too long",
			requestBody(
				chatMessage{Role: "assistant", Content: strings.Repeat("长", maxAssistantRunes+1), Guest: "steve-jobs"},
				validUser,
			),
			http.StatusRequestEntityTooLarge,
			errMessageTooLong,
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			recorder := postStream(t, newTestMux(), tc.body)
			if recorder.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d; body = %s", recorder.Code, tc.wantStatus, recorder.Body.String())
			}
			var payload map[string]string
			_ = json.Unmarshal(recorder.Body.Bytes(), &payload)
			if payload["error"] != tc.wantCode {
				t.Fatalf("error = %q, want %q", payload["error"], tc.wantCode)
			}
		})
	}
}

func TestStreamRoutesViaHostAndProxiesDeepSeek(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	fake := &fakeUpstream{
		routerReply:  `{"responders":["charlie-munger"]}`,
		guestReplies: []string{"你好，施主"},
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "看看运势"}))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d; body = %s", recorder.Code, http.StatusOK, recorder.Body.String())
	}
	if contentType := recorder.Header().Get("Content-Type"); !strings.HasPrefix(contentType, "text/event-stream") {
		t.Fatalf("content-type = %q", contentType)
	}

	events := parseEvents(t, recorder.Body.String())
	wantEvents := []streamEvent{
		{Type: "guest_start", Guest: "charlie-munger"},
		{Type: "delta", Guest: "charlie-munger", Text: "你好，施主"},
		{Type: "guest_end", Guest: "charlie-munger"},
		{Type: "done"},
	}
	if !reflect.DeepEqual(events, wantEvents) {
		t.Fatalf("events = %+v, want %+v", events, wantEvents)
	}

	calls := fake.snapshot()
	if len(calls) != 2 {
		t.Fatalf("upstream calls = %d, want 2 (host + guest)", len(calls))
	}
	router := calls[0]
	if router.stream {
		t.Fatal("host call should not stream")
	}
	if router.payload["model"] != defaultModel {
		t.Fatalf("model = %v, want %s", router.payload["model"], defaultModel)
	}
	if router.payload["max_tokens"] != float64(routerMaxTokens) {
		t.Fatalf("router max_tokens = %v, want %d", router.payload["max_tokens"], routerMaxTokens)
	}
	if router.payload["temperature"] != routerTemperature {
		t.Fatalf("router temperature = %v, want %v", router.payload["temperature"], routerTemperature)
	}
	thinking, ok := router.payload["thinking"].(map[string]any)
	if !ok || thinking["type"] != "disabled" {
		t.Fatalf("thinking = %v, want disabled", router.payload["thinking"])
	}
	routerSystem := systemPrompt(t, router.payload)
	for _, want := range []string{"圆桌的主持人", "steve-jobs", "产品与设计", "不参与讨论", "只输出一行 JSON"} {
		if !strings.Contains(routerSystem, want) {
			t.Fatalf("router system prompt missing %q: %s", want, routerSystem)
		}
	}
	routerMessages := messagesOf(t, router.payload)
	if len(routerMessages) != 2 || !strings.Contains(routerMessages[1]["content"], "看看运势") {
		t.Fatalf("router messages = %v", routerMessages)
	}

	guest := calls[1]
	if !guest.stream {
		t.Fatal("guest call should stream")
	}
	if guest.payload["max_tokens"] != float64(guestReplyTokens) {
		t.Fatalf("guest max_tokens = %v, want %d", guest.payload["max_tokens"], guestReplyTokens)
	}
	if guest.payload["temperature"] != 0.8 {
		t.Fatalf("guest temperature = %v, want 0.8", guest.payload["temperature"])
	}
	guestMessages := messagesOf(t, guest.payload)
	if len(guestMessages) != 2 {
		t.Fatalf("guest messages = %v", guestMessages)
	}
	system := guestMessages[0]["content"]
	for _, want := range []string{"查理·芒格", "圆桌", "不捧场", "不同意", "这一轮只有你接话", "破折号"} {
		if !strings.Contains(system, want) {
			t.Fatalf("guest system prompt missing %q", want)
		}
	}
}

func TestStreamFirstRoundCapsRouterToSingleResponder(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	fake := &fakeUpstream{
		routerReply:  `{"responders":["charlie-munger","steve-jobs"]}`,
		guestReplies: []string{"一个人先说。"},
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "聊聊产品"}))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d; body = %s", recorder.Code, recorder.Body.String())
	}
	events := parseEvents(t, recorder.Body.String())
	wantEvents := []streamEvent{
		{Type: "guest_start", Guest: "charlie-munger"},
		{Type: "delta", Guest: "charlie-munger", Text: "一个人先说。"},
		{Type: "guest_end", Guest: "charlie-munger"},
		{Type: "done"},
	}
	if !reflect.DeepEqual(events, wantEvents) {
		t.Fatalf("events = %+v, want %+v", events, wantEvents)
	}
	if calls := fake.snapshot(); len(calls) != 2 {
		t.Fatalf("upstream calls = %d, want 2", len(calls))
	}
}

func TestStreamSecondResponderSeesFirstReply(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	history := []chatMessage{
		{Role: "user", Content: "这个决定靠谱吗？"},
		{Role: "assistant", Content: "先反过来想。", Guest: "charlie-munger"},
		{Role: "user", Content: "那产品上具体怎么改？"},
	}
	fake := &fakeUpstream{
		routerReply:  `{"responders":["charlie-munger","steve-jobs"]}`,
		guestReplies: []string{"先反过来想。", "我补充一句。"},
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(history...))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d; body = %s", recorder.Code, recorder.Body.String())
	}
	events := parseEvents(t, recorder.Body.String())
	wantEvents := []streamEvent{
		{Type: "guest_start", Guest: "charlie-munger"},
		{Type: "delta", Guest: "charlie-munger", Text: "先反过来想。"},
		{Type: "guest_end", Guest: "charlie-munger"},
		{Type: "guest_start", Guest: "steve-jobs"},
		{Type: "delta", Guest: "steve-jobs", Text: "我补充一句。"},
		{Type: "guest_end", Guest: "steve-jobs"},
		{Type: "done"},
	}
	if !reflect.DeepEqual(events, wantEvents) {
		t.Fatalf("events = %+v, want %+v", events, wantEvents)
	}
	calls := fake.snapshot()
	if len(calls) != 3 {
		t.Fatalf("upstream calls = %d, want 3 (host + two guests)", len(calls))
	}
	secondSystem := systemPrompt(t, calls[2].payload)
	if !strings.Contains(secondSystem, "史蒂夫·乔布斯") || !strings.Contains(secondSystem, "在你之前，查理·芒格") {
		t.Fatalf("second guest system prompt missing prior speaker: %s", secondSystem)
	}
	secondMessages := messagesOf(t, calls[2].payload)
	foundMungerTurn := false
	for _, message := range secondMessages {
		if message["role"] == "user" && message["content"] == "【查理·芒格】先反过来想。" {
			foundMungerTurn = true
		}
	}
	if !foundMungerTurn {
		t.Fatalf("second guest should see the first guest's turn: %v", secondMessages)
	}
}

func TestStreamFallsBackToRandomWhenHostFails(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	originalRand := routerRandIntN
	routerRandIntN = func(n int) int { return 0 }
	t.Cleanup(func() { routerRandIntN = originalRand })

	fake := &fakeUpstream{
		routerStatus: http.StatusInternalServerError,
		guestReplies: []string{"随机接话。"},
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "今天随便聊聊"}))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d; body = %s", recorder.Code, recorder.Body.String())
	}
	events := parseEvents(t, recorder.Body.String())
	wantEvents := []streamEvent{
		{Type: "guest_start", Guest: "steve-jobs"},
		{Type: "delta", Guest: "steve-jobs", Text: "随机接话。"},
		{Type: "guest_end", Guest: "steve-jobs"},
		{Type: "done"},
	}
	if !reflect.DeepEqual(events, wantEvents) {
		t.Fatalf("events = %+v, want %+v", events, wantEvents)
	}
}

func TestStreamSkipsMalformedChunks(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	fake := &fakeUpstream{
		routerReply: `{"responders":["charlie-munger"]}`,
		guestRaw:    "data: not-json\n\ndata: " + strings.TrimSpace(strings.TrimPrefix(strings.Split(sseStream("ok"), "\n")[0], "data:")) + "\n",
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "hi"}))
	events := parseEvents(t, recorder.Body.String())
	wantEvents := []streamEvent{
		{Type: "guest_start", Guest: "charlie-munger"},
		{Type: "delta", Guest: "charlie-munger", Text: "ok"},
		{Type: "guest_end", Guest: "charlie-munger"},
		{Type: "done"},
	}
	if !reflect.DeepEqual(events, wantEvents) {
		t.Fatalf("events = %+v, want %+v", events, wantEvents)
	}
}

func TestStreamReturnsBadGatewayOnUpstreamError(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	originalRand := routerRandIntN
	routerRandIntN = func(n int) int { return 0 }
	t.Cleanup(func() { routerRandIntN = originalRand })

	fake := &fakeUpstream{
		routerStatus: http.StatusInternalServerError,
		guestStatus:  http.StatusInternalServerError,
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "hi"}))
	if recorder.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusBadGateway)
	}
}

func TestStreamEnforcesDailyServiceLimit(t *testing.T) {
	resetQuotaStateForTest()
	t.Cleanup(resetQuotaStateForTest)
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	t.Setenv("DEEPSEEK_DAILY_LIMIT", "3")

	fake := &fakeUpstream{
		routerReply:  `{"responders":["charlie-munger"]}`,
		guestReplies: []string{"ok"},
	}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	mux := newTestMux()
	body := requestBody(chatMessage{Role: "user", Content: "hi"})
	for index := 0; index < 3; index++ {
		recorder := postStream(t, mux, body)
		if recorder.Code != http.StatusOK {
			t.Fatalf("request %d status = %d, want %d; body = %s", index+1, recorder.Code, http.StatusOK, recorder.Body.String())
		}
	}

	recorder := postStream(t, mux, body)
	if recorder.Code != http.StatusTooManyRequests {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusTooManyRequests)
	}
	var payload map[string]string
	_ = json.Unmarshal(recorder.Body.Bytes(), &payload)
	if payload["error"] != errServiceDailyLimit {
		t.Fatalf("error = %q, want %q", payload["error"], errServiceDailyLimit)
	}
}

func TestStreamRejectsWhenBudgetExhausted(t *testing.T) {
	resetQuotaStateForTest()
	t.Cleanup(resetQuotaStateForTest)
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	t.Setenv("CHAT_DAILY_BUDGET_CHARS", "1000")

	fake := &fakeUpstream{routerReply: `{"responders":["charlie-munger"]}`}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postStream(t, newTestMux(), requestBody(chatMessage{Role: "user", Content: "hi"}))
	if recorder.Code != http.StatusTooManyRequests {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusTooManyRequests)
	}
	var payload map[string]string
	_ = json.Unmarshal(recorder.Body.Bytes(), &payload)
	if payload["error"] != errServiceDailyLimit {
		t.Fatalf("error = %q, want %q", payload["error"], errServiceDailyLimit)
	}
	if calls := fake.snapshot(); len(calls) != 0 {
		t.Fatalf("upstream calls = %d, want 0", len(calls))
	}
}

func TestEstimateRoundChars(t *testing.T) {
	shortHistory := []chatMessage{{Role: "user", Content: "短问题"}}
	longHistory := []chatMessage{{Role: "user", Content: strings.Repeat("长", 20_000)}}

	shortEstimate := estimateRoundChars(shortHistory)
	longEstimate := estimateRoundChars(longHistory)
	if shortEstimate <= 0 {
		t.Fatalf("short estimate = %d, want > 0", shortEstimate)
	}
	if longEstimate <= shortEstimate {
		t.Fatalf("long history estimate %d should exceed short estimate %d", longEstimate, shortEstimate)
	}
}

func TestBuildGuestMessages(t *testing.T) {
	munger := guestProfiles["charlie-munger"]
	jobs := guestProfiles["steve-jobs"]
	history := []chatMessage{
		{Role: "user", Content: "问题"},
		{Role: "assistant", Content: "芒格说", Guest: "charlie-munger"},
		{Role: "assistant", Content: "乔布斯说", Guest: "steve-jobs"},
	}
	generated := []chatMessage{
		{Role: "assistant", Content: "本轮芒格补充", Guest: "charlie-munger"},
	}
	messages := buildGuestMessages(jobs, history, generated)
	want := []map[string]string{
		{"role": "system", "content": messages[0]["content"]},
		{"role": "user", "content": "问题"},
		{"role": "user", "content": "【查理·芒格】芒格说"},
		{"role": "assistant", "content": "乔布斯说"},
		{"role": "user", "content": "【查理·芒格】本轮芒格补充"},
	}
	if !reflect.DeepEqual(messages, want) {
		t.Fatalf("messages = %#v, want %#v", messages, want)
	}
	if !strings.Contains(messages[0]["content"], "在你之前，查理·芒格") {
		t.Fatalf("jobs prompt should mention the prior speaker: %s", messages[0]["content"])
	}

	soloMessages := buildGuestMessages(munger, []chatMessage{{Role: "user", Content: "讲清楚"}}, nil)
	if !strings.Contains(soloMessages[0]["content"], "这一轮只有你接话") {
		t.Fatalf("solo prompt should say this turn is solo: %s", soloMessages[0]["content"])
	}
}
