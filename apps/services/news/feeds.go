package main

import (
	"bytes"
	"context"
	"crypto/sha1"
	"encoding/hex"
	"encoding/xml"
	"errors"
	"fmt"
	"html"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

const (
	maxFeedBytes         = 2 << 20
	maxItemsPerFeed      = 40
	maxTitleRunes        = 160
	maxSummaryRunes      = 220
	feedFetchConcurrency = 4
	newsUserAgent        = "maxzhang-news/1.0 (+https://maxzhang.site)"
)

// Feed 描述一个公开 RSS/Atom 资讯源。
type Feed struct {
	ID       string
	Name     string
	URL      string
	Language string
	// RequireTopic 为 true 时只保留标题或摘要命中 AI 主题的条目，适合综合类资讯源。
	RequireTopic bool
}

// defaultFeeds 只收录经过验证、无需鉴权的公开 RSS/Atom 源。
var defaultFeeds = []Feed{
	{ID: "openai", Name: "OpenAI News", URL: "https://openai.com/news/rss.xml", Language: "en"},
	{ID: "deepmind", Name: "Google DeepMind", URL: "https://deepmind.google/blog/rss.xml", Language: "en"},
	{ID: "google-ai", Name: "Google AI", URL: "https://blog.google/technology/ai/rss/", Language: "en"},
	{ID: "huggingface", Name: "Hugging Face", URL: "https://huggingface.co/blog/feed.xml", Language: "en"},
	{ID: "techcrunch-ai", Name: "TechCrunch AI", URL: "https://techcrunch.com/category/artificial-intelligence/feed/", Language: "en"},
	{ID: "theverge-ai", Name: "The Verge AI", URL: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", Language: "en"},
	{ID: "mittr-ai", Name: "MIT Technology Review", URL: "https://www.technologyreview.com/topic/artificial-intelligence/feed/", Language: "en"},
	{ID: "ars-ai", Name: "Ars Technica AI", URL: "https://arstechnica.com/ai/feed/", Language: "en"},
	{ID: "techcrunch-robotics", Name: "TechCrunch Robotics", URL: "https://techcrunch.com/category/robotics/feed/", Language: "en"},
	{ID: "ieee-robotics", Name: "IEEE Spectrum Robotics", URL: "https://spectrum.ieee.org/feeds/topic/robotics.rss", Language: "en"},
	{ID: "qbitai", Name: "量子位", URL: "https://www.qbitai.com/feed", Language: "zh"},

	// AI 从业者、研究者与产品/设计写作者。
	{ID: "simonwillison", Name: "Simon Willison", URL: "https://simonwillison.net/atom/everything/", Language: "en"},
	{ID: "karpathy", Name: "Karpathy", URL: "https://karpathy.bearblog.dev/feed/", Language: "en"},
	{ID: "latent-space", Name: "Latent Space", URL: "https://www.latent.space/feed", Language: "en"},
	{ID: "one-useful-thing", Name: "One Useful Thing", URL: "https://www.oneusefulthing.org/feed", Language: "en"},
	{ID: "import-ai", Name: "Import AI", URL: "https://importai.substack.com/feed", Language: "en"},
	{ID: "interconnects", Name: "Interconnects", URL: "https://www.interconnects.ai/feed", Language: "en"},
	{ID: "understanding-ai", Name: "Understanding AI", URL: "https://www.understandingai.org/feed", Language: "en"},
	{ID: "baoyu", Name: "宝玉的分享", URL: "https://baoyu.io/feed.xml", Language: "zh"},

	// 产品、设计与科技内幕：综合类源启用 AI 主题过滤。
	{ID: "lennys-newsletter", Name: "Lenny's Newsletter", URL: "https://www.lennysnewsletter.com/feed", Language: "en", RequireTopic: true},
	{ID: "platformer", Name: "Platformer", URL: "https://www.platformer.news/feed", Language: "en", RequireTopic: true},
	{ID: "big-technology", Name: "Big Technology", URL: "https://www.bigtechnology.com/feed", Language: "en", RequireTopic: true},
	{ID: "404-media", Name: "404 Media", URL: "https://www.404media.co/rss/", Language: "en", RequireTopic: true},
	{ID: "techmeme", Name: "Techmeme", URL: "https://www.techmeme.com/feed.xml", Language: "en", RequireTopic: true},
	{ID: "the-decoder", Name: "The Decoder", URL: "https://the-decoder.com/feed/", Language: "en"},
	{ID: "wired-ai", Name: "Wired AI", URL: "https://www.wired.com/feed/tag/ai/latest/rss", Language: "en"},
	{ID: "hacker-news-ai", Name: "Hacker News AI", URL: "https://hnrss.org/newest?q=AI", Language: "en"},
	{ID: "sspai", Name: "少数派", URL: "https://sspai.com/feed", Language: "zh", RequireTopic: true},
	{ID: "ifanr", Name: "爱范儿", URL: "https://www.ifanr.com/feed", Language: "zh", RequireTopic: true},
}

type feedLink struct {
	Href string
	Rel  string
	Type string
}

type rawFeedItem struct {
	Title       string
	Links       []feedLink
	ID          string
	Description string
	Summary     string
	Content     string
	Published   string
	Updated     string
	PubDate     string
	Date        string
}

func fetchFeed(ctx context.Context, client *http.Client, feed Feed, now time.Time) ([]NewsItem, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, feed.URL, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", newsUserAgent)
	req.Header.Set("Accept", "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, */*;q=0.5")

	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("http status %d", resp.StatusCode)
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxFeedBytes+1))
	if err != nil {
		return nil, err
	}
	if len(body) > maxFeedBytes {
		return nil, errors.New("feed body too large")
	}

	raws, err := parseFeed(body, maxItemsPerFeed)
	if err != nil {
		return nil, err
	}
	base, err := url.Parse(feed.URL)
	if err != nil {
		return nil, err
	}

	items := make([]NewsItem, 0, len(raws))
	seen := make(map[string]bool, len(raws))
	filteredOut := 0
	for _, raw := range raws {
		title := cleanText(raw.Title, maxTitleRunes)
		if title == "" {
			continue
		}
		link := chooseLink(raw, base)
		if link == "" {
			continue
		}
		published, ok := firstFeedTime(raw.Published, raw.PubDate, raw.Updated, raw.Date)
		if !ok {
			continue
		}
		// 个别源会带未来时间，超过两天的条目通常是时区/模板错误。
		if published.After(now.Add(48 * time.Hour)) {
			continue
		}
		id := newsItemID(link)
		if seen[id] {
			continue
		}
		seen[id] = true
		summary := cleanText(firstNonEmpty(raw.Description, raw.Summary, raw.Content), maxSummaryRunes)
		if feed.RequireTopic && !matchesNewsTopic(title+" "+summary) {
			filteredOut++
			continue
		}
		items = append(items, NewsItem{
			ID:          id,
			Title:       title,
			URL:         link,
			Source:      feed.Name,
			SourceID:    feed.ID,
			Category:    classifyNews(title, summary),
			Summary:     summary,
			PublishedAt: published.UTC(),
			Language:    feed.Language,
		})
	}
	if len(items) == 0 {
		// 综合类源当天没有命中 AI 主题的条目属于正常情况，不记为抓取失败。
		if filteredOut > 0 {
			return nil, nil
		}
		return nil, errors.New("no usable items")
	}
	return items, nil
}

func parseFeed(data []byte, maxItems int) ([]rawFeedItem, error) {
	dec := xml.NewDecoder(bytes.NewReader(data))
	dec.Strict = false

	items := make([]rawFeedItem, 0, 16)
	sawFeed := false
	for {
		tok, err := dec.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		start, ok := tok.(xml.StartElement)
		if !ok {
			continue
		}
		switch strings.ToLower(start.Name.Local) {
		case "rss", "feed", "rdf":
			sawFeed = true
		case "item", "entry":
			item, err := decodeFeedItem(dec, start)
			if err != nil {
				return nil, err
			}
			items = append(items, item)
			if maxItems > 0 && len(items) >= maxItems {
				return items, nil
			}
		}
	}
	if len(items) == 0 {
		if !sawFeed {
			return nil, errors.New("response is not an RSS/Atom feed")
		}
		return nil, errors.New("feed has no items")
	}
	return items, nil
}

func decodeFeedItem(dec *xml.Decoder, start xml.StartElement) (rawFeedItem, error) {
	var item rawFeedItem
	for {
		tok, err := dec.Token()
		if err != nil {
			return item, err
		}
		switch t := tok.(type) {
		case xml.StartElement:
			local := strings.ToLower(t.Name.Local)
			switch local {
			case "title":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				item.Title = text
			case "link":
				href := attrValue(t.Attr, "href")
				if href != "" {
					item.Links = append(item.Links, feedLink{
						Href: href,
						Rel:  attrValue(t.Attr, "rel"),
						Type: attrValue(t.Attr, "type"),
					})
					if err := skipElement(dec); err != nil {
						return item, err
					}
				} else {
					text, err := readElementText(dec)
					if err != nil {
						return item, err
					}
					item.Links = append(item.Links, feedLink{Href: strings.TrimSpace(text)})
				}
			case "guid", "id":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				if item.ID == "" {
					item.ID = strings.TrimSpace(text)
				}
			case "description":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				if item.Description == "" {
					item.Description = text
				}
			case "summary":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				if item.Summary == "" {
					item.Summary = text
				}
			case "content", "encoded":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				if item.Content == "" {
					item.Content = text
				}
			case "published":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				item.Published = strings.TrimSpace(text)
			case "updated":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				item.Updated = strings.TrimSpace(text)
			case "pubdate":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				item.PubDate = strings.TrimSpace(text)
			case "date":
				text, err := readElementText(dec)
				if err != nil {
					return item, err
				}
				item.Date = strings.TrimSpace(text)
			default:
				if err := skipElement(dec); err != nil {
					return item, err
				}
			}
		case xml.EndElement:
			if strings.EqualFold(t.Name.Local, start.Name.Local) {
				return item, nil
			}
		}
	}
}

func readElementText(dec *xml.Decoder) (string, error) {
	var b strings.Builder
	depth := 1
	for {
		tok, err := dec.Token()
		if err != nil {
			return b.String(), err
		}
		switch t := tok.(type) {
		case xml.StartElement:
			depth++
		case xml.EndElement:
			depth--
			if depth == 0 {
				return b.String(), nil
			}
		case xml.CharData:
			b.Write(t)
		}
	}
}

func skipElement(dec *xml.Decoder) error {
	depth := 1
	for depth > 0 {
		tok, err := dec.Token()
		if err != nil {
			return err
		}
		switch tok.(type) {
		case xml.StartElement:
			depth++
		case xml.EndElement:
			depth--
		}
	}
	return nil
}

func attrValue(attrs []xml.Attr, local string) string {
	for _, attr := range attrs {
		if strings.EqualFold(attr.Name.Local, local) {
			return strings.TrimSpace(attr.Value)
		}
	}
	return ""
}

func chooseLink(item rawFeedItem, base *url.URL) string {
	best := ""
	for _, link := range item.Links {
		rel := strings.ToLower(strings.TrimSpace(link.Rel))
		if rel != "" && rel != "alternate" {
			continue
		}
		href := normalizeLink(link.Href, base)
		if href == "" {
			continue
		}
		if rel == "alternate" {
			return href
		}
		if best == "" {
			best = href
		}
	}
	if best != "" {
		return best
	}
	for _, link := range item.Links {
		if href := normalizeLink(link.Href, base); href != "" {
			return href
		}
	}
	return normalizeLink(item.ID, base)
}

func normalizeLink(raw string, base *url.URL) string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return ""
	}
	u, err := url.Parse(raw)
	if err != nil {
		return ""
	}
	if base != nil {
		u = base.ResolveReference(u)
	}
	u.Scheme = strings.ToLower(u.Scheme)
	if (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return ""
	}
	u.Fragment = ""
	query := u.Query()
	for key := range query {
		lower := strings.ToLower(key)
		if strings.HasPrefix(lower, "utm_") || lower == "fbclid" || lower == "gclid" || lower == "mc_cid" || lower == "mc_eid" || lower == "igshid" {
			query.Del(key)
		}
	}
	u.RawQuery = query.Encode()
	return u.String()
}

func newsItemID(link string) string {
	sum := sha1.Sum([]byte(link))
	return hex.EncodeToString(sum[:])
}

var feedTimeLayouts = []string{
	time.RFC3339Nano,
	time.RFC3339,
	time.RFC1123Z,
	time.RFC1123,
	time.RFC822Z,
	time.RFC822,
	time.RFC850,
	"Mon, 2 Jan 2006 15:04:05 MST",
	"Mon, 2 Jan 2006 15:04:05 -0700",
	"2006-01-02T15:04:05Z07:00",
	"2006-01-02 15:04:05 -0700",
	"2006-01-02 15:04:05",
	"2006-01-02",
}

func firstFeedTime(values ...string) (time.Time, bool) {
	for _, value := range values {
		value = strings.TrimSpace(value)
		if value == "" {
			continue
		}
		for _, layout := range feedTimeLayouts {
			if parsed, err := time.Parse(layout, value); err == nil {
				return parsed, true
			}
		}
	}
	return time.Time{}, false
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if strings.TrimSpace(value) != "" {
			return value
		}
	}
	return ""
}

func cleanText(value string, maxRunes int) string {
	if strings.TrimSpace(value) == "" {
		return ""
	}
	value = html.UnescapeString(value)
	value = stripHTML(value)

	var b strings.Builder
	pendingSpace := false
	for _, r := range value {
		if unicode.IsSpace(r) || unicode.Is(unicode.Cf, r) || r == 0x200b || r == 0xfeff {
			pendingSpace = b.Len() > 0
			continue
		}
		if unicode.IsControl(r) {
			continue
		}
		if pendingSpace {
			b.WriteByte(' ')
			pendingSpace = false
		}
		b.WriteRune(r)
	}
	text := strings.TrimSpace(b.String())
	if maxRunes > 0 && utf8.RuneCountInString(text) > maxRunes {
		runes := []rune(text)
		text = strings.TrimSpace(string(runes[:maxRunes])) + "…"
	}
	return text
}

func stripHTML(value string) string {
	var b strings.Builder
	inTag := false
	for i := 0; i < len(value); i++ {
		c := value[i]
		if !inTag && c == '<' && i+1 < len(value) {
			next := value[i+1]
			if next == '/' || next == '!' || next == '?' || (next >= 'A' && next <= 'Z') || (next >= 'a' && next <= 'z') {
				inTag = true
				continue
			}
		}
		if inTag {
			if c == '>' {
				inTag = false
			}
			continue
		}
		b.WriteByte(c)
	}
	return b.String()
}

type newsKeyword struct {
	term   string
	weight int
}

var categoryKeywords = map[string][]newsKeyword{
	"embodied": {
		{"robot", 4}, {"robots", 4}, {"robotics", 5}, {"humanoid", 5}, {"humanoids", 5}, {"embodied", 5},
		{"cobot", 4}, {"cobots", 4}, {"waymo", 3}, {"self-driving", 3}, {"autonomous driving", 3},
		{"optimus", 4}, {"physical ai", 4}, {"drone", 2},
		{"机器人", 4}, {"具身", 5}, {"人形", 5}, {"机器狗", 4}, {"机械臂", 3}, {"自动驾驶", 3}, {"无人机", 2},
	},
	"models": {
		{"model", 1}, {"models", 2}, {"llm", 2}, {"gpt", 3}, {"claude", 3}, {"gemini", 3},
		{"llama", 3}, {"qwen", 3}, {"deepseek", 3}, {"mistral", 3}, {"grok", 3}, {"o1", 2}, {"o3", 2}, {"o4", 2},
		{"weights", 3}, {"benchmark", 2}, {"reasoning", 2}, {"multimodal", 2}, {"fine-tuning", 2}, {"foundation model", 3},
		{"模型", 2}, {"大模型", 3}, {"推理", 2}, {"训练", 2}, {"多模态", 2},
	},
	"tools": {
		{"tool", 2}, {"tools", 2}, {"sdk", 3}, {"api", 2}, {"cli", 3}, {"copilot", 3}, {"agent", 2}, {"agents", 2},
		{"framework", 2}, {"open source", 2}, {"open-source", 2}, {"plugin", 2}, {"extension", 1}, {"developer", 1},
		{"coding", 2}, {"ide", 2}, {"codex", 2}, {"cursor", 2}, {"playground", 1}, {"studio", 1},
		{"工具", 3}, {"开源", 3}, {"插件", 3}, {"编程", 2}, {"代码", 1}, {"智能体", 2}, {"工作流", 1},
	},
	"industry": {
		{"funding", 3}, {"raises", 2}, {"raised", 2}, {"valuation", 3}, {"acquisition", 3}, {"acquire", 2}, {"merger", 3},
		{"ipo", 3}, {"lawsuit", 3}, {"sues", 3}, {"court", 2}, {"settlement", 2}, {"regulation", 2}, {"regulator", 2},
		{"policy", 2}, {"chip", 2}, {"nvidia", 2}, {"data center", 2}, {"partnership", 2}, {"revenue", 2},
		{"layoff", 2}, {"billion", 2}, {"investment", 2}, {"deal", 1},
		{"融资", 3}, {"收购", 3}, {"估值", 3}, {"诉讼", 3}, {"监管", 2}, {"政策", 2}, {"芯片", 2}, {"财报", 2}, {"裁员", 2}, {"投资", 2},
	},
}

var categoryOrder = []string{"embodied", "models", "tools", "industry"}

// topicKeywords 用于综合类资讯源的 AI 主题过滤；英文短词按整词边界匹配，
// 避免 "ai" 误命中 "said"、"email" 等单词。
var topicKeywords = []string{
	"ai", "agi", "artificial intelligence", "machine learning", "deep learning", "neural",
	"llm", "llms", "gpt", "gpts", "openai", "anthropic", "claude", "gemini", "deepseek",
	"qwen", "llama", "mistral", "copilot", "grok", "agent", "agents", "agentic",
	"robot", "robots", "robotics", "humanoid", "humanoids", "nvidia", "gpu", "gpus",
	"chip", "chips", "model", "models", "startup", "startups", "transformer", "transformers",
	"chatbot", "chatbots", "generative", "inference", "fine-tuning", "multimodal",
	"人工智能", "生成式", "大模型", "模型", "机器学习", "深度学习", "神经网络",
	"智能体", "机器人", "具身", "算力", "芯片", "英伟达", "多模态", "自动驾驶",
}

func matchesNewsTopic(text string) bool {
	text = strings.ToLower(text)
	if strings.TrimSpace(text) == "" {
		return false
	}
	for _, keyword := range topicKeywords {
		if countKeyword(text, keyword) > 0 {
			return true
		}
	}
	return false
}

func classifyNews(title, summary string) string {
	text := strings.ToLower(title + " " + summary)
	best := "industry"
	bestScore := 0
	for _, category := range categoryOrder {
		score := 0
		for _, keyword := range categoryKeywords[category] {
			score += keyword.weight * countKeyword(text, keyword.term)
		}
		if score > bestScore {
			bestScore = score
			best = category
		}
	}
	return best
}

func countKeyword(text, keyword string) int {
	if keyword == "" {
		return 0
	}
	ascii := true
	for _, r := range keyword {
		if r > unicode.MaxASCII {
			ascii = false
			break
		}
	}
	if !ascii {
		return strings.Count(text, keyword)
	}
	count := 0
	offset := 0
	for {
		index := strings.Index(text[offset:], keyword)
		if index < 0 {
			return count
		}
		start := offset + index
		end := start + len(keyword)
		leftOK := start == 0 || !isWordByte(text[start-1])
		rightOK := end == len(text) || !isWordByte(text[end])
		if leftOK && rightOK {
			count++
		}
		offset = end
	}
}

func isWordByte(b byte) bool {
	return (b >= 'a' && b <= 'z') || (b >= 'A' && b <= 'Z') || (b >= '0' && b <= '9') || b == '_'
}
