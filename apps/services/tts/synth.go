package main

import (
	"context"
	"fmt"
	"strings"

	"github.com/wujunwei928/edge-tts-go/edge_tts"
)

const (
	defaultEdgeRate           = "+10%"
	defaultEdgeReceiveTimeout = 120 // 秒
)

// Synth 把一段文本合成为 MP3 字节。生产实现是 EdgeSynth，测试使用 fake。
type Synth interface {
	Synthesize(ctx context.Context, text, voice string) ([]byte, error)
}

// EdgeSynth 通过 Edge 在线 TTS 合成音频。
//
// edge-tts-go 的 Stream 不接收 context，这里用 goroutine + select 让调用方的
// 超时/取消能够生效：超时后放弃等待并返回 ctx.Err()，底层 websocket 连接随
// 库内部读写失败而结束。ReceiveTimeout 会传给 SetReceiveTimeout（建连超时）。
type EdgeSynth struct {
	Rate           string // 语速，如 "+10%"；空则使用默认值
	ReceiveTimeout int    // 秒；<=0 时使用默认值 120
}

func (e *EdgeSynth) Synthesize(ctx context.Context, text, voice string) ([]byte, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	rate := e.Rate
	if rate == "" {
		rate = defaultEdgeRate
	}
	receiveTimeout := e.ReceiveTimeout
	if receiveTimeout <= 0 {
		receiveTimeout = defaultEdgeReceiveTimeout
	}

	comm, err := edge_tts.NewCommunicate(
		escapeSSML(text),
		edge_tts.SetVoice(voice),
		edge_tts.SetRate(rate),
		edge_tts.SetReceiveTimeout(receiveTimeout),
	)
	if err != nil {
		return nil, fmt.Errorf("create edge-tts request: %w", err)
	}

	type result struct {
		audio []byte
		err   error
	}
	done := make(chan result, 1)
	go func() {
		audio, err := comm.Stream()
		done <- result{audio: audio, err: err}
	}()

	select {
	case <-ctx.Done():
		return nil, ctx.Err()
	case res := <-done:
		if res.err != nil {
			return nil, fmt.Errorf("edge-tts: %w", res.err)
		}
		return res.audio, nil
	}
}

// escapeSSML 把纯文本转义为可嵌入 SSML 的字符数据。
//
// edge-tts-go 会把文本原样拼进 <voice>...</voice>；未转义的 '&' 或 '<' 会让 Edge
// 以 websocket close 1007（Invalid char / Invalid tag name）拒绝整段请求。旧 Python
// 服务用 xml.sax.saxutils.escape 转义，这里保持同样行为，并丢弃 XML 1.0 不允许的
// 控制字符。转义只发生在发送给 Edge 之前，缓存 hash 仍基于未转义的原文。
func escapeSSML(text string) string {
	var b strings.Builder
	b.Grow(len(text) + len(text)/16)
	for _, r := range text {
		switch r {
		case '&':
			b.WriteString("&amp;")
		case '<':
			b.WriteString("&lt;")
		case '>':
			b.WriteString("&gt;")
		default:
			if isXMLChar(r) {
				b.WriteRune(r)
			}
		}
	}
	return b.String()
}

// isXMLChar 对应 XML 1.0 的 Char 产生式。
func isXMLChar(r rune) bool {
	return r == '\t' || r == '\n' || r == '\r' ||
		(r >= 0x20 && r <= 0xD7FF) ||
		(r >= 0xE000 && r <= 0xFFFD) ||
		(r >= 0x10000 && r <= 0x10FFFF)
}
