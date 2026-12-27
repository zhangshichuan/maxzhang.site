package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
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

// ---- fake synth ----

type fakeCall struct {
	text  string
	voice string
}

type fakeSynth struct {
	mu      sync.Mutex
	calls   []fakeCall
	audioFn func(call int, text, voice string) []byte
	failAt  int
	failErr error
	delay   time.Duration
	gates   map[int]chan struct{}
	onces   map[int]*sync.Once
	started chan int
}

func newFakeSynth() *fakeSynth {
	return &fakeSynth{
		gates:   make(map[int]chan struct{}),
		onces:   make(map[int]*sync.Once),
		started: make(chan int, 64),
	}
}

func (f *fakeSynth) Synthesize(ctx context.Context, text, voice string) ([]byte, error) {
	f.mu.Lock()
	f.calls = append(f.calls, fakeCall{text: text, voice: voice})
	n := len(f.calls)
	gate := f.gates[n]
	failAt, failErr := f.failAt, f.failErr
	delay, audioFn := f.delay, f.audioFn
	f.mu.Unlock()

	select {
	case f.started <- n:
	default:
	}

	if gate != nil {
		select {
		case <-gate:
		case <-ctx.Done():
			return nil, ctx.Err()
		}
	}
	if delay > 0 {
		timer := time.NewTimer(delay)
		defer timer.Stop()
		select {
		case <-timer.C:
		case <-ctx.Done():
			return nil, ctx.Err()
		}
	}
	if failAt != 0 && n == failAt {
		if failErr != nil {
			return nil, failErr
		}
		return nil, errors.New("fake synth failure")
	}
	if audioFn != nil {
		return audioFn(n, text, voice), nil
	}
	return []byte(fmt.Sprintf("audio-%d;", n)), nil
}

// block 让第 call 次合成调用阻塞，直到 release(call) / releaseAll() 或 ctx 取消。
func (f *fakeSynth) block(call int) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if _, ok := f.gates[call]; !ok {
		f.gates[call] = make(chan struct{})
		f.onces[call] = &sync.Once{}
	}
}

func (f *fakeSynth) release(call int) {
	f.mu.Lock()
	ch, once := f.gates[call], f.onces[call]
	f.mu.Unlock()
	if ch != nil && once != nil {
		once.Do(func() { close(ch) })
	}
}

func (f *fakeSynth) releaseAll() {
	f.mu.Lock()
	type pair struct {
		ch   chan struct{}
		once *sync.Once
	}
	pairs := make([]pair, 0, len(f.gates))
	for n, ch := range f.gates {
		pairs = append(pairs, pair{ch, f.onces[n]})
	}
	f.mu.Unlock()
	for _, p := range pairs {
		if p.once != nil {
			p.once.Do(func() { close(p.ch) })
		}
	}
}

func (f *fakeSynth) setFailAt(call int, err error) {
	f.mu.Lock()
	f.failAt, f.failErr = call, err
	f.mu.Unlock()
}

func (f *fakeSynth) setAudioFn(fn func(call int, text, voice string) []byte) {
	f.mu.Lock()
	f.audioFn = fn
	f.mu.Unlock()
}

func (f *fakeSynth) snapshot() []fakeCall {
	f.mu.Lock()
	defer f.mu.Unlock()
	out := make([]fakeCall, len(f.calls))
	copy(out, f.calls)
	return out
}

func (f *fakeSynth) callCount() int { return len(f.snapshot()) }

// ---- test harness ----

func testConfig(dir string) Config {
	return Config{
		Addr:              ":0",
		CacheDir:          dir,
		CacheMaxBytes:     1 << 30,
		CacheMaxAge:       30 * 24 * time.Hour,
		CleanupInterval:   time.Hour,
		MaxTextLength:     defaultMaxTextLength,
		GenerationTimeout: defaultGenerationTimeout,
		ChunkTimeout:      5 * time.Second,
	}
}

func newTestServer(t *testing.T, synth Synth, mutate func(*Config)) (*Server, *httptest.Server, string) {
	t.Helper()
	dir := t.TempDir()
	cfg := testConfig(dir)
	if mutate != nil {
		mutate(&cfg)
	}
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	srv, err := NewServer(cfg, synth, logger)
	if err != nil {
		t.Fatalf("NewServer: %v", err)
	}
	ts := httptest.NewServer(srv.Handler())
	t.Cleanup(func() {
		ts.Close()
		srv.Close()
	})
	return srv, ts, dir
}

func postRaw(t *testing.T, client *http.Client, url, raw string) (*http.Response, []byte) {
	t.Helper()
	resp, err := client.Post(url, "application/json", strings.NewReader(raw))
	if err != nil {
		t.Fatalf("POST %s: %v", url, err)
	}
	defer resp.Body.Close()
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("read POST response: %v", err)
	}
	return resp, data
}

func postTTS(t *testing.T, client *http.Client, base, hash string, body map[string]string) (*http.Response, []byte) {
	t.Helper()
	payload, err := json.Marshal(body)
	if err != nil {
		t.Fatalf("marshal body: %v", err)
	}
	return postRaw(t, client, base+"/tts/"+hash, string(payload))
}

func errorMessage(t *testing.T, data []byte) string {
	t.Helper()
	var body map[string]string
	if err := json.Unmarshal(data, &body); err != nil {
		t.Fatalf("decode error body %q: %v", data, err)
	}
	return body["error"]
}

func writeCacheFile(t *testing.T, dir, hash string, data []byte) string {
	t.Helper()
	path := cachePath(dir, hash)
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	if err := os.WriteFile(path, data, 0o644); err != nil {
		t.Fatalf("write cache file: %v", err)
	}
	return path
}

func listTempFiles(dir string) []string {
	var tmps []string
	_ = filepath.WalkDir(dir, func(path string, d os.DirEntry, err error) error {
		if err == nil && !d.IsDir() && strings.HasSuffix(d.Name(), ".tmp") {
			tmps = append(tmps, path)
		}
		return nil
	})
	return tmps
}

func assertNoTempFiles(t *testing.T, dir string) {
	t.Helper()
	if tmps := listTempFiles(dir); len(tmps) > 0 {
		t.Errorf("leftover temp files: %v", tmps)
	}
}

func readWithin(t *testing.T, r io.Reader, buf []byte, timeout time.Duration) {
	t.Helper()
	done := make(chan error, 1)
	go func() {
		_, err := io.ReadFull(r, buf)
		done <- err
	}()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("read %d bytes: %v", len(buf), err)
		}
	case <-time.After(timeout):
		t.Fatalf("timed out after %v waiting for %d bytes", timeout, len(buf))
	}
}

func waitStarted(t *testing.T, f *fakeSynth, want int) {
	t.Helper()
	timeout := time.After(3 * time.Second)
	for {
		select {
		case n := <-f.started:
			if n == want {
				return
			}
		case <-timeout:
			t.Fatalf("timed out waiting for synth call %d to start (got up to call %d)", want, f.callCount())
		}
	}
}

func waitCacheHit(t *testing.T, client *http.Client, url string, timeout time.Duration) []byte {
	t.Helper()
	deadline := time.Now().Add(timeout)
	for {
		resp, err := client.Get(url)
		if err == nil {
			data, readErr := io.ReadAll(resp.Body)
			resp.Body.Close()
			if readErr == nil && resp.StatusCode == http.StatusOK {
				return data
			}
		}
		if time.Now().After(deadline) {
			t.Fatalf("timed out waiting for cache hit at %s", url)
		}
		time.Sleep(15 * time.Millisecond)
	}
}

// ---- tests ----

func TestHealthz(t *testing.T) {
	_, ts, _ := newTestServer(t, newFakeSynth(), nil)
	resp, err := ts.Client().Get(ts.URL + "/healthz")
	if err != nil {
		t.Fatalf("GET /healthz: %v", err)
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("read body: %v", err)
	}
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	if ct := resp.Header.Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", ct)
	}
	var decoded map[string]any
	if err := json.Unmarshal(body, &decoded); err != nil {
		t.Fatalf("decode body %q: %v", body, err)
	}
	if ok, _ := decoded["ok"].(bool); !ok {
		t.Errorf("body = %s, want {\"ok\":true}", body)
	}
}

func TestPostValidationErrors(t *testing.T) {
	fake := newFakeSynth()
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	validVoice := "zh-CN-XiaoxiaoNeural"
	tooLong := strings.Repeat("a", defaultMaxTextLength+1)
	tooLongBody, _ := json.Marshal(map[string]string{"text": tooLong, "voice": validVoice})
	wrongHash := sha256Hex("something else")
	text := "hello"
	rightHash := sha256Hex(text)
	okBody, _ := json.Marshal(map[string]string{"text": text, "voice": validVoice})
	emptyBody, _ := json.Marshal(map[string]string{"text": "", "voice": validVoice})
	unknownVoiceBody, _ := json.Marshal(map[string]string{"text": text, "voice": "fr-FR-DeniseNeural"})
	missingVoiceBody, _ := json.Marshal(map[string]string{"text": text})
	missingTextFieldBody := map[string]string{"voice": validVoice}
	missingTextFieldJSON, _ := json.Marshal(missingTextFieldBody)

	cases := []struct {
		name      string
		pathHash  string
		rawBody   string
		wantError string
	}{
		{name: "short hash", pathHash: "abc", rawBody: string(okBody), wantError: "invalid hash"},
		{name: "uppercase hash", pathHash: strings.ToUpper(rightHash), rawBody: string(okBody), wantError: "invalid hash"},
		{name: "non-hex hash", pathHash: strings.Repeat("z", 64), rawBody: string(okBody), wantError: "invalid hash"},
		{name: "malformed json", pathHash: rightHash, rawBody: "{", wantError: "invalid json body"},
		{name: "trailing json", pathHash: rightHash, rawBody: string(okBody) + " {}", wantError: "invalid json body"},
		{name: "empty body", pathHash: rightHash, rawBody: "", wantError: "invalid json body"},
		{name: "empty text", pathHash: sha256Hex(""), rawBody: string(emptyBody), wantError: "empty text"},
		{name: "missing text field", pathHash: sha256Hex(""), rawBody: string(missingTextFieldJSON), wantError: "empty text"},
		{name: "text too long", pathHash: sha256Hex(tooLong), rawBody: string(tooLongBody), wantError: "text too long"},
		{name: "unknown voice", pathHash: rightHash, rawBody: string(unknownVoiceBody), wantError: "unknown voice"},
		{name: "missing voice", pathHash: rightHash, rawBody: string(missingVoiceBody), wantError: "unknown voice"},
		{name: "hash mismatch", pathHash: wrongHash, rawBody: string(okBody), wantError: "hash mismatch"},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			resp, body := postRaw(t, client, ts.URL+"/tts/"+tc.pathHash, tc.rawBody)
			if resp.StatusCode != http.StatusBadRequest {
				t.Fatalf("status = %d, want 400 (body %s)", resp.StatusCode, body)
			}
			if ct := resp.Header.Get("Content-Type"); ct != "application/json" {
				t.Errorf("Content-Type = %q, want application/json", ct)
			}
			if got := errorMessage(t, body); got != tc.wantError {
				t.Errorf("error = %q, want %q", got, tc.wantError)
			}
		})
	}

	if got := fake.callCount(); got != 0 {
		t.Errorf("synth was called %d times on invalid requests, want 0", got)
	}
	if _, err := os.Stat(cachePath(dir, rightHash)); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("unexpected cache file after invalid requests")
	}
	assertNoTempFiles(t, dir)
}

func TestPostRuneLimitUsesRunesNotBytes(t *testing.T) {
	fake := newFakeSynth()
	// 上限设为 10 runes：10 个汉字是 30 字节，但按 rune 计正好 10，必须通过。
	_, ts, _ := newTestServer(t, fake, func(c *Config) { c.MaxTextLength = 10 })
	client := ts.Client()

	ten := "一二三四五六七八九十"
	resp, body := postTTS(t, client, ts.URL, sha256Hex(ten), map[string]string{"text": ten, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("10-rune CJK text rejected: status=%d body=%s", resp.StatusCode, body)
	}
	if string(body) != "audio-1;" {
		t.Errorf("body = %q", body)
	}

	eleven := ten + "百"
	resp2, body2 := postTTS(t, client, ts.URL, sha256Hex(eleven), map[string]string{"text": eleven, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp2.StatusCode != http.StatusBadRequest || errorMessage(t, body2) != "text too long" {
		t.Fatalf("11-rune text: status=%d body=%s, want 400 text too long", resp2.StatusCode, body2)
	}
	if fake.callCount() != 1 {
		t.Errorf("synth calls = %d, want 1", fake.callCount())
	}
}

// 旧默认上限 60000 会拒绝 63/128 篇文章；新默认 200000 必须接受超过 60000 rune 的长文。
func TestPostAcceptsTextBeyondSixtyThousandRunes(t *testing.T) {
	fake := newFakeSynth()
	fake.setAudioFn(func(call int, text, voice string) []byte {
		return []byte(fmt.Sprintf("[%d]", call))
	})
	_, ts, dir := newTestServer(t, fake, nil) // 默认 MaxTextLength = 200000
	client := ts.Client()

	// 2000 句 × 40 runes = 80000 runes（> 60000，<= 200000）
	text := zhSentences(t, 2000, 40)
	if n := utf8.RuneCountInString(text); n != 80000 {
		t.Fatalf("setup: text has %d runes, want 80000", n)
	}
	hash := sha256Hex(text)

	resp, body := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200 for 80000-rune text (body %s)", resp.StatusCode, body)
	}

	calls := fake.snapshot()
	// 首片 120（3 句），之后每片 400（10 句）：120 + 199×400 + 280 = 80000 → 201 片。
	if len(calls) != 201 {
		t.Fatalf("synth calls = %d, want 201", len(calls))
	}
	var joined, wantBody strings.Builder
	for i, c := range calls {
		joined.WriteString(c.text)
		wantBody.WriteString(fmt.Sprintf("[%d]", i+1))
		if c.voice != "zh-CN-XiaoxiaoNeural" {
			t.Errorf("call %d voice = %q", i+1, c.voice)
		}
		n := utf8.RuneCountInString(c.text)
		if i == 0 && n != firstChunkRunes {
			t.Errorf("first chunk = %d runes, want %d", n, firstChunkRunes)
		}
		if i > 0 && n > nextChunkRunes {
			t.Errorf("chunk %d = %d runes, limit %d", i, n, nextChunkRunes)
		}
	}
	if joined.String() != text {
		t.Error("chunks do not reassemble the original text")
	}
	if string(body) != wantBody.String() {
		t.Errorf("streamed body = %q, want %q", body, wantBody.String())
	}
	cached, err := os.ReadFile(cachePath(dir, hash))
	if err != nil {
		t.Fatalf("cache file: %v", err)
	}
	if string(cached) != wantBody.String() {
		t.Error("cache content differs from streamed body")
	}
	assertNoTempFiles(t, dir)
}

func TestPostAcceptsExactlyMaxTextLength(t *testing.T) {
	fake := newFakeSynth()
	_, ts, _ := newTestServer(t, fake, func(c *Config) { c.MaxTextLength = 60000 })
	client := ts.Client()

	text := strings.Repeat("x", 60000)
	resp, body := postTTS(t, client, ts.URL, sha256Hex(text), map[string]string{"text": text, "voice": "en-US-JennyNeural"})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("60000-rune text with limit 60000: status=%d body=%s", resp.StatusCode, body)
	}
	if fake.callCount() == 0 {
		t.Error("expected synth to be called")
	}

	tooLong := strings.Repeat("x", 60001)
	resp2, body2 := postTTS(t, client, ts.URL, sha256Hex(tooLong), map[string]string{"text": tooLong, "voice": "en-US-JennyNeural"})
	if resp2.StatusCode != http.StatusBadRequest || errorMessage(t, body2) != "text too long" {
		t.Fatalf("60001-rune text with limit 60000: status=%d body=%s, want 400 text too long", resp2.StatusCode, body2)
	}
}

func TestPostDoesNotNormalizeText(t *testing.T) {
	fake := newFakeSynth()
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	raw := "# 标题\n\n这是 **加粗** 和 _斜体_ 以及 `code` 与 ~~删除~~。\n\n---\n\n```go\nfmt.Println(\"ACRONYM\")\n```\n\n- 列表项一\n- 列表项二\n\n> 引用 [链接](https://example.com) --- 结束.\n"
	if utf8.RuneCountInString(raw) <= firstChunkRunes {
		t.Fatal("setup: raw text should span multiple chunks")
	}
	hash := sha256Hex(raw)

	// hash 按原始 markdown 文本计算：必须被接受，且合成器收到的是未改写的原文。
	resp, body := postTTS(t, client, ts.URL, hash, map[string]string{"text": raw, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("markdown text with matching raw hash: status=%d body=%s", resp.StatusCode, body)
	}
	calls := fake.snapshot()
	var joined, wantBody strings.Builder
	for i, c := range calls {
		joined.WriteString(c.text)
		wantBody.WriteString(fmt.Sprintf("audio-%d;", i+1))
		if c.voice != "zh-CN-XiaoxiaoNeural" {
			t.Errorf("call %d voice = %q", i+1, c.voice)
		}
	}
	if joined.String() != raw {
		t.Fatalf("synth received modified text: calls=%d joined=%q", len(calls), joined.String())
	}
	if string(body) != wantBody.String() {
		t.Errorf("body = %q, want %q", body, wantBody.String())
	}
	cached, err := os.ReadFile(cachePath(dir, hash))
	if err != nil || string(cached) != wantBody.String() {
		t.Fatalf("cache file = %q, err=%v", cached, err)
	}

	// 用“去掉 markdown 后的文本”的 hash 提交同一份原文：必须 400 hash mismatch。
	stripped := "标题\n\n这是 加粗 和 斜体 以及 code 与 ~~删除~~。\n\n---\n\n\n\n- 列表项一\n- 列表项二\n\n> 引用 链接 --- 结束.\n"
	if stripped == raw {
		t.Fatal("setup: stripped text must differ from raw text")
	}
	resp2, body2 := postTTS(t, client, ts.URL, sha256Hex(stripped), map[string]string{"text": raw, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp2.StatusCode != http.StatusBadRequest || errorMessage(t, body2) != "hash mismatch" {
		t.Fatalf("stripped-hash request: status=%d body=%s, want 400 hash mismatch", resp2.StatusCode, body2)
	}
	if got := fake.callCount(); got != len(calls) {
		t.Errorf("synth calls = %d, want %d (no synthesis on mismatch)", got, len(calls))
	}
}

func TestPostStreamsChunksCachesAndServesRange(t *testing.T) {
	fake := newFakeSynth()
	fake.setAudioFn(func(call int, text, voice string) []byte {
		return []byte(fmt.Sprintf("<chunk-%d>", call))
	})
	fake.block(2)
	t.Cleanup(fake.releaseAll)
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	// 9 句 × 100 runes = 900 runes → 3 片：100 + 400 + 400。
	text := zhSentences(t, 9, 100)
	hash := sha256Hex(text)
	payload, _ := json.Marshal(map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})

	type postResult struct {
		resp *http.Response
		err  error
	}
	resCh := make(chan postResult, 1)
	go func() {
		req, reqErr := http.NewRequest(http.MethodPost, ts.URL+"/tts/"+hash, bytes.NewReader(payload))
		if reqErr != nil {
			resCh <- postResult{err: reqErr}
			return
		}
		req.Header.Set("Content-Type", "application/json")
		resp, err := client.Do(req)
		resCh <- postResult{resp: resp, err: err}
	}()

	// 第二片被 gate 卡住：此时第一片必须已以流式方式到达客户端。
	waitStarted(t, fake, 2)
	var res postResult
	select {
	case res = <-resCh:
	case <-time.After(3 * time.Second):
		t.Fatal("timed out waiting for POST response headers")
	}
	if res.err != nil {
		t.Fatalf("POST: %v", res.err)
	}
	resp := res.resp
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	if ct := resp.Header.Get("Content-Type"); ct != "audio/mpeg" {
		t.Errorf("Content-Type = %q, want audio/mpeg", ct)
	}
	if cc := resp.Header.Get("Cache-Control"); cc != "public, max-age=86400" {
		t.Errorf("Cache-Control = %q, want public, max-age=86400", cc)
	}

	first := make([]byte, len("<chunk-1>"))
	readWithin(t, resp.Body, first, 3*time.Second)
	if string(first) != "<chunk-1>" {
		t.Fatalf("first streamed chunk = %q", first)
	}

	// 生成尚未完成：最终缓存文件还不存在，GET 返回 404 cache miss。
	getResp, err := client.Get(ts.URL + "/tts/" + hash)
	if err != nil {
		t.Fatalf("GET during generation: %v", err)
	}
	getBody, _ := io.ReadAll(getResp.Body)
	getResp.Body.Close()
	if getResp.StatusCode != http.StatusNotFound || errorMessage(t, getBody) != "cache miss" {
		t.Errorf("GET during generation: status=%d body=%s, want 404 cache miss", getResp.StatusCode, getBody)
	}

	fake.release(2)
	rest, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("read rest of stream: %v", err)
	}
	wantBody := "<chunk-1><chunk-2><chunk-3>"
	if got := string(first) + string(rest); got != wantBody {
		t.Fatalf("streamed body = %q, want %q", got, wantBody)
	}

	calls := fake.snapshot()
	if len(calls) != 3 {
		t.Fatalf("synth calls = %d, want 3", len(calls))
	}
	var joined strings.Builder
	for i, c := range calls {
		joined.WriteString(c.text)
		if c.voice != "zh-CN-XiaoxiaoNeural" {
			t.Errorf("call %d voice = %q", i+1, c.voice)
		}
	}
	if joined.String() != text {
		t.Error("synth chunk texts do not reassemble the original text")
	}
	if n := utf8.RuneCountInString(calls[0].text); n != 100 {
		t.Errorf("first chunk = %d runes, want 100", n)
	}
	if n := utf8.RuneCountInString(calls[1].text); n != 400 {
		t.Errorf("second chunk = %d runes, want 400", n)
	}
	if n := utf8.RuneCountInString(calls[2].text); n != 400 {
		t.Errorf("third chunk = %d runes, want 400", n)
	}

	cached, err := os.ReadFile(cachePath(dir, hash))
	if err != nil {
		t.Fatalf("cache file: %v", err)
	}
	if string(cached) != wantBody {
		t.Errorf("cache content = %q, want %q", cached, wantBody)
	}
	assertNoTempFiles(t, dir)

	// 缓存就绪后的 GET：200 全量。
	getFull, err := client.Get(ts.URL + "/tts/" + hash)
	if err != nil {
		t.Fatalf("GET cached: %v", err)
	}
	fullBody, _ := io.ReadAll(getFull.Body)
	getFull.Body.Close()
	if getFull.StatusCode != http.StatusOK || string(fullBody) != wantBody {
		t.Fatalf("GET cached: status=%d body=%q", getFull.StatusCode, fullBody)
	}
	if got := getFull.Header.Get("Content-Type"); got != "audio/mpeg" {
		t.Errorf("GET cached Content-Type = %q", got)
	}

	// 缓存就绪后的 GET + Range：206。
	rangeReq, _ := http.NewRequest(http.MethodGet, ts.URL+"/tts/"+hash, nil)
	rangeReq.Header.Set("Range", "bytes=0-7")
	rangeResp, err := client.Do(rangeReq)
	if err != nil {
		t.Fatalf("GET range: %v", err)
	}
	rangeBody, _ := io.ReadAll(rangeResp.Body)
	rangeResp.Body.Close()
	if rangeResp.StatusCode != http.StatusPartialContent {
		t.Fatalf("range status = %d, want 206", rangeResp.StatusCode)
	}
	if got := rangeResp.Header.Get("Content-Range"); got != fmt.Sprintf("bytes 0-7/%d", len(wantBody)) {
		t.Errorf("Content-Range = %q", got)
	}
	if got := rangeResp.Header.Get("Accept-Ranges"); got != "bytes" {
		t.Errorf("Accept-Ranges = %q", got)
	}
	if string(rangeBody) != wantBody[:8] {
		t.Errorf("range body = %q, want %q", rangeBody, wantBody[:8])
	}

	// 后缀 Range。
	suffixReq, _ := http.NewRequest(http.MethodGet, ts.URL+"/tts/"+hash, nil)
	suffixReq.Header.Set("Range", "bytes=-3")
	suffixResp, err := client.Do(suffixReq)
	if err != nil {
		t.Fatalf("GET suffix range: %v", err)
	}
	suffixBody, _ := io.ReadAll(suffixResp.Body)
	suffixResp.Body.Close()
	if suffixResp.StatusCode != http.StatusPartialContent {
		t.Fatalf("suffix range status = %d, want 206", suffixResp.StatusCode)
	}
	if want := fmt.Sprintf("bytes %d-%d/%d", len(wantBody)-3, len(wantBody)-1, len(wantBody)); suffixResp.Header.Get("Content-Range") != want {
		t.Errorf("suffix Content-Range = %q, want %q", suffixResp.Header.Get("Content-Range"), want)
	}
	if string(suffixBody) != wantBody[len(wantBody)-3:] {
		t.Errorf("suffix body = %q", suffixBody)
	}

	// 已有缓存时再次 POST：直接 200 返回全量文件，不再调用合成器。
	resp2, body2 := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp2.StatusCode != http.StatusOK || string(body2) != wantBody {
		t.Fatalf("POST on cache hit: status=%d body=%q", resp2.StatusCode, body2)
	}
	if fake.callCount() != 3 {
		t.Errorf("synth called again on cache hit: %d calls, want 3", fake.callCount())
	}
}

func TestConcurrentPostJoinsGeneration(t *testing.T) {
	fake := newFakeSynth()
	fake.setAudioFn(func(call int, text, voice string) []byte {
		return []byte(fmt.Sprintf("<chunk-%d>", call))
	})
	fake.block(2)
	t.Cleanup(fake.releaseAll)
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	// 9 句 × 100 runes = 900 runes → 3 片：100 + 400 + 400。
	text := zhSentences(t, 9, 100)
	hash := sha256Hex(text)
	payload, _ := json.Marshal(map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	startPost := func() *http.Response {
		t.Helper()
		req, err := http.NewRequestWithContext(ctx, http.MethodPost, ts.URL+"/tts/"+hash, bytes.NewReader(payload))
		if err != nil {
			t.Fatalf("new POST request: %v", err)
		}
		req.Header.Set("Content-Type", "application/json")
		respCh := make(chan *http.Response, 1)
		errCh := make(chan error, 1)
		go func() {
			resp, err := client.Do(req)
			if err != nil {
				errCh <- err
				return
			}
			respCh <- resp
		}()
		select {
		case resp := <-respCh:
			return resp
		case err := <-errCh:
			t.Fatalf("POST before streaming: %v", err)
			return nil
		case <-time.After(3 * time.Second):
			t.Fatal("timed out waiting for POST response headers")
			return nil
		}
	}

	// 首请求启动生成并拿到第一片；此时第二片被 gate 卡住。
	resp1 := startPost()
	waitStarted(t, fake, 2)
	if resp1.StatusCode != http.StatusOK {
		t.Fatalf("first POST status = %d, want 200", resp1.StatusCode)
	}
	first1 := make([]byte, len("<chunk-1>"))
	readWithin(t, resp1.Body, first1, 3*time.Second)
	if string(first1) != "<chunk-1>" {
		t.Fatalf("first POST first chunk = %q", first1)
	}

	// 生成进行中：第二个 POST 必须加入同一条流，从临时文件重放首片后继续等待后续分片。
	resp2 := startPost()
	if resp2.StatusCode != http.StatusOK {
		t.Fatalf("second POST status = %d, want 200", resp2.StatusCode)
	}
	if ct := resp2.Header.Get("Content-Type"); ct != "audio/mpeg" {
		t.Errorf("second POST Content-Type = %q, want audio/mpeg", ct)
	}
	first2 := make([]byte, len("<chunk-1>"))
	readWithin(t, resp2.Body, first2, 3*time.Second)
	if string(first2) != "<chunk-1>" {
		t.Fatalf("second POST replayed chunk = %q, want <chunk-1>", first2)
	}
	if got := fake.callCount(); got != 2 {
		t.Fatalf("synth calls while blocked = %d, want 2 (shared job)", got)
	}

	// 生成仍未结束：最终缓存文件不应存在。
	if _, err := os.Stat(cachePath(dir, hash)); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("final cache file exists mid-generation: err=%v", err)
	}

	fake.release(2)
	rest1, err := io.ReadAll(resp1.Body)
	resp1.Body.Close()
	if err != nil {
		t.Fatalf("read first POST rest: %v", err)
	}
	rest2, err := io.ReadAll(resp2.Body)
	resp2.Body.Close()
	if err != nil {
		t.Fatalf("read second POST rest: %v", err)
	}
	wantBody := "<chunk-1><chunk-2><chunk-3>"
	if got := string(first1) + string(rest1); got != wantBody {
		t.Fatalf("first POST body = %q, want %q", got, wantBody)
	}
	if got := string(first2) + string(rest2); got != wantBody {
		t.Fatalf("second POST body = %q, want %q", got, wantBody)
	}

	calls := fake.snapshot()
	if len(calls) != 3 {
		t.Fatalf("synth calls = %d, want 3", len(calls))
	}
	var joined strings.Builder
	for i, c := range calls {
		joined.WriteString(c.text)
		if c.voice != "zh-CN-XiaoxiaoNeural" {
			t.Errorf("call %d voice = %q", i+1, c.voice)
		}
	}
	if joined.String() != text {
		t.Error("synth chunk texts do not reassemble the original text")
	}
	if n := utf8.RuneCountInString(calls[0].text); n != 100 {
		t.Errorf("first chunk = %d runes, want 100", n)
	}
	if n := utf8.RuneCountInString(calls[1].text); n != 400 {
		t.Errorf("second chunk = %d runes, want 400", n)
	}
	if n := utf8.RuneCountInString(calls[2].text); n != 400 {
		t.Errorf("third chunk = %d runes, want 400", n)
	}
	cached, err := os.ReadFile(cachePath(dir, hash))
	if err != nil || string(cached) != wantBody {
		t.Fatalf("cache file = %q, err=%v", cached, err)
	}
	assertNoTempFiles(t, dir)

	// 完成后：缓存命中，再次 POST 返回缓存全量，且只生成过一次。
	resp3, body3 := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp3.StatusCode != http.StatusOK {
		t.Fatalf("POST after completion: status = %d", resp3.StatusCode)
	}
	if string(body3) != wantBody {
		t.Errorf("cached body = %q, want %q", body3, wantBody)
	}
	if got := fake.callCount(); got != 3 {
		t.Errorf("synth calls = %d, want 3", got)
	}
}

func TestClientDisconnectContinuesGeneration(t *testing.T) {
	fake := newFakeSynth()
	fake.setAudioFn(func(call int, text, voice string) []byte {
		return []byte(fmt.Sprintf("part-%d|", call))
	})
	fake.block(2)
	t.Cleanup(fake.releaseAll)
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	text := zhSentences(t, 9, 100) // 9 句 × 100 runes = 900 runes → 3 片
	hash := sha256Hex(text)
	payload, _ := json.Marshal(map[string]string{"text": text, "voice": "en-US-JennyNeural"})

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, ts.URL+"/tts/"+hash, bytes.NewReader(payload))
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", "application/json")

	respCh := make(chan *http.Response, 1)
	errCh := make(chan error, 1)
	go func() {
		resp, err := client.Do(req)
		if err != nil {
			errCh <- err
			return
		}
		respCh <- resp
	}()

	// 第二片被卡住：确认响应头与第一片已经到达客户端。
	waitStarted(t, fake, 2)
	var resp *http.Response
	select {
	case resp = <-respCh:
	case err := <-errCh:
		t.Fatalf("POST failed before streaming: %v", err)
	case <-time.After(3 * time.Second):
		t.Fatal("timed out waiting for response headers")
	}
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	first := make([]byte, len("part-1|"))
	readWithin(t, resp.Body, first, 3*time.Second)
	if string(first) != "part-1|" {
		t.Fatalf("first chunk = %q", first)
	}

	// 客户端在流中途断开。
	cancel()
	resp.Body.Close()

	// 生成尚未完成，最终缓存文件还不存在（临时文件存在于分片目录中）。
	if _, err := os.Stat(cachePath(dir, hash)); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("final cache file exists while generation still blocked: err=%v", err)
	}

	// 关闭后再次点击朗读：新请求加入同一个生成任务，立即重放已生成的首片。
	retryCh := make(chan *http.Response, 1)
	retryErrCh := make(chan error, 1)
	go func() {
		req, reqErr := http.NewRequest(http.MethodPost, ts.URL+"/tts/"+hash, bytes.NewReader(payload))
		if reqErr != nil {
			retryErrCh <- reqErr
			return
		}
		req.Header.Set("Content-Type", "application/json")
		resp, err := client.Do(req)
		if err != nil {
			retryErrCh <- err
			return
		}
		retryCh <- resp
	}()
	var retry *http.Response
	select {
	case retry = <-retryCh:
	case err := <-retryErrCh:
		t.Fatalf("retry POST failed: %v", err)
	case <-time.After(3 * time.Second):
		t.Fatal("timed out waiting for retry POST headers")
	}
	if retry.StatusCode != http.StatusOK {
		t.Fatalf("retry status = %d, want 200", retry.StatusCode)
	}
	retryFirst := make([]byte, len("part-1|"))
	readWithin(t, retry.Body, retryFirst, 3*time.Second)
	if string(retryFirst) != "part-1|" {
		t.Fatalf("retry first chunk = %q, want part-1|", retryFirst)
	}

	// 放开上游：后台生成必须继续完成并写入缓存，重试的流也收到剩余分片。
	fake.release(2)
	retryRest, err := io.ReadAll(retry.Body)
	retry.Body.Close()
	if err != nil {
		t.Fatalf("read retry rest: %v", err)
	}
	if got := string(retryFirst) + string(retryRest); got != "part-1|part-2|part-3|" {
		t.Fatalf("retry stream = %q, want part-1|part-2|part-3|", got)
	}
	cached := waitCacheHit(t, client, ts.URL+"/tts/"+hash, 5*time.Second)
	if string(cached) != "part-1|part-2|part-3|" {
		t.Fatalf("cached audio = %q, want part-1|part-2|part-3|", cached)
	}
	calls := fake.snapshot()
	if len(calls) != 3 {
		t.Fatalf("synth calls = %d, want 3", len(calls))
	}
	var joined strings.Builder
	for _, c := range calls {
		joined.WriteString(c.text)
		if c.voice != "en-US-JennyNeural" {
			t.Errorf("voice = %q, want en-US-JennyNeural", c.voice)
		}
	}
	if joined.String() != text {
		t.Error("chunks do not reassemble original text")
	}
	assertNoTempFiles(t, dir)

	// 生成锁已释放：再次 POST 直接命中缓存。
	resp2, body2 := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "en-US-JennyNeural"})
	if resp2.StatusCode != http.StatusOK || string(body2) != "part-1|part-2|part-3|" {
		t.Fatalf("POST after disconnect: status=%d body=%q", resp2.StatusCode, body2)
	}
	if fake.callCount() != 3 {
		t.Errorf("synth re-ran after disconnect: %d calls", fake.callCount())
	}
}

func TestClientDisconnectBeforeFirstChunkStillCompletes(t *testing.T) {
	fake := newFakeSynth()
	fake.block(1)
	t.Cleanup(fake.releaseAll)
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	text := "Hello world. This is a disconnect test."
	hash := sha256Hex(text)
	payload, _ := json.Marshal(map[string]string{"text": text, "voice": "en-US-JennyNeural"})

	ctx, cancel := context.WithCancel(context.Background())
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost, ts.URL+"/tts/"+hash, bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")

	errCh := make(chan error, 1)
	go func() {
		resp, err := client.Do(req)
		if err == nil {
			resp.Body.Close()
		}
		errCh <- err
	}()

	waitStarted(t, fake, 1)
	cancel() // 首片还没产出就断开
	select {
	case <-errCh:
	case <-time.After(3 * time.Second):
		t.Fatal("client request did not unblock after cancel")
	}

	fake.release(1)
	cached := waitCacheHit(t, client, ts.URL+"/tts/"+hash, 5*time.Second)
	if string(cached) != "audio-1;" {
		t.Fatalf("cached audio = %q, want audio-1;", cached)
	}
	assertNoTempFiles(t, dir)
}

func TestUpstreamErrorBeforeHeadersReturns502AndReleasesLock(t *testing.T) {
	fake := newFakeSynth()
	fake.setFailAt(1, errors.New("upstream boom"))
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	text := "Hello world. This is a short test."
	hash := sha256Hex(text)

	resp, body := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "en-US-JennyNeural"})
	if resp.StatusCode != http.StatusBadGateway {
		t.Fatalf("status = %d, want 502 (body %s)", resp.StatusCode, body)
	}
	if msg := errorMessage(t, body); msg != "synthesis failed" {
		t.Errorf("error = %q, want synthesis failed", msg)
	}
	if _, err := os.Stat(cachePath(dir, hash)); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("final cache file should not exist after failure")
	}
	assertNoTempFiles(t, dir)

	// 失败后生成锁必须释放：上游恢复后重新 POST 可以成功。
	fake.setFailAt(0, nil)
	fake.setAudioFn(func(call int, text, voice string) []byte { return []byte("recovered-audio") })
	resp2, body2 := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "en-US-JennyNeural"})
	if resp2.StatusCode != http.StatusOK || string(body2) != "recovered-audio" {
		t.Fatalf("retry after failure: status=%d body=%q", resp2.StatusCode, body2)
	}
	cached, err := os.ReadFile(cachePath(dir, hash))
	if err != nil || string(cached) != "recovered-audio" {
		t.Fatalf("cache after retry = %q, err=%v", cached, err)
	}
	assertNoTempFiles(t, dir)
}

func TestUpstreamErrorMidStreamAbortsCleansTempAndReleasesLock(t *testing.T) {
	fake := newFakeSynth()
	fake.setFailAt(2, errors.New("upstream boom mid-stream"))
	_, ts, dir := newTestServer(t, fake, nil)
	client := ts.Client()

	text := zhSentences(t, 9, 100) // 3 片；第 2 片失败
	hash := sha256Hex(text)
	payload, _ := json.Marshal(map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})

	resp, err := client.Post(ts.URL+"/tts/"+hash, "application/json", bytes.NewReader(payload))
	if err == nil {
		body, readErr := io.ReadAll(resp.Body)
		resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("status after first streamed chunk = %d, want 200", resp.StatusCode)
		}
		// 首片已发出，随后响应被中止：读取 body 必须报错，而不是像正常结束。
		if readErr == nil {
			t.Fatalf("expected aborted response, got clean EOF with body %q", body)
		}
	}

	// 失败后：临时文件清理、无最终缓存、锁释放。
	deadline := time.Now().Add(2 * time.Second)
	for {
		_, statErr := os.Stat(cachePath(dir, hash))
		if len(listTempFiles(dir)) == 0 && errors.Is(statErr, os.ErrNotExist) {
			break
		}
		if time.Now().After(deadline) {
			t.Fatalf("state not cleaned up: tmps=%v statErr=%v", listTempFiles(dir), statErr)
		}
		time.Sleep(10 * time.Millisecond)
	}

	// 服务仍健康，且锁已释放：清除故障后重新 POST 成功并缓存。
	health, err := client.Get(ts.URL + "/healthz")
	if err != nil || health.StatusCode != http.StatusOK {
		t.Fatalf("healthz after mid-stream failure: resp=%v err=%v", health, err)
	}
	health.Body.Close()

	fake.setFailAt(0, nil)
	fake.setAudioFn(func(call int, text, voice string) []byte { return []byte("ok;") })
	resp2, body2 := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "zh-CN-XiaoxiaoNeural"})
	if resp2.StatusCode != http.StatusOK {
		t.Fatalf("retry after mid-stream failure: status=%d body=%s", resp2.StatusCode, body2)
	}
	if string(body2) != "ok;ok;ok;" {
		t.Errorf("retry body = %q", body2)
	}
	cached, err := os.ReadFile(cachePath(dir, hash))
	if err != nil || string(cached) != "ok;ok;ok;" {
		t.Fatalf("cache after retry = %q, err=%v", cached, err)
	}
	assertNoTempFiles(t, dir)
}

func TestGenerationTimeoutFailsAndCleansTemp(t *testing.T) {
	fake := newFakeSynth()
	fake.block(1)
	t.Cleanup(fake.releaseAll)
	_, ts, dir := newTestServer(t, fake, func(c *Config) {
		c.GenerationTimeout = 80 * time.Millisecond
		c.ChunkTimeout = 50 * time.Millisecond
	})
	client := ts.Client()

	text := "Timeout test."
	hash := sha256Hex(text)
	started := time.Now()
	resp, body := postTTS(t, client, ts.URL, hash, map[string]string{"text": text, "voice": "en-US-JennyNeural"})
	if resp.StatusCode != http.StatusBadGateway {
		t.Fatalf("status = %d, want 502 (body %s)", resp.StatusCode, body)
	}
	if elapsed := time.Since(started); elapsed > 3*time.Second {
		t.Errorf("timeout took %v, expected roughly ChunkTimeout", elapsed)
	}
	if _, err := os.Stat(cachePath(dir, hash)); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("cache file should not exist after timeout")
	}
	assertNoTempFiles(t, dir)
}

func TestCleanupLoopRunsAtStartAndStopsOnCancel(t *testing.T) {
	srv, _, dir := newTestServer(t, newFakeSynth(), func(c *Config) {
		c.CleanupInterval = 20 * time.Millisecond
		c.CacheMaxAge = time.Hour
	})
	old := writeAgedFile(t, dir, "ab/old.mp3", 100, time.Now().Add(-2*time.Hour))
	fresh := writeAgedFile(t, dir, "cd/fresh.mp3", 100, time.Now().Add(-time.Minute))

	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() {
		srv.CleanupLoop(ctx)
		close(done)
	}()

	deadline := time.Now().Add(2 * time.Second)
	for fileExists(old) {
		if time.Now().After(deadline) {
			t.Fatal("cleanup loop did not remove expired file on startup")
		}
		time.Sleep(10 * time.Millisecond)
	}
	if !fileExists(fresh) {
		t.Error("cleanup loop removed fresh file")
	}
	cancel()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("CleanupLoop did not stop after context cancel")
	}
}

func TestPurgeTempRemovesAllTemps(t *testing.T) {
	srv, _, dir := newTestServer(t, newFakeSynth(), nil)
	freshTmp := writeAgedFile(t, dir, "ab/leftover.tmp", 10, time.Now().Add(-time.Minute))
	keep := writeAgedFile(t, dir, "ab/keep.mp3", 10, time.Now())

	removed, err := srv.PurgeTemp()
	if err != nil {
		t.Fatalf("PurgeTemp: %v", err)
	}
	if removed != 1 {
		t.Errorf("removed = %d, want 1", removed)
	}
	if fileExists(freshTmp) {
		t.Error("PurgeTemp did not remove leftover temp file")
	}
	if !fileExists(keep) {
		t.Error("PurgeTemp removed non-temp file")
	}
}

func TestLoadConfigDefaults(t *testing.T) {
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	cfg := loadConfig(func(string) string { return "" }, logger)
	if cfg.Addr != ":8001" {
		t.Errorf("Addr = %q, want :8001", cfg.Addr)
	}
	if cfg.CacheDir != "./.cache/tts" {
		t.Errorf("CacheDir = %q, want ./.cache/tts", cfg.CacheDir)
	}
	if cfg.CacheMaxBytes != 1073741824 {
		t.Errorf("CacheMaxBytes = %d, want 1073741824", cfg.CacheMaxBytes)
	}
	if cfg.CacheMaxAge != 30*24*time.Hour {
		t.Errorf("CacheMaxAge = %v, want 720h", cfg.CacheMaxAge)
	}
	if cfg.CleanupInterval != 600*time.Second {
		t.Errorf("CleanupInterval = %v, want 600s", cfg.CleanupInterval)
	}
	if cfg.MaxTextLength != 200000 {
		t.Errorf("MaxTextLength = %d, want 200000", cfg.MaxTextLength)
	}
	if cfg.GenerationTimeout != 7200*time.Second {
		t.Errorf("GenerationTimeout = %v, want 7200s", cfg.GenerationTimeout)
	}
	if cfg.ChunkTimeout != 120*time.Second {
		t.Errorf("ChunkTimeout = %v, want 120s", cfg.ChunkTimeout)
	}
}

func TestLoadConfigEnvOverrides(t *testing.T) {
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	env := map[string]string{
		"TTS_ADDR":                       "127.0.0.1:18001",
		"TTS_CACHE_DIR":                  "/var/cache/tts",
		"TTS_CACHE_MAX_BYTES":            "5000",
		"TTS_CACHE_MAX_AGE_SECONDS":      "120",
		"TTS_CLEANUP_INTERVAL_SECONDS":   "30",
		"TTS_MAX_TEXT_LENGTH":            "60000",
		"TTS_GENERATION_TIMEOUT_SECONDS": "900",
	}
	cfg := loadConfig(func(k string) string { return env[k] }, logger)
	if cfg.Addr != "127.0.0.1:18001" {
		t.Errorf("Addr = %q", cfg.Addr)
	}
	if cfg.CacheDir != "/var/cache/tts" {
		t.Errorf("CacheDir = %q", cfg.CacheDir)
	}
	if cfg.CacheMaxBytes != 5000 {
		t.Errorf("CacheMaxBytes = %d", cfg.CacheMaxBytes)
	}
	if cfg.CacheMaxAge != 120*time.Second {
		t.Errorf("CacheMaxAge = %v", cfg.CacheMaxAge)
	}
	if cfg.CleanupInterval != 30*time.Second {
		t.Errorf("CleanupInterval = %v", cfg.CleanupInterval)
	}
	if cfg.MaxTextLength != 60000 {
		t.Errorf("MaxTextLength = %d", cfg.MaxTextLength)
	}
	if cfg.GenerationTimeout != 900*time.Second {
		t.Errorf("GenerationTimeout = %v", cfg.GenerationTimeout)
	}
}

func TestLoadConfigInvalidValuesFallBackToDefaults(t *testing.T) {
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	env := map[string]string{
		"TTS_CACHE_MAX_BYTES":            "abc",
		"TTS_CACHE_MAX_AGE_SECONDS":      "-5",
		"TTS_CLEANUP_INTERVAL_SECONDS":   "0",
		"TTS_MAX_TEXT_LENGTH":            "-1",
		"TTS_GENERATION_TIMEOUT_SECONDS": "nope",
	}
	cfg := loadConfig(func(k string) string { return env[k] }, logger)
	if cfg.CacheMaxBytes != defaultCacheMaxBytes {
		t.Errorf("CacheMaxBytes = %d, want default", cfg.CacheMaxBytes)
	}
	if cfg.CacheMaxAge != defaultCacheMaxAge {
		t.Errorf("CacheMaxAge = %v, want default", cfg.CacheMaxAge)
	}
	if cfg.CleanupInterval != defaultCleanupInterval {
		t.Errorf("CleanupInterval = %v, want default", cfg.CleanupInterval)
	}
	if cfg.MaxTextLength != defaultMaxTextLength {
		t.Errorf("MaxTextLength = %d, want default", cfg.MaxTextLength)
	}
	if cfg.GenerationTimeout != defaultGenerationTimeout {
		t.Errorf("GenerationTimeout = %v, want default", cfg.GenerationTimeout)
	}
}
