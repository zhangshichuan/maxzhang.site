package main

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"net/url"
	"strings"
	"unicode"
	"unicode/utf8"

	"golang.org/x/net/html"
	"golang.org/x/net/html/charset"
)

const (
	articleMaxBytes = 512 << 10
	articleMaxRunes = 1600
	articleMinRunes = 200
)

const articleAcceptHeader = "text/html, application/xhtml+xml;q=0.9, */*;q=0.1"

// articleStripTags 是正文提取时整棵跳过的非正文标签。
var articleStripTags = map[string]bool{
	"script":   true,
	"style":    true,
	"nav":      true,
	"header":   true,
	"footer":   true,
	"aside":    true,
	"form":     true,
	"noscript": true,
	"svg":      true,
	"template": true,
}

// articleBlockTags 在提取时产生段落边界，避免相邻块级文本粘连。
var articleBlockTags = map[string]bool{
	"address":    true,
	"article":    true,
	"blockquote": true,
	"br":         true,
	"dd":         true,
	"details":    true,
	"div":        true,
	"dl":         true,
	"dt":         true,
	"figcaption": true,
	"figure":     true,
	"h1":         true,
	"h2":         true,
	"h3":         true,
	"h4":         true,
	"h5":         true,
	"h6":         true,
	"hr":         true,
	"li":         true,
	"main":       true,
	"ol":         true,
	"p":          true,
	"pre":        true,
	"section":    true,
	"summary":    true,
	"table":      true,
	"tbody":      true,
	"td":         true,
	"tfoot":      true,
	"th":         true,
	"thead":      true,
	"tr":         true,
	"ul":         true,
}

// extractArticleText 从 HTML 正文里提取可读文本，优先 article/main，其次 body，
// 结果最多保留 articleMaxRunes 个 rune。
func extractArticleText(body []byte) string {
	doc, err := html.Parse(bytes.NewReader(body))
	if err != nil {
		return ""
	}
	for _, tag := range []string{"article", "main"} {
		root := findArticleElement(doc, tag)
		if root == nil {
			continue
		}
		if text := extractArticleNodeText(root); utf8.RuneCountInString(text) >= articleMinRunes {
			return capArticleRunes(text)
		}
	}
	root := findArticleElement(doc, "body")
	if root == nil {
		root = doc
	}
	return capArticleRunes(extractArticleNodeText(root))
}

func findArticleElement(node *html.Node, tag string) *html.Node {
	if node.Type == html.ElementNode {
		name := strings.ToLower(node.Data)
		if name == tag {
			return node
		}
		if articleStripTags[name] {
			return nil
		}
	}
	for child := node.FirstChild; child != nil; child = child.NextSibling {
		if found := findArticleElement(child, tag); found != nil {
			return found
		}
	}
	return nil
}

func extractArticleNodeText(root *html.Node) string {
	collector := &articleTextCollector{}
	collector.walk(root)
	return collector.text()
}

type articleTextCollector struct {
	b            strings.Builder
	pendingSpace bool
}

func (c *articleTextCollector) walk(node *html.Node) {
	switch node.Type {
	case html.TextNode:
		c.writeText(node.Data)
		return
	case html.ElementNode:
		name := strings.ToLower(node.Data)
		if articleStripTags[name] {
			return
		}
		block := articleBlockTags[name]
		if block {
			c.boundary()
		}
		for child := node.FirstChild; child != nil; child = child.NextSibling {
			c.walk(child)
		}
		if block {
			c.boundary()
		}
		return
	}
	for child := node.FirstChild; child != nil; child = child.NextSibling {
		c.walk(child)
	}
}

func (c *articleTextCollector) boundary() {
	if c.b.Len() > 0 {
		c.pendingSpace = true
	}
}

func (c *articleTextCollector) writeText(value string) {
	for _, r := range value {
		if unicode.IsSpace(r) || unicode.IsControl(r) || unicode.Is(unicode.Cf, r) || r == 0x200b || r == 0xfeff {
			if c.b.Len() > 0 {
				c.pendingSpace = true
			}
			continue
		}
		if c.pendingSpace {
			c.b.WriteByte(' ')
			c.pendingSpace = false
		}
		c.b.WriteRune(r)
	}
}

func (c *articleTextCollector) text() string {
	return strings.TrimSpace(c.b.String())
}

func capArticleRunes(text string) string {
	if utf8.RuneCountInString(text) <= articleMaxRunes {
		return text
	}
	runes := []rune(text)
	return strings.TrimSpace(string(runes[:articleMaxRunes]))
}

// fetchArticleText 抓取一个公开 HTML 页面并返回其正文摘录。
// 调用方负责超时、重定向与私有地址限制。
func fetchArticleText(ctx context.Context, client *http.Client, rawURL string) (string, error) {
	parsed, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil || parsed.Host == "" {
		return "", errors.New("invalid article url")
	}
	scheme := strings.ToLower(parsed.Scheme)
	if scheme != "http" && scheme != "https" {
		return "", fmt.Errorf("unsupported article url scheme %q", parsed.Scheme)
	}
	parsed.Scheme = scheme

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, parsed.String(), nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("User-Agent", newsUserAgent)
	req.Header.Set("Accept", articleAcceptHeader)

	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("article status %d", resp.StatusCode)
	}

	contentType := resp.Header.Get("Content-Type")
	mediaType, _, err := mime.ParseMediaType(contentType)
	if err != nil {
		return "", fmt.Errorf("unsupported article content type %q", contentType)
	}
	switch strings.ToLower(mediaType) {
	case "text/html", "application/xhtml+xml":
	default:
		return "", fmt.Errorf("unsupported article content type %q", mediaType)
	}

	body, err := readBoundedArticle(resp.Body)
	if err != nil {
		return "", err
	}
	decoded, err := decodeArticleBody(body, contentType)
	if err != nil {
		return "", err
	}
	text := extractArticleText(decoded)
	if utf8.RuneCountInString(text) < articleMinRunes {
		return "", errors.New("article text too short")
	}
	return text, nil
}

func readBoundedArticle(r io.Reader) ([]byte, error) {
	body, err := io.ReadAll(io.LimitReader(r, articleMaxBytes+1))
	if err != nil {
		return nil, err
	}
	if len(body) > articleMaxBytes {
		return nil, errors.New("article body too large")
	}
	return body, nil
}

func decodeArticleBody(body []byte, contentType string) ([]byte, error) {
	if len(body) == 0 {
		return nil, nil
	}
	reader, err := charset.NewReader(bytes.NewReader(body), contentType)
	if err != nil {
		return nil, err
	}
	return io.ReadAll(reader)
}
