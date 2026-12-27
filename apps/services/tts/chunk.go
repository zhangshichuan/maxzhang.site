package main

import "unicode"

const (
	// firstChunkRunes 是首个分片的目标长度：尽量小以降低首段音频延迟。
	firstChunkRunes = 120
	// nextChunkRunes 是后续分片的目标长度：在 websocket 往返开销和播放缓冲之间取平衡，
	// 保证正常语速与 2 倍速播放都不会在下一片到达前耗尽缓冲。
	nextChunkRunes = 400
)

// ChunkText 把文本切分为按句子边界对齐的分片。
// 首个分片目标不超过 120 个 rune，后续分片目标不超过 400 个 rune。
// 切分只识别句子边界，不做任何 markdown/文本改写；分片是原文本的连续切片，
// 按顺序拼接后与原文完全一致，不会在 UTF-8 字符中间切断。
func ChunkText(text string) []string {
	return chunkText(text, firstChunkRunes, nextChunkRunes)
}

type sentenceSpan struct {
	start int
	end   int
}

// isSentenceEnd 判断 r 是否立即结束一个句子。
// 。！？；!?; 与换行在字符后直接断句；'.' 只有后跟空白或位于文本末尾时才断句
// （避免切开 3.14、example.com 这类内容）。
func isSentenceEnd(runes []rune, i int) bool {
	r := runes[i]
	switch r {
	case '。', '！', '？', '；', '!', '?', ';', '\n':
		return true
	case '.':
		return i+1 == len(runes) || unicode.IsSpace(runes[i+1])
	default:
		return false
	}
}

// sentenceSpans 把 runes 切分为连续的句子区间。
func sentenceSpans(runes []rune) []sentenceSpan {
	n := len(runes)
	spans := make([]sentenceSpan, 0, n/16+1)
	start := 0
	for i := 0; i < n; i++ {
		if isSentenceEnd(runes, i) {
			spans = append(spans, sentenceSpan{start: start, end: i + 1})
			start = i + 1
		}
	}
	if start < n {
		spans = append(spans, sentenceSpan{start: start, end: n})
	}
	return spans
}

func chunkText(text string, firstTarget, nextTarget int) []string {
	runes := []rune(text)
	if len(runes) == 0 {
		return nil
	}
	if firstTarget <= 0 {
		firstTarget = 1
	}
	if nextTarget <= 0 {
		nextTarget = 1
	}

	chunks := make([]string, 0, len(runes)/nextTarget+2)
	target := firstTarget
	curStart, curEnd := 0, 0

	flush := func() {
		if curEnd > curStart {
			chunks = append(chunks, string(runes[curStart:curEnd]))
			target = nextTarget
		}
		curStart = curEnd
	}

	for _, sp := range sentenceSpans(runes) {
		pos := sp.start
		for pos < sp.end {
			if curEnd > curStart {
				// 当前分片非空：整句放得下就并入，放不下就先提交当前分片。
				if sp.end-pos <= target-(curEnd-curStart) {
					curEnd = sp.end
					pos = sp.end
					continue
				}
				flush()
				continue
			}
			// 当前分片为空。
			if sp.end-pos <= target {
				curStart = pos
				curEnd = sp.end
				pos = sp.end
				continue
			}
			// 单句超过目标长度：按 rune 硬切，绝不切断 UTF-8 字符。
			curStart = pos
			curEnd = pos + target
			pos = curEnd
			flush()
		}
	}
	flush()
	return chunks
}
