package main

import (
	"context"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// TestLiveEdgeSynth 访问真实 Edge TTS 服务，默认跳过。运行方式：
//
//	TTS_LIVE_TEST=1 go test -race -run Live -v ./...
func TestLiveEdgeSynth(t *testing.T) {
	if os.Getenv("TTS_LIVE_TEST") != "1" {
		t.Skip("set TTS_LIVE_TEST=1 to run live Edge TTS test")
	}

	synth := &EdgeSynth{Rate: edgeRate, ReceiveTimeout: edgeReceiveTimeout}
	cases := []struct {
		name  string
		voice string
		text  string
	}{
		{name: "zh", voice: "zh-CN-XiaoxiaoNeural", text: "你好，这是一次语音合成测试。"},
		{name: "en", voice: "en-US-JennyNeural", text: "Hello, this is a speech synthesis test."},
		// Edge 会以 1007 拒绝 SSML 中未转义的 & 与 <；此用例覆盖 escapeSSML 的转义路径。
		{name: "xml-special", voice: "en-US-JennyNeural", text: "Research & development: 1 < 2 and 3 > 2."},
	}

	afinfo, afinfoErr := exec.LookPath("afinfo")
	if afinfoErr != nil {
		t.Log("afinfo not found on PATH; skipping afinfo check")
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
			defer cancel()

			started := time.Now()
			audio, err := synth.Synthesize(ctx, tc.text, tc.voice)
			if err != nil {
				t.Fatalf("Synthesize(%s): %v", tc.voice, err)
			}
			t.Logf("voice=%s bytes=%d elapsed=%s", tc.voice, len(audio), time.Since(started).Round(time.Millisecond))

			if len(audio) <= 5*1024 {
				t.Fatalf("audio too small: %d bytes, want > 5KB", len(audio))
			}
			if len(audio) < 2 || audio[0] != 0xFF || (audio[1] != 0xF3 && audio[1] != 0xF2) {
				t.Fatalf("unexpected MP3 frame sync: % x, want ff f3/f2", audio[:min(4, len(audio))])
			}

			path := filepath.Join(t.TempDir(), "live-"+tc.name+".mp3")
			if err := os.WriteFile(path, audio, 0o644); err != nil {
				t.Fatalf("write mp3: %v", err)
			}
			if afinfo != "" {
				out, err := exec.Command(afinfo, path).CombinedOutput()
				if err != nil {
					t.Fatalf("afinfo %s: %v\n%s", path, err, out)
				}
				lines := strings.Split(strings.TrimSpace(string(out)), "\n")
				if len(lines) > 6 {
					lines = lines[:6]
				}
				t.Logf("afinfo %s:\n%s", filepath.Base(path), strings.Join(lines, "\n"))
			}
		})
	}
}
