package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestParseRange(t *testing.T) {
	cases := []struct {
		name      string
		header    string
		size      int64
		wantOK    bool
		wantStart int64
		wantEnd   int64
	}{
		{name: "start-end", header: "bytes=0-9", size: 100, wantOK: true, wantStart: 0, wantEnd: 9},
		{name: "middle", header: "bytes=10-19", size: 100, wantOK: true, wantStart: 10, wantEnd: 19},
		{name: "open-ended", header: "bytes=10-", size: 100, wantOK: true, wantStart: 10, wantEnd: 99},
		{name: "end-clamped", header: "bytes=90-200", size: 100, wantOK: true, wantStart: 90, wantEnd: 99},
		{name: "whole-file-explicit", header: "bytes=0-", size: 100, wantOK: true, wantStart: 0, wantEnd: 99},
		{name: "single-byte", header: "bytes=0-0", size: 100, wantOK: true, wantStart: 0, wantEnd: 0},
		{name: "last-byte", header: "bytes=99-99", size: 100, wantOK: true, wantStart: 99, wantEnd: 99},
		{name: "suffix", header: "bytes=-10", size: 100, wantOK: true, wantStart: 90, wantEnd: 99},
		{name: "suffix-larger-than-file", header: "bytes=-500", size: 100, wantOK: true, wantStart: 0, wantEnd: 99},
		{name: "suffix-exact", header: "bytes=-100", size: 100, wantOK: true, wantStart: 0, wantEnd: 99},
		{name: "first-of-multiple", header: "bytes=0-1,3-4", size: 100, wantOK: true, wantStart: 0, wantEnd: 1},
		{name: "huge-end", header: "bytes=50-99999999999999999999999999", size: 100, wantOK: true, wantStart: 50, wantEnd: 99},
		{name: "whitespace", header: "bytes= 5-9 ", size: 100, wantOK: true, wantStart: 5, wantEnd: 9},

		{name: "empty", header: "", size: 100, wantOK: false},
		{name: "no-dash", header: "bytes=10", size: 100, wantOK: false},
		{name: "bad-unit", header: "items=0-5", size: 100, wantOK: false},
		{name: "bad-number", header: "bytes=a-b", size: 100, wantOK: false},
		{name: "empty-suffix", header: "bytes=-", size: 100, wantOK: false},
		{name: "zero-suffix", header: "bytes=-0", size: 100, wantOK: false},
		{name: "negative-start", header: "bytes=-5-10", size: 100, wantOK: false},
		{name: "start-past-end", header: "bytes=100-", size: 100, wantOK: false},
		{name: "start-past-end-range", header: "bytes=150-160", size: 100, wantOK: false},
		{name: "reversed", header: "bytes=5-2", size: 100, wantOK: false},
		{name: "bad-end", header: "bytes=0-2-3", size: 100, wantOK: false},
		{name: "zero-size", header: "bytes=0-0", size: 0, wantOK: false},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			start, end, ok := parseRange(tc.header, tc.size)
			if ok != tc.wantOK {
				t.Fatalf("parseRange(%q, %d) ok = %v, want %v", tc.header, tc.size, ok, tc.wantOK)
			}
			if ok && (start != tc.wantStart || end != tc.wantEnd) {
				t.Fatalf("parseRange(%q, %d) = (%d, %d), want (%d, %d)", tc.header, tc.size, start, end, tc.wantStart, tc.wantEnd)
			}
		})
	}
}

func TestServeCached(t *testing.T) {
	srv, _, dir := newTestServer(t, newFakeSynth(), nil)
	hash := sha256Hex("cached audio content")
	content := bytes.Repeat([]byte("0123456789"), 100) // 1000 字节
	writeCacheFile(t, dir, hash, content)

	do := func(method, target, rangeHeader string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, target, nil)
		if rangeHeader != "" {
			req.Header.Set("Range", rangeHeader)
		}
		rec := httptest.NewRecorder()
		srv.Handler().ServeHTTP(rec, req)
		return rec
	}

	checkAudioHeaders := func(t *testing.T, rec *httptest.ResponseRecorder) {
		t.Helper()
		if ct := rec.Header().Get("Content-Type"); ct != "audio/mpeg" {
			t.Errorf("Content-Type = %q, want audio/mpeg", ct)
		}
		if ar := rec.Header().Get("Accept-Ranges"); ar != "bytes" {
			t.Errorf("Accept-Ranges = %q, want bytes", ar)
		}
		if cc := rec.Header().Get("Cache-Control"); cc != "public, max-age=86400" {
			t.Errorf("Cache-Control = %q, want public, max-age=86400", cc)
		}
	}

	t.Run("200 full file", func(t *testing.T) {
		rec := do(http.MethodGet, "/tts/"+hash, "")
		if rec.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", rec.Code)
		}
		checkAudioHeaders(t, rec)
		if rec.Body.Len() != len(content) || !bytes.Equal(rec.Body.Bytes(), content) {
			t.Fatalf("body mismatch: %d bytes", rec.Body.Len())
		}
		if cl := rec.Header().Get("Content-Length"); cl != "1000" {
			t.Errorf("Content-Length = %q, want 1000", cl)
		}
		if cr := rec.Header().Get("Content-Range"); cr != "" {
			t.Errorf("Content-Range = %q, want empty on 200", cr)
		}
	})

	rangeCases := []struct {
		name     string
		header   string
		wantCR   string
		wantBody []byte
	}{
		{name: "start-end", header: "bytes=0-9", wantCR: "bytes 0-9/1000", wantBody: content[0:10]},
		{name: "open-ended", header: "bytes=990-", wantCR: "bytes 990-999/1000", wantBody: content[990:]},
		{name: "end-clamped", header: "bytes=900-5000", wantCR: "bytes 900-999/1000", wantBody: content[900:]},
		{name: "suffix", header: "bytes=-10", wantCR: "bytes 990-999/1000", wantBody: content[990:]},
		{name: "suffix-larger", header: "bytes=-5000", wantCR: "bytes 0-999/1000", wantBody: content},
		{name: "single-byte", header: "bytes=500-500", wantCR: "bytes 500-500/1000", wantBody: content[500:501]},
	}
	for _, tc := range rangeCases {
		t.Run("206 "+tc.name, func(t *testing.T) {
			rec := do(http.MethodGet, "/tts/"+hash, tc.header)
			if rec.Code != http.StatusPartialContent {
				t.Fatalf("status = %d, want 206", rec.Code)
			}
			checkAudioHeaders(t, rec)
			if cr := rec.Header().Get("Content-Range"); cr != tc.wantCR {
				t.Errorf("Content-Range = %q, want %q", cr, tc.wantCR)
			}
			if !bytes.Equal(rec.Body.Bytes(), tc.wantBody) {
				t.Errorf("body mismatch: got %d bytes, want %d", rec.Body.Len(), len(tc.wantBody))
			}
			if cl := rec.Header().Get("Content-Length"); cl != fmt.Sprintf("%d", len(tc.wantBody)) {
				t.Errorf("Content-Length = %q, want %d", cl, len(tc.wantBody))
			}
		})
	}

	// 非法/越界 Range：与旧 Python 服务一致，忽略 Range 返回 200 全量文件。
	for _, header := range []string{"bytes=2000-3000", "bytes=abc", "bytes=5-2", "bytes=-0", "items=0-5", "bytes=1000-"} {
		t.Run("invalid range falls back to 200: "+header, func(t *testing.T) {
			rec := do(http.MethodGet, "/tts/"+hash, header)
			if rec.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200", rec.Code)
			}
			checkAudioHeaders(t, rec)
			if rec.Body.Len() != len(content) || !bytes.Equal(rec.Body.Bytes(), content) {
				t.Fatalf("expected full file body, got %d bytes", rec.Body.Len())
			}
			if cr := rec.Header().Get("Content-Range"); cr != "" {
				t.Errorf("Content-Range = %q, want empty", cr)
			}
		})
	}

	t.Run("HEAD returns headers without body", func(t *testing.T) {
		rec := do(http.MethodHead, "/tts/"+hash, "")
		if rec.Code != http.StatusOK {
			t.Fatalf("status = %d, want 200", rec.Code)
		}
		checkAudioHeaders(t, rec)
		if rec.Body.Len() != 0 {
			t.Errorf("HEAD body = %d bytes, want 0", rec.Body.Len())
		}
		if cl := rec.Header().Get("Content-Length"); cl != "1000" {
			t.Errorf("Content-Length = %q, want 1000", cl)
		}
	})

	t.Run("404 on missing cache file", func(t *testing.T) {
		missing := sha256Hex("never generated")
		rec := do(http.MethodGet, "/tts/"+missing, "")
		if rec.Code != http.StatusNotFound {
			t.Fatalf("status = %d, want 404", rec.Code)
		}
		if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
			t.Errorf("Content-Type = %q, want application/json", ct)
		}
		var body map[string]string
		if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
			t.Fatalf("decode body %q: %v", rec.Body.String(), err)
		}
		if body["error"] != "cache miss" {
			t.Errorf("error = %q, want cache miss", body["error"])
		}
	})

	t.Run("404 on empty cache file", func(t *testing.T) {
		emptyHash := sha256Hex("empty file")
		writeCacheFile(t, dir, emptyHash, nil)
		rec := do(http.MethodGet, "/tts/"+emptyHash, "")
		if rec.Code != http.StatusNotFound {
			t.Fatalf("status = %d, want 404", rec.Code)
		}
	})

	t.Run("400 on invalid hash", func(t *testing.T) {
		bad := []string{"abc", strings.Repeat("a", 63), strings.Repeat("a", 65), strings.ToUpper(hash), strings.Repeat("g", 64), "deadbeef"}
		for _, h := range bad {
			rec := do(http.MethodGet, "/tts/"+h, "")
			if rec.Code != http.StatusBadRequest {
				t.Errorf("GET /tts/%s status = %d, want 400", h, rec.Code)
			}
		}
	})
}

func writeAgedFile(t *testing.T, dir, rel string, size int, mtime time.Time) string {
	t.Helper()
	path := filepath.Join(dir, rel)
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	if err := os.WriteFile(path, bytes.Repeat([]byte("x"), size), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}
	if err := os.Chtimes(path, mtime, mtime); err != nil {
		t.Fatalf("chtimes %s: %v", path, err)
	}
	return path
}

func fileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

func TestCleanupRemovesOldTempsAndExpiredMP3(t *testing.T) {
	dir := t.TempDir()
	now := time.Now()

	tmpOld := writeAgedFile(t, dir, "aa/"+strings.Repeat("a", 64)+".123.tmp", 10, now.Add(-2*time.Hour))
	tmpFresh := writeAgedFile(t, dir, "bb/"+strings.Repeat("b", 64)+".456.tmp", 10, now.Add(-30*time.Minute))
	mp3Old := writeAgedFile(t, dir, "cc/expired.mp3", 100, now.Add(-31*24*time.Hour))
	mp3Fresh := writeAgedFile(t, dir, "dd/fresh.mp3", 200, now.Add(-5*24*time.Hour))
	unrelated := writeAgedFile(t, dir, "ee/notes.txt", 50, now.Add(-365*24*time.Hour))

	stats, err := Cleanup(dir, 1<<30, 30*24*time.Hour, now)
	if err != nil {
		t.Fatalf("Cleanup: %v", err)
	}
	if fileExists(tmpOld) {
		t.Error("old temp file (>1h) was not removed")
	}
	if !fileExists(tmpFresh) {
		t.Error("fresh temp file (<1h) was removed")
	}
	if fileExists(mp3Old) {
		t.Error("expired mp3 (>max age) was not removed")
	}
	if !fileExists(mp3Fresh) {
		t.Error("fresh mp3 was removed")
	}
	if !fileExists(unrelated) {
		t.Error("unrelated non-cache file was removed")
	}
	if stats.RemovedTemps != 1 || stats.RemovedExpired != 1 || stats.RemovedOverLimit != 0 {
		t.Errorf("stats = %+v, want temps=1 expired=1 overLimit=0", stats)
	}
	if stats.RemainingBytes != 200 {
		t.Errorf("RemainingBytes = %d, want 200", stats.RemainingBytes)
	}
}

func TestCleanupUnderLimitUntouched(t *testing.T) {
	dir := t.TempDir()
	now := time.Now()
	paths := []string{
		writeAgedFile(t, dir, "aa/one.mp3", 100, now.Add(-3*time.Hour)),
		writeAgedFile(t, dir, "bb/two.mp3", 100, now.Add(-2*time.Hour)),
		writeAgedFile(t, dir, "cc/three.mp3", 100, now.Add(-1*time.Hour)),
	}
	stats, err := Cleanup(dir, 300, 30*24*time.Hour, now)
	if err != nil {
		t.Fatalf("Cleanup: %v", err)
	}
	for _, p := range paths {
		if !fileExists(p) {
			t.Errorf("file %s removed even though total == limit", p)
		}
	}
	if stats.RemovedTemps != 0 || stats.RemovedExpired != 0 || stats.RemovedOverLimit != 0 {
		t.Errorf("stats = %+v, want nothing removed", stats)
	}
	if stats.RemainingBytes != 300 {
		t.Errorf("RemainingBytes = %d, want 300", stats.RemainingBytes)
	}
}

func TestCleanupOverLimitRemovesOldestFirst(t *testing.T) {
	dir := t.TempDir()
	now := time.Now()
	var paths []string
	for i, age := range []time.Duration{4 * time.Hour, 3 * time.Hour, 2 * time.Hour, 1 * time.Hour} {
		paths = append(paths, writeAgedFile(t, dir, fmt.Sprintf("ab/oldest-%d.mp3", i), 100, now.Add(-age)))
	}
	// 总计 400 字节 > 上限 250：删除最旧的 oldest-0（余 300）→ 再删 oldest-1（余 200 <= 250）。
	stats, err := Cleanup(dir, 250, 30*24*time.Hour, now)
	if err != nil {
		t.Fatalf("Cleanup: %v", err)
	}
	if fileExists(paths[0]) || fileExists(paths[1]) {
		t.Errorf("oldest files should have been removed: %v", paths[:2])
	}
	if !fileExists(paths[2]) || !fileExists(paths[3]) {
		t.Errorf("newest files should have been kept: %v", paths[2:])
	}
	if stats.RemovedOverLimit != 2 {
		t.Errorf("RemovedOverLimit = %d, want 2", stats.RemovedOverLimit)
	}
	if stats.RemainingBytes != 200 {
		t.Errorf("RemainingBytes = %d, want 200", stats.RemainingBytes)
	}
}

func TestCleanupExpiredFirstThenOverLimit(t *testing.T) {
	dir := t.TempDir()
	now := time.Now()
	// 过期文件先被删掉，不占用后续按大小淘汰的名额。
	expired := writeAgedFile(t, dir, "aa/expired.mp3", 100, now.Add(-40*24*time.Hour))
	keptOld := writeAgedFile(t, dir, "bb/kept-old.mp3", 100, now.Add(-2*time.Hour))
	keptNew := writeAgedFile(t, dir, "cc/kept-new.mp3", 100, now.Add(-1*time.Hour))

	stats, err := Cleanup(dir, 200, 30*24*time.Hour, now)
	if err != nil {
		t.Fatalf("Cleanup: %v", err)
	}
	if fileExists(expired) {
		t.Error("expired file should be removed")
	}
	if !fileExists(keptOld) || !fileExists(keptNew) {
		t.Error("non-expired files fit within limit and should be kept")
	}
	if stats.RemovedExpired != 1 || stats.RemovedOverLimit != 0 || stats.RemainingBytes != 200 {
		t.Errorf("stats = %+v, want expired=1 overLimit=0 remaining=200", stats)
	}
}

func TestCleanupMissingDirIsNoop(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "does-not-exist")
	stats, err := Cleanup(dir, 100, time.Hour, time.Now())
	if err != nil {
		t.Fatalf("Cleanup on missing dir: %v", err)
	}
	if stats != (CleanupStats{}) {
		t.Errorf("stats = %+v, want zero", stats)
	}
}
