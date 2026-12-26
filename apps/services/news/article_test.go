package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
	"unicode/utf8"
)

func TestExtractArticleText(t *testing.T) {
	htmlDoc := `<!doctype html><html><head><title>Story</title><style>.x{color:red}</style></head><body>
<nav>Navigation noise that must be ignored</nav>
<article>
<h1>Headline</h1>
<script>window.tracker = "noise";</script>
<p>Tencent Cloud and MiniMax cut sandbox cold-start latency by 40 percent across twenty reinforcement learning workloads.</p>
<p>Too short.</p>
<p>Researchers said the change lowers the cost of running experiments, and it shifts the bottleneck toward evaluation &amp; quality.</p>
<aside>Related links</aside>
</article>
<footer>Footer noise</footer></body></html>`
	text := extractArticleText(htmlDoc)
	if !strings.Contains(text, "cold-start latency by 40 percent") {
		t.Fatalf("article paragraph missing: %q", text)
	}
	if !strings.Contains(text, "evaluation & quality") {
		t.Fatalf("entity not decoded: %q", text)
	}
	for _, noise := range []string{"Navigation noise", "window.tracker", "Related links", "Footer noise", "Too short"} {
		if strings.Contains(text, noise) {
			t.Fatalf("noise %q leaked into article text: %q", noise, text)
		}
	}
	if strings.Contains(text, "<p>") || strings.Contains(text, "&amp;") {
		t.Fatalf("html markup leaked: %q", text)
	}
}

func TestExtractArticleTextUsesMainFallbackAndRejectsEmpty(t *testing.T) {
	mainDoc := `<html><body><header>Top nav</header><main><p>This paragraph lives inside the main element and carries enough weight to count as real article body text for extraction. Repeated detail keeps the paragraph well above the minimum article weight threshold so the fallback path is exercised.</p></main></body></html>`
	if got := extractArticleText(mainDoc); !strings.Contains(got, "main element") {
		t.Fatalf("main fallback failed: %q", got)
	}
	if got := extractArticleText(`<html><body><script>var x = 1;</script><div>No paragraphs here</div></body></html>`); got != "" {
		t.Fatalf("expected empty extraction, got %q", got)
	}
}

func TestExtractArticleTextCapsLatinAndChineseWeight(t *testing.T) {
	latin := strings.Repeat("abcdefghij ", 700)
	latinDoc := "<article><p>" + latin + "</p></article>"
	latinText := extractArticleText(latinDoc)
	if articleWeight(latinText) > maxArticleWeight {
		t.Fatalf("latin text weight %d exceeds %d", articleWeight(latinText), maxArticleWeight)
	}
	if utf8.RuneCountInString(latinText) == 0 {
		t.Fatal("latin text unexpectedly empty")
	}

	han := strings.Repeat("文章正文内容", 800)
	hanDoc := "<article><p>" + han + "</p></article>"
	hanText := extractArticleText(hanDoc)
	if articleWeight(hanText) > maxArticleWeight {
		t.Fatalf("chinese text weight %d exceeds %d", articleWeight(hanText), maxArticleWeight)
	}
	if got := utf8.RuneCountInString(hanText); got < 2500 || got > 3000 {
		t.Fatalf("chinese text runes %d should be around 3000", got)
	}
}

func TestFetchArticleText(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/ok":
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			_, _ = w.Write([]byte(`<article><p>This fetched paragraph is long enough to become the article source text for a take, and it includes enough concrete detail for extraction to accept it as real body copy from the remote page.</p></article>`))
		case "/json":
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"ok":true}`))
		case "/empty":
			w.Header().Set("Content-Type", "text/html")
			_, _ = w.Write([]byte(`<article><p>short</p></article>`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer server.Close()

	client := newHTTPClient(2 * time.Second)
	ctx := context.Background()
	text, err := fetchArticleText(ctx, client, server.URL+"/ok")
	if err != nil || !strings.Contains(text, "fetched paragraph") {
		t.Fatalf("fetch ok failed: text=%q err=%v", text, err)
	}
	if _, err := fetchArticleText(ctx, client, server.URL+"/json"); err == nil {
		t.Fatal("expected non-html content type to fail")
	}
	if _, err := fetchArticleText(ctx, client, server.URL+"/empty"); err == nil {
		t.Fatal("expected empty extraction to fail")
	}
	if _, err := fetchArticleText(ctx, client, server.URL+"/missing"); err == nil {
		t.Fatal("expected 404 to fail")
	}
	if _, err := fetchArticleText(ctx, client, "javascript:alert(1)"); err == nil {
		t.Fatal("expected invalid url to fail")
	}
}

func TestTakeFallbackEligible(t *testing.T) {
	base := NewsItem{Title: "OpenAI ships model", TitleZh: "OpenAI 发布模型", TitleEn: "OpenAI ships model", Summary: testSummaryEn, SummaryZh: testSummaryZh, SummaryEn: testSummaryEn, Language: "en"}
	if !takeFallbackEligible(base) {
		t.Fatal("expected bilingual title and summary to be eligible fallback")
	}
	noSummary := base
	noSummary.Summary, noSummary.SummaryZh, noSummary.SummaryEn = "", "", ""
	if takeFallbackEligible(noSummary) {
		t.Fatal("expected item without summary to reject fallback")
	}
	short := NewsItem{Title: "Tiny", Summary: "Short", Language: "en"}
	if takeFallbackEligible(short) {
		t.Fatal("expected short title and summary to reject fallback")
	}
}
