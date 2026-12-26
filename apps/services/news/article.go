package main

import (
	"context"
	"errors"
	"fmt"
	"html"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"
)

const (
	maxArticleBytes          = 2 << 20
	maxArticleWeight         = 6000
	minArticleWeight         = 180
	minArticleParagraphRunes = 12
	minTakeFallbackRunes     = 60
)

var (
	articleScopePatterns = []*regexp.Regexp{
		regexp.MustCompile(`(?is)<article\b[^>]*>(.*?)</article>`),
		regexp.MustCompile(`(?is)<main\b[^>]*>(.*?)</main>`),
	}
	articleDropPatterns = func() []*regexp.Regexp {
		tags := []string{"script", "style", "noscript", "svg", "template", "iframe", "nav", "header", "footer", "aside", "form"}
		patterns := make([]*regexp.Regexp, 0, len(tags)+1)
		patterns = append(patterns, regexp.MustCompile(`(?s)<!--.*?-->`))
		for _, tag := range tags {
			patterns = append(patterns, regexp.MustCompile(`(?is)<`+tag+`\b[^>]*>.*?</`+tag+`>`))
		}
		return patterns
	}()
	paragraphPattern = regexp.MustCompile(`(?is)<p\b[^>]*>(.*?)</p>`)
	tagPattern       = regexp.MustCompile(`(?s)<[^>]*>`)
)

// fetchArticleText 下载资讯原文并抽取正文；失败时由调用方回退到标题与摘要。
func fetchArticleText(ctx context.Context, client *http.Client, rawURL string) (string, error) {
	parsed, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil || parsed.Host == "" || (parsed.Scheme != "http" && parsed.Scheme != "https") {
		return "", errors.New("invalid article url")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, parsed.String(), nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("User-Agent", newsUserAgent)
	req.Header.Set("Accept", "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5")

	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("article http %d", resp.StatusCode)
	}
	if contentType := strings.ToLower(resp.Header.Get("Content-Type")); contentType != "" &&
		!strings.Contains(contentType, "html") && !strings.Contains(contentType, "xml") {
		return "", fmt.Errorf("article content type %s", contentType)
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxArticleBytes+1))
	if err != nil {
		return "", err
	}
	if len(body) > maxArticleBytes {
		return "", errors.New("article too large")
	}
	text := extractArticleText(string(body))
	if text == "" {
		return "", errors.New("article text unavailable")
	}
	return text, nil
}

// extractArticleText 从 HTML 中抽取正文段落并按约 6000 英文 / 3000 中文字符截断。
func extractArticleText(raw string) string {
	if strings.TrimSpace(raw) == "" {
		return ""
	}
	scope := raw
	for _, pattern := range articleScopePatterns {
		if match := pattern.FindStringSubmatch(raw); match != nil && utf8.RuneCountInString(match[1]) > 200 {
			scope = match[1]
			break
		}
	}
	for _, pattern := range articleDropPatterns {
		scope = pattern.ReplaceAllString(scope, " ")
	}
	matches := paragraphPattern.FindAllStringSubmatch(scope, -1)
	paragraphs := make([]string, 0, len(matches))
	for _, match := range matches {
		text := cleanHTMLFragment(match[1])
		if utf8.RuneCountInString(text) >= minArticleParagraphRunes {
			paragraphs = append(paragraphs, text)
		}
	}
	text := strings.Join(paragraphs, "\n")
	if articleWeight(text) < minArticleWeight {
		return ""
	}
	return capArticleWeight(text, maxArticleWeight)
}

func cleanHTMLFragment(fragment string) string {
	stripped := tagPattern.ReplaceAllString(fragment, " ")
	decoded := html.UnescapeString(stripped)
	decoded = strings.ToValidUTF8(decoded, "")
	return strings.Join(strings.Fields(decoded), " ")
}

// articleWeight 给中文汉字按 2、其他字符按 1 计权，让 6000 权重约等于
// 6000 英文字符或 3000 中文字符。
func articleWeight(text string) int {
	weight := 0
	for _, r := range text {
		if unicode.Is(unicode.Han, r) {
			weight += 2
		} else {
			weight++
		}
	}
	return weight
}

func capArticleWeight(text string, maxWeight int) string {
	if maxWeight <= 0 || articleWeight(text) <= maxWeight {
		return text
	}
	weight := 0
	var builder strings.Builder
	for _, r := range text {
		cost := 1
		if unicode.Is(unicode.Han, r) {
			cost = 2
		}
		if weight+cost > maxWeight {
			break
		}
		builder.WriteRune(r)
		weight += cost
	}
	return strings.TrimSpace(builder.String())
}

func takeFallbackText(item NewsItem) string {
	parts := make([]string, 0, 4)
	seen := make(map[string]bool, 4)
	for _, value := range []string{takeTitleZh(item), takeTitleEn(item), takeSummaryZh(item), takeSummaryEn(item)} {
		value = strings.TrimSpace(value)
		if value == "" || seen[value] {
			continue
		}
		seen[value] = true
		parts = append(parts, value)
	}
	return strings.Join(parts, "\n")
}

func takeFallbackEligible(item NewsItem) bool {
	if takeTitleZh(item) == "" && takeTitleEn(item) == "" {
		return false
	}
	if takeSummaryZh(item) == "" && takeSummaryEn(item) == "" {
		return false
	}
	return utf8.RuneCountInString(takeFallbackText(item)) >= minTakeFallbackRunes
}
