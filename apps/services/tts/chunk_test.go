package main

import (
	"strconv"
	"strings"
	"testing"
	"unicode/utf8"
)

// zhSentences 生成 count 句中文句子，每句恰好 runesEach 个 rune（含句末的“。”）。
func zhSentences(t *testing.T, count, runesEach int) string {
	t.Helper()
	if runesEach < 1 {
		t.Fatal("runesEach must be >= 1")
	}
	sentence := strings.Repeat("测", runesEach-1) + "。"
	return strings.Repeat(sentence, count)
}

// checkChunks 验证分片的通用不变量：无空分片、UTF-8 合法、长度不超目标、拼接覆盖全文。
func checkChunks(t *testing.T, text string, chunks []string, firstMax, nextMax int) {
	t.Helper()
	if text != "" && len(chunks) == 0 {
		t.Fatalf("expected chunks for non-empty text")
	}
	for i, c := range chunks {
		if c == "" {
			t.Errorf("chunk %d is empty", i)
		}
		if !utf8.ValidString(c) {
			t.Errorf("chunk %d is not valid UTF-8", i)
		}
		limit := nextMax
		if i == 0 {
			limit = firstMax
		}
		if n := utf8.RuneCountInString(c); n > limit {
			t.Errorf("chunk %d has %d runes, limit %d", i, n, limit)
		}
	}
	if got := strings.Join(chunks, ""); got != text {
		t.Errorf("chunks do not cover text exactly: got %d runes, want %d", utf8.RuneCountInString(got), utf8.RuneCountInString(text))
	}
}

func TestChunkTextEmpty(t *testing.T) {
	if chunks := ChunkText(""); len(chunks) != 0 {
		t.Fatalf("ChunkText(\"\") = %q, want no chunks", chunks)
	}
}

func TestChunkTextShortSingleChunk(t *testing.T) {
	text := "你好，世界。这是一段很短的文本！"
	chunks := ChunkText(text)
	if len(chunks) != 1 || chunks[0] != text {
		t.Fatalf("ChunkText(short) = %q, want single chunk equal to text", chunks)
	}
}

func TestChunkTextFirstChunkTargetThenLaterTarget(t *testing.T) {
	// 30 句 × 100 runes = 3000 runes。
	// 首片目标 120 → 1 句（100）；之后目标 400 → 每片 4 句；余下 1 句。
	text := zhSentences(t, 30, 100)
	chunks := ChunkText(text)
	wantSizes := []int{100, 400, 400, 400, 400, 400, 400, 400, 100}
	if len(chunks) != len(wantSizes) {
		t.Fatalf("got %d chunks, want %d (%v runes)", len(chunks), len(wantSizes), chunkRuneCounts(chunks))
	}
	for i, want := range wantSizes {
		if got := utf8.RuneCountInString(chunks[i]); got != want {
			t.Errorf("chunk %d has %d runes, want %d", i, got, want)
		}
	}
	checkChunks(t, text, chunks, firstChunkRunes, nextChunkRunes)
}

func TestChunkTextZHSentenceBoundaries(t *testing.T) {
	// 。！？；!?; 与换行都在字符后立即断句；用很小的 target 让每句独立成片。
	text := "一。二！三？四；五!六?七;八\n九"
	chunks := chunkText(text, 2, 2)
	want := []string{"一。", "二！", "三？", "四；", "五!", "六?", "七;", "八\n", "九"}
	if len(chunks) != len(want) {
		t.Fatalf("chunks = %q, want %q", chunks, want)
	}
	for i := range want {
		if chunks[i] != want[i] {
			t.Errorf("chunk %d = %q, want %q", i, chunks[i], want[i])
		}
	}
	checkChunks(t, text, chunks, 2, 2)
}

func TestChunkTextPacksSentencesUntilTarget(t *testing.T) {
	// target=4：前两句 "一。" + "二！" 恰好 4 runes 合并；第三句放不下 → 切到下一片（上限 100）。
	text := "一。二！三？四；五!六?七;八\n九"
	chunks := chunkText(text, 4, 100)
	if len(chunks) != 2 || chunks[0] != "一。二！" || chunks[1] != "三？四；五!六?七;八\n九" {
		t.Fatalf("chunks = %q", chunks)
	}
	checkChunks(t, text, chunks, 4, 100)
}

func TestChunkTextEnglishBoundaries(t *testing.T) {
	// '.' 后跟空白才断句："3.14" 不切开；句末 ". " 断句。
	chunks := chunkText("Pi is 3.14. Ok", 12, 100)
	if len(chunks) != 2 || chunks[0] != "Pi is 3.14." || chunks[1] != " Ok" {
		t.Fatalf("chunks = %q, want [\"Pi is 3.14.\" \" Ok\"]", chunks)
	}
	checkChunks(t, "Pi is 3.14. Ok", chunks, 12, 100)

	// 域名/小数中的 '.' 不触发断句。
	text := "Visit example.com for 2.5 seconds"
	if got := chunkText(text, 100, 100); len(got) != 1 || got[0] != text {
		t.Fatalf("chunks = %q, want single chunk", got)
	}

	// '.' 位于文本末尾也视为句末。
	got := chunkText("End.", 4, 4)
	if len(got) != 1 || got[0] != "End." {
		t.Fatalf("chunks = %q, want [\"End.\"]", got)
	}

	// 英文 ! ? 断句（即使后面没有空格），后续句子在 nextTarget 内合并。
	got = chunkText("One. Two! Three? Four", 4, 100)
	want := []string{"One.", " Two! Three? Four"}
	if len(got) != len(want) || got[0] != want[0] || got[1] != want[1] {
		t.Fatalf("chunks = %q, want %q", got, want)
	}
	checkChunks(t, "One. Two! Three? Four", got, 4, 100)
}

func TestChunkTextLongSentenceAfterFirst(t *testing.T) {
	// 首句 1200 runes 超过首片目标 120：先硬切 120；后续按 400 切分为 400、400、280；
	// 下一句 1000 再切为 400、400、200。
	s1 := strings.Repeat("甲", 1199) + "。"
	s2 := strings.Repeat("乙", 999) + "。"
	text := s1 + s2
	chunks := ChunkText(text)
	wantSizes := []int{120, 400, 400, 280, 400, 400, 200}
	if len(chunks) != len(wantSizes) {
		t.Fatalf("got %d chunks (%v), want %d", len(chunks), chunkRuneCounts(chunks), len(wantSizes))
	}
	for i, want := range wantSizes {
		if got := utf8.RuneCountInString(chunks[i]); got != want {
			t.Errorf("chunk %d has %d runes, want %d", i, got, want)
		}
	}
	checkChunks(t, text, chunks, firstChunkRunes, nextChunkRunes)
}

func TestChunkTextHardSplitSingleLongSentence(t *testing.T) {
	text := strings.Repeat("字", 5000) // 没有标点，整段是一句
	chunks := ChunkText(text)
	wantSizes := []int{120, 400, 400, 400, 400, 400, 400, 400, 400, 400, 400, 400, 400, 80}
	if len(chunks) != len(wantSizes) {
		t.Fatalf("got %d chunks (%v), want %d", len(chunks), chunkRuneCounts(chunks), len(wantSizes))
	}
	for i, want := range wantSizes {
		if got := utf8.RuneCountInString(chunks[i]); got != want {
			t.Errorf("chunk %d has %d runes, want %d", i, got, want)
		}
	}
	checkChunks(t, text, chunks, firstChunkRunes, nextChunkRunes)
}

func TestChunkTextEmojiNeverSplitMidRune(t *testing.T) {
	// 每个 emoji 4 字节：硬切必须按 rune 而不是字节边界。
	text := strings.Repeat("😀", 3000)
	chunks := ChunkText(text)
	wantSizes := []int{120, 400, 400, 400, 400, 400, 400, 400, 80}
	if len(chunks) != len(wantSizes) {
		t.Fatalf("got %d chunks (%v), want %d", len(chunks), chunkRuneCounts(chunks), len(wantSizes))
	}
	for i, want := range wantSizes {
		if !utf8.ValidString(chunks[i]) {
			t.Errorf("chunk %d is not valid UTF-8", i)
		}
		if got := utf8.RuneCountInString(chunks[i]); got != want {
			t.Errorf("chunk %d has %d runes, want %d", i, got, want)
		}
	}
	checkChunks(t, text, chunks, firstChunkRunes, nextChunkRunes)
}

func TestChunkTextMixedCJKAndEmojiBoundaries(t *testing.T) {
	// 句子长度在 rune 上限附近交错（CJK + emoji 混合），确认既不超限也不切坏字符。
	var b strings.Builder
	for i := 0; i < 40; i++ {
		b.WriteString(strings.Repeat("汉", 498))
		b.WriteString("😀🎉。")
		b.WriteString(strings.Repeat("a", 1997))
		b.WriteString("b?")
	}
	text := b.String()
	chunks := ChunkText(text)
	checkChunks(t, text, chunks, firstChunkRunes, nextChunkRunes)
}

func TestChunkTextRealisticMixedText(t *testing.T) {
	var b strings.Builder
	for i := 0; i < 60; i++ {
		b.WriteString("## 第")
		b.WriteString(strconv.Itoa(i))
		b.WriteString("节 Paragraph with English sentences. It has 3.14 numbers and emoji 😀🎉.\n\n")
		b.WriteString(strings.Repeat("这是一段中文内容，包含标点；还有分号！", 4))
		b.WriteString("Hello world! ")
	}
	text := b.String()
	if n := utf8.RuneCountInString(text); n < 3000 {
		t.Fatalf("test text too short: %d runes", n)
	}
	chunks := ChunkText(text)
	checkChunks(t, text, chunks, firstChunkRunes, nextChunkRunes)
	// 首片应尽量接近首片目标（至少包含多句，不能只有零头）。
	if n := utf8.RuneCountInString(chunks[0]); n < firstChunkRunes/2 {
		t.Errorf("first chunk only %d runes, expected close to %d", n, firstChunkRunes)
	}
}

func TestChunkTextNoEmptyChunks(t *testing.T) {
	texts := []string{"\n\n\n", "。！？；!?;", "   ", "a\n\n\nb", "。。。", "\n", "测"}
	for _, text := range texts {
		chunks := ChunkText(text)
		if len(chunks) == 0 {
			t.Errorf("ChunkText(%q) returned no chunks", text)
		}
		for i, c := range chunks {
			if c == "" {
				t.Errorf("ChunkText(%q) chunk %d is empty", text, i)
			}
		}
		if got := strings.Join(chunks, ""); got != text {
			t.Errorf("ChunkText(%q) joins to %q", text, got)
		}
	}
}

func chunkRuneCounts(chunks []string) []int {
	out := make([]int, len(chunks))
	for i, c := range chunks {
		out[i] = utf8.RuneCountInString(c)
	}
	return out
}
