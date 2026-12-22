package main

import "testing"

func TestEscapeSSML(t *testing.T) {
	cases := []struct {
		name string
		in   string
		want string
	}{
		{name: "plain", in: "Hello world.", want: "Hello world."},
		{name: "chinese", in: "你好，世界。", want: "你好，世界。"},
		{name: "ampersand", in: "R&D and research & development", want: "R&amp;D and research &amp; development"},
		{name: "less than", in: "1 < 2", want: "1 &lt; 2"},
		{name: "greater than", in: "3 > 2", want: "3 &gt; 2"},
		{name: "existing entity is escaped again", in: "&amp; &lt;", want: "&amp;amp; &amp;lt;"},
		{name: "mixed", in: "<a & b>", want: "&lt;a &amp; b&gt;"},
		{name: "keeps allowed whitespace", in: "a\tb\nc\rd", want: "a\tb\nc\rd"},
		{name: "drops xml-invalid controls", in: "a\x00b\x08c\x0bd\x0ce\x1ff", want: "abcdef"},
		{name: "drops noncharacters", in: "a\uFFFEb\uFFFFc", want: "abc"},
		{name: "keeps astral runes", in: "emoji 😀 ok", want: "emoji 😀 ok"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := escapeSSML(tc.in); got != tc.want {
				t.Fatalf("escapeSSML(%q) = %q, want %q", tc.in, got, tc.want)
			}
		})
	}
}
