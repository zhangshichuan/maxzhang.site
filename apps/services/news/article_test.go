package main

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
	"unicode/utf8"
)

func TestExtractArticleTextPrefersArticle(t *testing.T) {
	articleBody := strings.Repeat("Main article sentence with concrete details. ", 8)
	doc := `<!doctype html><html><head><title>HEAD_TITLE_NOISE</title></head><body>` +
		`<nav>NAV_NOISE</nav><header>HEADER_NOISE</header>` +
		`<article><h1>Article Heading</h1><p>` + articleBody + `</p><aside>ASIDE_NOISE</aside></article>` +
		`<div>OUTSIDE_BODY_NOISE ` + strings.Repeat("Outside body filler text. ", 12) + `</div>` +
		`<footer>FOOTER_NOISE</footer></body></html>`
	got := extractArticleText([]byte(doc))
	if !strings.Contains(got, "Main article sentence with concrete details.") {
		t.Fatalf("extracted text missed article body: %q", got)
	}
	if !strings.HasPrefix(got, "Article Heading Main article sentence") {
		t.Fatalf("article heading and paragraph not joined readably: %q", got)
	}
	for _, noise := range []string{"HEAD_TITLE_NOISE", "NAV_NOISE", "HEADER_NOISE", "ASIDE_NOISE", "OUTSIDE_BODY_NOISE", "FOOTER_NOISE"} {
		if strings.Contains(got, noise) {
			t.Errorf("extracted text unexpectedly contains %q", noise)
		}
	}
}

func TestExtractArticleTextPrefersMain(t *testing.T) {
	mainBody := strings.Repeat("Main element reporting from the ground. ", 8)
	doc := `<html><body><div>OUTSIDE_MAIN_NOISE</div><main><p>` + mainBody + `</p></main></body></html>`
	got := extractArticleText([]byte(doc))
	if !strings.HasPrefix(got, "Main element reporting from the ground.") {
		t.Fatalf("extracted text did not use main element: %q", got)
	}
	if strings.Contains(got, "OUTSIDE_MAIN_NOISE") {
		t.Errorf("extracted text unexpectedly contains main-outside noise: %q", got)
	}
}

func TestExtractArticleTextFallsBackToBody(t *testing.T) {
	bodyText := strings.Repeat("Body paragraph reporting with enough detail. ", 8)
	doc := `<html><body><div>PROMO_NOISE</div><article><p>Short teaser.</p></article><p>` + bodyText + `</p><p>Second body paragraph.</p></body></html>`
	got := extractArticleText([]byte(doc))
	for _, want := range []string{"PROMO_NOISE", "Short teaser.", "Body paragraph reporting with enough detail.", "Second body paragraph."} {
		if !strings.Contains(got, want) {
			t.Errorf("body fallback missing %q: %q", want, got)
		}
	}
	if !strings.HasSuffix(got, "Second body paragraph.") {
		t.Errorf("body fallback blocks not joined readably: %q", got)
	}
}

func TestExtractArticleTextFallsBackFromShortArticleToMain(t *testing.T) {
	mainBody := strings.Repeat("Main article body with substantial reporting. ", 8)
	doc := `<html><body><article><p>Short teaser.</p></article><main><p>` + mainBody + `</p></main></body></html>`
	got := extractArticleText([]byte(doc))
	if !strings.HasPrefix(got, "Main article body with substantial reporting.") {
		t.Fatalf("extracted text did not fall back to main: %q", got)
	}
	if strings.Contains(got, "Short teaser.") {
		t.Errorf("extracted text kept short article teaser: %q", got)
	}
}

func TestExtractArticleTextSkipsBoilerplateTags(t *testing.T) {
	doc := `<html><head><title>HEAD_TITLE_NOISE</title></head><body>` +
		`<script>var marker = "SCRIPT_NOISE";</script>` +
		`<style>.promo::after { content: "STYLE_NOISE"; }</style>` +
		`<nav>NAV_NOISE</nav><header>HEADER_NOISE</header><footer>FOOTER_NOISE</footer>` +
		`<aside>ASIDE_NOISE</aside>` +
		`<form><label>FORM_NOISE</label><input name="q" value="FORM_NOISE"></form>` +
		`<noscript>NOSCRIPT_NOISE</noscript>` +
		`<svg><text>SVG_NOISE</text></svg>` +
		`<template><p>TEMPLATE_NOISE</p></template>` +
		`<article><p>Real article content stays here.</p><p>Second paragraph remains readable.</p></article>` +
		`</body></html>`
	want := "Real article content stays here. Second paragraph remains readable."
	got := extractArticleText([]byte(doc))
	if got != want {
		t.Fatalf("extractArticleText() = %q, want %q", got, want)
	}
}

func TestExtractArticleTextDecodesEntities(t *testing.T) {
	doc := `<html><body><p>AT&amp;T&#8217;s &ldquo;GPT-5&rdquo; &lt;model&gt; &nbsp; shipped &amp; fixed &quot;bugs&quot;.</p></body></html>`
	want := "AT&T’s “GPT-5” <model> shipped & fixed \"bugs\"."
	got := extractArticleText([]byte(doc))
	if got != want {
		t.Fatalf("extractArticleText() = %q, want %q", got, want)
	}
}

func TestExtractArticleTextNormalizesWhitespace(t *testing.T) {
	doc := "<html><body><p>First\t\tline\n\nwith   spaces\u00a0and\u200bzero\u200bwidth\ufeffmarkers\x01control.</p><p>  Second\tparagraph\n</p></body></html>"
	want := "First line with spaces and zero width markers control. Second paragraph"
	got := extractArticleText([]byte(doc))
	if got != want {
		t.Fatalf("extractArticleText() = %q, want %q", got, want)
	}
	if strings.ContainsAny(got, "\n\r\t") || strings.Contains(got, "  ") {
		t.Fatalf("normalized text still contains raw whitespace: %q", got)
	}
}

func TestExtractArticleTextJoinsBlocksReadably(t *testing.T) {
	doc := `<html><body><article><h2>Heading</h2><p>First paragraph ends here.</p><p>Second paragraph starts here.</p><ul><li>Point one</li><li>Point two</li></ul></article></body></html>`
	want := "Heading First paragraph ends here. Second paragraph starts here. Point one Point two"
	got := extractArticleText([]byte(doc))
	if got != want {
		t.Fatalf("extractArticleText() = %q, want %q", got, want)
	}
}

func TestExtractArticleTextCapsRunes(t *testing.T) {
	filler := strings.Repeat("长文本内容", 500)
	doc := `<html><body><article><p>` + "开篇标记" + filler + "结尾标记" + `</p></article></body></html>`
	got := extractArticleText([]byte(doc))
	if n := utf8.RuneCountInString(got); n > articleMaxRunes {
		t.Fatalf("extracted %d runes, want <= %d", n, articleMaxRunes)
	}
	if n := utf8.RuneCountInString(got); n != articleMaxRunes {
		t.Fatalf("extracted %d runes, want cap at %d", n, articleMaxRunes)
	}
	if !strings.HasPrefix(got, "开篇标记") {
		t.Fatalf("capped text lost its beginning: %q", got[:40])
	}
	if strings.Contains(got, "结尾标记") {
		t.Fatal("capped text kept content beyond articleMaxRunes")
	}
}

func TestExtractArticleTextUsesRuneCapForCJK(t *testing.T) {
	cjk := strings.Repeat("人工智能日报内容。", 100)
	doc := `<html><body><article><p>` + cjk + `</p></article></body></html>`
	got := extractArticleText([]byte(doc))
	if got != cjk {
		t.Fatalf("CJK article was altered: got %d runes / %d bytes, want %d runes", utf8.RuneCountInString(got), len(got), utf8.RuneCountInString(cjk))
	}
}

func TestReadBoundedArticle(t *testing.T) {
	exact := bytes.Repeat([]byte("x"), articleMaxBytes)
	got, err := readBoundedArticle(bytes.NewReader(exact))
	if err != nil {
		t.Fatalf("readBoundedArticle() error = %v", err)
	}
	if len(got) != articleMaxBytes {
		t.Fatalf("readBoundedArticle() read %d bytes, want %d", len(got), articleMaxBytes)
	}
	oversize := append(append([]byte(nil), exact...), 'x')
	if _, err := readBoundedArticle(bytes.NewReader(oversize)); err == nil {
		t.Fatal("readBoundedArticle() accepted a body over articleMaxBytes")
	}
	small, err := readBoundedArticle(strings.NewReader("small"))
	if err != nil || string(small) != "small" {
		t.Fatalf("readBoundedArticle() = %q, %v; want %q, nil", small, err, "small")
	}
}

func newArticleTestServer() *httptest.Server {
	mux := http.NewServeMux()
	successText := strings.Repeat("A grounded article paragraph with facts, names, and numbers. ", 6)
	successHTML := "<!doctype html><html><body><article><p>" + successText + "</p></article></body></html>"
	mux.HandleFunc("/article", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "bad method", http.StatusMethodNotAllowed)
			return
		}
		if r.Header.Get("User-Agent") != newsUserAgent {
			http.Error(w, "bad user agent", http.StatusBadRequest)
			return
		}
		if !strings.Contains(r.Header.Get("Accept"), "text/html") {
			http.Error(w, "bad accept", http.StatusNotAcceptable)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write([]byte(successHTML))
	})
	mux.HandleFunc("/xhtml", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/xhtml+xml; charset=utf-8")
		_, _ = w.Write([]byte(successHTML))
	})
	mux.HandleFunc("/cjk", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		body := "<html><body><article><p>" + strings.Repeat("人工智能行业报道，包含具体公司、产品与数据。", 12) + "</p></article></body></html>"
		_, _ = w.Write([]byte(body))
	})
	mux.HandleFunc("/latin1", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=ISO-8859-1")
		body := "<html><body><article><p>" + strings.Repeat("Caf\xe9 report: d\xe9j\xe0 vu for na\xefve planners. ", 8) + "</p></article></body></html>"
		_, _ = w.Write([]byte(body))
	})
	mux.HandleFunc("/meta-windows-1252", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html")
		body := "<html><head><meta charset=\"windows-1252\"></head><body><article><p>It\x92s a \x93quoted\x94 choice. " + strings.Repeat("More text for the article body. ", 10) + "</p></article></body></html>"
		_, _ = w.Write([]byte(body))
	})
	mux.HandleFunc("/missing", func(w http.ResponseWriter, r *http.Request) {
		http.NotFound(w, r)
	})
	mux.HandleFunc("/error", func(w http.ResponseWriter, _ *http.Request) {
		http.Error(w, "upstream unavailable", http.StatusInternalServerError)
	})
	mux.HandleFunc("/oversize", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write(bytes.Repeat([]byte("a"), articleMaxBytes+1))
	})
	mux.HandleFunc("/json", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"body":"<p>not html</p>"}`))
	})
	mux.HandleFunc("/plain", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		_, _ = w.Write([]byte(successHTML))
	})
	mux.HandleFunc("/no-content-type", func(w http.ResponseWriter, _ *http.Request) {
		w.Header()["Content-Type"] = []string{}
		_, _ = w.Write([]byte(successHTML))
	})
	mux.HandleFunc("/short", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write([]byte("<html><body><article><p>Too short to use.</p></article></body></html>"))
	})
	mux.HandleFunc("/empty", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
	})
	return httptest.NewServer(mux)
}

func TestFetchArticleTextSuccess(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	got, err := fetchArticleText(context.Background(), client, server.URL+"/article")
	if err != nil {
		t.Fatalf("fetchArticleText() error = %v", err)
	}
	want := strings.TrimSpace(strings.Repeat("A grounded article paragraph with facts, names, and numbers. ", 6))
	if got != want {
		t.Fatalf("fetchArticleText() = %q, want %q", got, want)
	}
}

func TestFetchArticleTextAcceptsXHTML(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	got, err := fetchArticleText(context.Background(), client, server.URL+"/xhtml")
	if err != nil {
		t.Fatalf("fetchArticleText() error = %v", err)
	}
	if !strings.Contains(got, "A grounded article paragraph with facts, names, and numbers.") {
		t.Fatalf("fetchArticleText() returned unexpected text: %q", got)
	}
}

func TestFetchArticleTextDecodesUTF8CJK(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	got, err := fetchArticleText(context.Background(), client, server.URL+"/cjk")
	if err != nil {
		t.Fatalf("fetchArticleText() error = %v", err)
	}
	phrase := "人工智能行业报道，包含具体公司、产品与数据。"
	if !strings.HasPrefix(got, phrase) {
		t.Fatalf("fetchArticleText() lost CJK text: %q", got)
	}
	if !utf8.ValidString(got) || strings.ContainsRune(got, utf8.RuneError) {
		t.Fatalf("fetchArticleText() returned invalid UTF-8: %q", got)
	}
}

func TestFetchArticleTextDecodesLegacyCharset(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}

	got, err := fetchArticleText(context.Background(), client, server.URL+"/latin1")
	if err != nil {
		t.Fatalf("fetchArticleText(/latin1) error = %v", err)
	}
	if !strings.Contains(got, "Café report: déjà vu for naïve planners.") {
		t.Fatalf("legacy header charset not decoded: %q", got)
	}

	got, err = fetchArticleText(context.Background(), client, server.URL+"/meta-windows-1252")
	if err != nil {
		t.Fatalf("fetchArticleText(/meta-windows-1252) error = %v", err)
	}
	if !strings.Contains(got, "It’s a “quoted” choice.") {
		t.Fatalf("meta charset not decoded: %q", got)
	}
}

func TestFetchArticleTextRejectsNon2xx(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	for _, path := range []string{"/missing", "/error"} {
		got, err := fetchArticleText(context.Background(), client, server.URL+path)
		if err == nil {
			t.Fatalf("fetchArticleText(%s) = %q, want error", path, got)
		}
		if !strings.Contains(err.Error(), "status") {
			t.Errorf("fetchArticleText(%s) error = %v, want status error", path, err)
		}
	}
}

func TestFetchArticleTextRejectsOversizeBody(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	got, err := fetchArticleText(context.Background(), client, server.URL+"/oversize")
	if err == nil {
		t.Fatalf("fetchArticleText(/oversize) = %d runes, want error", utf8.RuneCountInString(got))
	}
	if !strings.Contains(err.Error(), "too large") {
		t.Fatalf("fetchArticleText(/oversize) error = %v, want too large", err)
	}
}

func TestFetchArticleTextRejectsNonHTML(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	for _, path := range []string{"/json", "/plain", "/no-content-type"} {
		got, err := fetchArticleText(context.Background(), client, server.URL+path)
		if err == nil {
			t.Fatalf("fetchArticleText(%s) = %q, want error", path, got)
		}
		if !strings.Contains(err.Error(), "content type") {
			t.Errorf("fetchArticleText(%s) error = %v, want content type error", path, err)
		}
	}
}

func TestFetchArticleTextRejectsTooShortText(t *testing.T) {
	server := newArticleTestServer()
	defer server.Close()
	client := &http.Client{Timeout: 5 * time.Second}
	for _, path := range []string{"/short", "/empty"} {
		got, err := fetchArticleText(context.Background(), client, server.URL+path)
		if err == nil {
			t.Fatalf("fetchArticleText(%s) = %q, want error", path, got)
		}
		if !strings.Contains(err.Error(), "too short") {
			t.Errorf("fetchArticleText(%s) error = %v, want too short error", path, err)
		}
	}
}

func TestFetchArticleTextRejectsInvalidURL(t *testing.T) {
	client := &http.Client{Timeout: time.Second}
	for _, rawURL := range []string{
		"",
		"not a url",
		"ftp://127.0.0.1:1/article",
		"file:///etc/passwd",
		"javascript:alert(1)",
		"mailto:news@example.com",
		"//127.0.0.1:1/article",
		"http://",
	} {
		got, err := fetchArticleText(context.Background(), client, rawURL)
		if err == nil {
			t.Errorf("fetchArticleText(%q) = %q, want error", rawURL, got)
		}
	}
}
