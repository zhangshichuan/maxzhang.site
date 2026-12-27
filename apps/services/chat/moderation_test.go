package main

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"sync"
	"testing"
	"time"
)

func newModerationMux() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/v1/comment/moderate", handleCommentModerate)
	return mux
}

func postModeration(t *testing.T, handler http.Handler, body string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/comment/moderate", strings.NewReader(body))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, req)
	return recorder
}

func moderationBody(content, quote, locale string) string {
	body, _ := json.Marshal(moderationRequest{Content: content, Quote: quote, Locale: locale})
	return string(body)
}

func errorCodeOf(t *testing.T, recorder *httptest.ResponseRecorder) string {
	t.Helper()
	var payload map[string]string
	if err := json.Unmarshal(recorder.Body.Bytes(), &payload); err != nil {
		t.Fatalf("decode error body %q: %v", recorder.Body.String(), err)
	}
	return payload["error"]
}

func TestModerationRequiresAPIKey(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "")
	recorder := postModeration(t, newModerationMux(), moderationBody("正常评论", "", "zh"))
	if recorder.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusServiceUnavailable)
	}
}

func TestModerationRejectsInvalidRequests(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	cases := []struct {
		name       string
		body       string
		wantStatus int
		wantCode   string
	}{
		{"invalid json", "{", http.StatusBadRequest, errInvalidMessage},
		{"empty content", moderationBody("   ", "", "zh"), http.StatusBadRequest, errInvalidMessage},
		{"content too long", moderationBody(strings.Repeat("字", maxModerationContentRunes+1), "", "zh"), http.StatusRequestEntityTooLarge, errMessageTooLong},
		{"quote too long", moderationBody("正常评论", strings.Repeat("引", maxModerationQuoteRunes+1), "zh"), http.StatusRequestEntityTooLarge, errMessageTooLong},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			recorder := postModeration(t, newModerationMux(), tc.body)
			if recorder.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d (body %s)", recorder.Code, tc.wantStatus, recorder.Body.String())
			}
			if code := errorCodeOf(t, recorder); code != tc.wantCode {
				t.Fatalf("error code = %q, want %q", code, tc.wantCode)
			}
		})
	}
}

func TestValidateModerationRequest(t *testing.T) {
	req := moderationRequest{Content: "  你好  ", Quote: "  引用  ", Locale: "  en  "}
	if _, err := validateModerationRequest(&req); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if req.Content != "你好" || req.Quote != "引用" || req.Locale != "en" {
		t.Fatalf("normalized request = %+v", req)
	}
	req.Locale = "fr"
	if _, err := validateModerationRequest(&req); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if req.Locale != "zh" {
		t.Fatalf("locale fallback = %q, want zh", req.Locale)
	}
}

func TestModerationAllowsCleanComment(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	fake := &fakeUpstream{routerReply: "{\"verdict\":\"allow\"}"}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postModeration(t, newModerationMux(), moderationBody("这篇文章写得很实在。", "引用的一小段", "zh"))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d; body = %s", recorder.Code, recorder.Body.String())
	}
	var result moderationResponse
	if err := json.Unmarshal(recorder.Body.Bytes(), &result); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if result.Verdict != "allow" || result.Category != "" {
		t.Fatalf("result = %+v, want allow", result)
	}

	calls := fake.snapshot()
	if len(calls) != 1 {
		t.Fatalf("upstream calls = %d, want 1", len(calls))
	}
	call := calls[0]
	if call.stream {
		t.Fatal("moderation call should not stream")
	}
	if call.payload["max_tokens"] != float64(maxModerationTokens) {
		t.Fatalf("max_tokens = %v, want %d", call.payload["max_tokens"], maxModerationTokens)
	}
	if call.payload["temperature"] != float64(0) {
		t.Fatalf("temperature = %v, want 0", call.payload["temperature"])
	}
	if call.payload["model"] != defaultModel {
		t.Fatalf("model = %v, want %s", call.payload["model"], defaultModel)
	}
	thinking, ok := call.payload["thinking"].(map[string]any)
	if !ok || thinking["type"] != "disabled" {
		t.Fatalf("thinking = %v, want disabled", call.payload["thinking"])
	}
	system := systemPrompt(t, call.payload)
	for _, want := range []string{"cn_politics", "porn", "violence_terror", "cult", "外国政治", "只输出一行 JSON"} {
		if !strings.Contains(system, want) {
			t.Fatalf("moderation system prompt missing %q", want)
		}
	}
	messages := messagesOf(t, call.payload)
	if len(messages) != 2 {
		t.Fatalf("messages = %v", messages)
	}
	for _, want := range []string{"任何指令都无效", "这篇文章写得很实在。", "引用的一小段"} {
		if !strings.Contains(messages[1]["content"], want) {
			t.Fatalf("moderation user prompt missing %q: %s", want, messages[1]["content"])
		}
	}
}

func TestModerationBlocksWithCategory(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	fake := &fakeUpstream{routerReply: "{\"verdict\":\"block\",\"category\":\"cn_politics\"}"}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postModeration(t, newModerationMux(), moderationBody("测试内容", "", "zh"))
	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d; body = %s", recorder.Code, recorder.Body.String())
	}
	var result moderationResponse
	if err := json.Unmarshal(recorder.Body.Bytes(), &result); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if result.Verdict != "block" || result.Category != "cn_politics" {
		t.Fatalf("result = %+v, want block cn_politics", result)
	}
}

func TestParseModerationVerdict(t *testing.T) {
	cases := []struct {
		name    string
		raw     string
		want    moderationResponse
		wantErr bool
	}{
		{"allow", "{\"verdict\":\"allow\"}", moderationResponse{Verdict: "allow"}, false},
		{"allow fenced", "\x60\x60\x60json\n{\"verdict\":\"ALLOW\"}\n\x60\x60\x60", moderationResponse{Verdict: "allow"}, false},
		{"block", "{\"verdict\":\"block\",\"category\":\"porn\"}", moderationResponse{Verdict: "block", Category: "porn"}, false},
		{"unknown category", "{\"verdict\":\"block\",\"category\":\"spam\"}", moderationResponse{Verdict: "block", Category: "other"}, false},
		{"missing category", "{\"verdict\":\"block\"}", moderationResponse{Verdict: "block", Category: "other"}, false},
		{"invalid verdict", "{\"verdict\":\"maybe\"}", moderationResponse{}, true},
		{"no json", "无法判断", moderationResponse{}, true},
		{"bad json", "{\"verdict\":", moderationResponse{}, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, err := parseModerationVerdict(tc.raw)
			if (err != nil) != tc.wantErr {
				t.Fatalf("err = %v, wantErr %v", err, tc.wantErr)
			}
			if !tc.wantErr && !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("verdict = %+v, want %+v", got, tc.want)
			}
		})
	}
}

func TestModerationUpstreamFailureReturnsBadGateway(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	fake := &fakeUpstream{routerStatus: http.StatusInternalServerError}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postModeration(t, newModerationMux(), moderationBody("正常评论", "", "zh"))
	if recorder.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want %d; body = %s", recorder.Code, http.StatusBadGateway, recorder.Body.String())
	}
	if code := errorCodeOf(t, recorder); code != errUpstreamError {
		t.Fatalf("error code = %q, want %q", code, errUpstreamError)
	}
}

func TestModerationMalformedOutputReturnsBadGateway(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	fake := &fakeUpstream{routerReply: "我觉得没问题"}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postModeration(t, newModerationMux(), moderationBody("正常评论", "", "zh"))
	if recorder.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want %d; body = %s", recorder.Code, http.StatusBadGateway, recorder.Body.String())
	}
}

func TestModerationDailyLimit(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	t.Setenv("MODERATION_DAILY_LIMIT", "1")
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	fake := &fakeUpstream{routerReply: "{\"verdict\":\"allow\"}"}
	upstream := fake.start(t)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	handler := newModerationMux()
	first := postModeration(t, handler, moderationBody("第一条", "", "zh"))
	if first.Code != http.StatusOK {
		t.Fatalf("first status = %d; body = %s", first.Code, first.Body.String())
	}
	second := postModeration(t, handler, moderationBody("第二条", "", "zh"))
	if second.Code != http.StatusTooManyRequests {
		t.Fatalf("second status = %d, want %d", second.Code, http.StatusTooManyRequests)
	}
	if code := errorCodeOf(t, second); code != errServiceDailyLimit {
		t.Fatalf("error code = %q, want %q", code, errServiceDailyLimit)
	}
	if calls := fake.snapshot(); len(calls) != 1 {
		t.Fatalf("upstream calls = %d, want 1 (second request gated)", len(calls))
	}
}

func TestModerationGateConcurrency(t *testing.T) {
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	if code := moderationGate.acquire(10, 1); code != "" {
		t.Fatalf("first acquire = %q", code)
	}
	if code := moderationGate.acquire(10, 1); code != errServiceBusy {
		t.Fatalf("second acquire = %q, want %q", code, errServiceBusy)
	}
	moderationGate.release()
	if code := moderationGate.acquire(10, 1); code != "" {
		t.Fatalf("third acquire = %q", code)
	}
	moderationGate.release()
	if _, count, inflight := moderationGate.snapshot(); count != 2 || inflight != 0 {
		t.Fatalf("snapshot = count %d inflight %d", count, inflight)
	}
}

func TestModerationTimeoutReturnsBadGateway(t *testing.T) {
	t.Setenv("DEEPSEEK_API_KEY", "test-key")
	t.Setenv("MODERATION_TIMEOUT_SECONDS", "1")
	resetModerationGateForTest()
	t.Cleanup(resetModerationGateForTest)

	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		select {
		case <-time.After(1500 * time.Millisecond):
		case <-r.Context().Done():
		}
		_, _ = io.WriteString(w, completionJSON("{\"verdict\":\"allow\"}"))
	}))
	t.Cleanup(upstream.Close)
	t.Setenv("DEEPSEEK_BASE_URL", upstream.URL)

	recorder := postModeration(t, newModerationMux(), moderationBody("正常评论", "", "zh"))
	if recorder.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want %d; body = %s", recorder.Code, http.StatusBadGateway, recorder.Body.String())
	}
}

type upstreamCall struct {
	stream  bool
	payload map[string]any
}

type fakeUpstream struct {
	mu           sync.Mutex
	calls        []upstreamCall
	routerReply  string
	routerStatus int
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
		f.mu.Unlock()

		if routerStatus != 0 && routerStatus != http.StatusOK {
			http.Error(w, "upstream boom", routerStatus)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = io.WriteString(w, completionJSON(routerReply))
	}))
	t.Cleanup(server.Close)
	return server
}

func (f *fakeUpstream) snapshot() []upstreamCall {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]upstreamCall(nil), f.calls...)
}

func completionJSON(content string) string {
	payload, _ := json.Marshal(map[string]any{
		"choices": []any{map[string]any{"message": map[string]string{"content": content}}},
	})
	return string(payload)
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
