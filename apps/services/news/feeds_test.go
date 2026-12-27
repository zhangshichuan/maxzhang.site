package main

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"path/filepath"
	"testing"
	"time"
)

func TestDefaultFeedsRegistry(t *testing.T) {
	seenID := make(map[string]bool, len(defaultFeeds))
	seenName := make(map[string]bool, len(defaultFeeds))
	seenURL := make(map[string]bool, len(defaultFeeds))
	byID := make(map[string]Feed, len(defaultFeeds))
	for _, feed := range defaultFeeds {
		if feed.ID == "" || feed.Name == "" || feed.URL == "" {
			t.Fatalf("feed has empty required field: %+v", feed)
		}
		if seenID[feed.ID] {
			t.Fatalf("duplicate feed id %q", feed.ID)
		}
		if seenName[feed.Name] {
			t.Fatalf("duplicate feed name %q", feed.Name)
		}
		if seenURL[feed.URL] {
			t.Fatalf("duplicate feed url %q", feed.URL)
		}
		parsed, err := url.Parse(feed.URL)
		if err != nil || parsed.Scheme != "https" || parsed.Host == "" {
			t.Fatalf("feed %s must use a valid https URL, got %q (err=%v)", feed.ID, feed.URL, err)
		}
		if feed.Language != "en" && feed.Language != "zh" {
			t.Fatalf("feed %s has unexpected language %q", feed.ID, feed.Language)
		}
		seenID[feed.ID] = true
		seenName[feed.Name] = true
		seenURL[feed.URL] = true
		byID[feed.ID] = feed
	}

	if len(defaultFeeds) != 29 {
		t.Fatalf("expected 29 default feeds (11 existing + 18 verified), got %d", len(defaultFeeds))
	}

	existing := []Feed{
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
	}
	for _, want := range existing {
		got, ok := byID[want.ID]
		if !ok {
			t.Fatalf("existing feed %q missing from defaultFeeds", want.ID)
		}
		if got != want {
			t.Fatalf("existing feed %q = %+v, want %+v", want.ID, got, want)
		}
	}

	added := []Feed{
		{ID: "simonwillison", Name: "Simon Willison", URL: "https://simonwillison.net/atom/everything/", Language: "en"},
		{ID: "karpathy", Name: "Karpathy", URL: "https://karpathy.bearblog.dev/feed/", Language: "en"},
		{ID: "latent-space", Name: "Latent Space", URL: "https://www.latent.space/feed", Language: "en"},
		{ID: "one-useful-thing", Name: "One Useful Thing", URL: "https://www.oneusefulthing.org/feed", Language: "en"},
		{ID: "import-ai", Name: "Import AI", URL: "https://importai.substack.com/feed", Language: "en"},
		{ID: "interconnects", Name: "Interconnects", URL: "https://www.interconnects.ai/feed", Language: "en"},
		{ID: "understanding-ai", Name: "Understanding AI", URL: "https://www.understandingai.org/feed", Language: "en"},
		{ID: "baoyu", Name: "宝玉的分享", URL: "https://baoyu.io/feed.xml", Language: "zh"},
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
	for _, want := range added {
		got, ok := byID[want.ID]
		if !ok {
			t.Fatalf("added feed %q missing from defaultFeeds", want.ID)
		}
		if got != want {
			t.Fatalf("added feed %q = %+v, want %+v", want.ID, got, want)
		}
	}

	// 只有综合类资讯源启用主题过滤，AI 垂直源保持不过滤。
	generalOutlets := map[string]bool{
		"lennys-newsletter": true,
		"platformer":        true,
		"big-technology":    true,
		"404-media":         true,
		"techmeme":          true,
		"sspai":             true,
		"ifanr":             true,
	}
	for _, feed := range defaultFeeds {
		if feed.RequireTopic != generalOutlets[feed.ID] {
			t.Fatalf("feed %s RequireTopic=%v, want %v", feed.ID, feed.RequireTopic, generalOutlets[feed.ID])
		}
	}
}

func TestMatchesNewsTopic(t *testing.T) {
	positives := []string{
		"OpenAI releases GPT-5 model with stronger reasoning",
		"Anthropic ships agentic coding tools for Claude",
		"DeepSeek and Qwen push open-weight LLMs",
		"Google Gemini update arrives",
		"Meta Llama license changes explained",
		"Mistral raises a new round",
		"GitHub Copilot gets a new agent mode",
		"Nvidia GPU demand lifts data center spending",
		"AI chip export rules tighten",
		"New machine learning benchmark for robotics",
		"Humanoid robots enter factories",
		"Neural network inference costs fall",
		"Startups race to build AI browsers",
		"Google's new artificial intelligence model ships",
		"AI-powered search arrives",
		"OpenAI 发布新模型",
		"国产大模型发布新版本",
		"智能体平台开放测试",
		"具身机器人进入工厂",
		"算力租赁需求增长",
		"英伟达财报超预期",
		"芯片出口新规落地",
		"人工智能监管框架更新",
	}
	for _, text := range positives {
		if !matchesNewsTopic(text) {
			t.Errorf("matchesNewsTopic(%q) = false, want true", text)
		}
	}

	negatives := []string{
		"",
		"   ",
		"He said the email arrived on time",
		"The chair repair shop opens this weekend",
		"Daily briefing for retail investors",
		"Airmail service restored after storm",
		"Weather forecast: rainfall expected tonight",
		"More details are available online",
		"周末天气晴朗，适合出游",
		"今日菜谱分享：红烧肉的做法",
	}
	for _, text := range negatives {
		if matchesNewsTopic(text) {
			t.Errorf("matchesNewsTopic(%q) = true, want false", text)
		}
	}

	// 大小写不敏感与整词边界。
	if !matchesNewsTopic("OPENAI") || !matchesNewsTopic("ARTIFICIAL INTELLIGENCE") || !matchesNewsTopic("ai") {
		t.Fatal("matchesNewsTopic should be case-insensitive")
	}
	for _, falsePositive := range []string{"said", "email", "chair", "daily", "airmail", "wait", "again", "detail"} {
		if matchesNewsTopic(falsePositive) {
			t.Errorf("word %q must not match the ai keyword", falsePositive)
		}
	}
}

const mixedTopicFeedFixture = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>General Outlet</title>
<item>
  <title>OpenAI ships a new agent toolkit</title>
  <link>https://example.com/ai-toolkit</link>
  <description>Developer tools for coding agents.</description>
  <pubDate>Thu, 17 Dec 2026 12:00:00 GMT</pubDate>
</item>
<item>
  <title>City council approves new parking rules</title>
  <link>https://example.com/parking</link>
  <description>Local residents said the email notice arrived late.</description>
  <pubDate>Thu, 17 Dec 2026 11:00:00 GMT</pubDate>
</item>
<item>
  <title>Weekly design roundup</title>
  <link>https://example.com/design</link>
  <description>How teams use machine learning in product design.</description>
  <pubDate>Thu, 17 Dec 2026 10:00:00 GMT</pubDate>
</item>
<item>
  <title>周末天气晴朗</title>
  <link>https://example.com/weather</link>
  <description>适合出游，今日菜谱分享。</description>
  <pubDate>Thu, 17 Dec 2026 09:00:00 GMT</pubDate>
</item>
</channel></rss>`

const offTopicFeedFixture = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Off Topic</title>
<item>
  <title>City council approves parking rules</title>
  <link>https://example.com/off-topic</link>
  <description>Residents said the email notice arrived late.</description>
  <pubDate>Thu, 17 Dec 2026 12:00:00 GMT</pubDate>
</item>
</channel></rss>`

func TestFetchFeedTopicFilter(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/mixed", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/rss+xml")
		_, _ = w.Write([]byte(mixedTopicFeedFixture))
	})
	mux.HandleFunc("/off-topic", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/rss+xml")
		_, _ = w.Write([]byte(offTopicFeedFixture))
	})
	server := httptest.NewServer(mux)
	defer server.Close()

	feed := Feed{ID: "general", Name: "General Outlet", URL: server.URL + "/mixed", Language: "en"}
	items, err := fetchFeed(context.Background(), server.Client(), feed, fixedNow)
	if err != nil {
		t.Fatalf("unfiltered fetch: %v", err)
	}
	if len(items) != 4 {
		t.Fatalf("unfiltered feed should keep all 4 items, got %d", len(items))
	}

	filtered := feed
	filtered.RequireTopic = true
	items, err = fetchFeed(context.Background(), server.Client(), filtered, fixedNow)
	if err != nil {
		t.Fatalf("filtered fetch: %v", err)
	}
	if len(items) != 2 {
		t.Fatalf("topic filter should keep 2 items, got %d: %+v", len(items), items)
	}
	if items[0].Title != "OpenAI ships a new agent toolkit" || items[1].Title != "Weekly design roundup" {
		t.Fatalf("unexpected filtered titles: %q, %q", items[0].Title, items[1].Title)
	}

	offTopic := Feed{ID: "offtopic", Name: "Off Topic", URL: server.URL + "/off-topic", Language: "en", RequireTopic: true}
	items, err = fetchFeed(context.Background(), server.Client(), offTopic, fixedNow)
	if err != nil {
		t.Fatalf("all items filtered by topic should not fail the feed: %v", err)
	}
	if len(items) != 0 {
		t.Fatalf("expected 0 items after topic filter, got %d", len(items))
	}

	// 非过滤模式下，同一份无 AI 关键词的源仍然返回条目。
	offTopic.RequireTopic = false
	items, err = fetchFeed(context.Background(), server.Client(), offTopic, fixedNow)
	if err != nil || len(items) != 1 {
		t.Fatalf("unfiltered off-topic feed = %d items, err=%v; want 1 item", len(items), err)
	}
}

func TestRefreshTimeoutScaling(t *testing.T) {
	feeds := func(n int) []Feed {
		out := make([]Feed, n)
		for i := range out {
			out[i] = Feed{
				ID:       fmt.Sprintf("feed-%d", i),
				Name:     fmt.Sprintf("Feed %d", i),
				URL:      fmt.Sprintf("https://example.com/%d.xml", i),
				Language: "en",
			}
		}
		return out
	}
	defaultWaves := (len(defaultFeeds) + feedFetchConcurrency - 1) / feedFetchConcurrency

	cases := []struct {
		name             string
		feedCount        int
		fetchTimeout     time.Duration
		apiKey           string
		maxItems         int
		translateTimeout time.Duration
		want             time.Duration
	}{
		{
			name:         "single wave without translation",
			feedCount:    feedFetchConcurrency,
			fetchTimeout: 15 * time.Second,
			want:         15*time.Second + 5*time.Second,
		},
		{
			name:         "partial second wave scales",
			feedCount:    feedFetchConcurrency + 1,
			fetchTimeout: 10 * time.Second,
			want:         2*10*time.Second + 5*time.Second,
		},
		{
			name:         "default registry scales with feed count",
			feedCount:    len(defaultFeeds),
			fetchTimeout: 15 * time.Second,
			want:         time.Duration(defaultWaves)*15*time.Second + 5*time.Second,
		},
		{
			name:             "translation timeout added when enabled",
			feedCount:        feedFetchConcurrency + 1,
			fetchTimeout:     15 * time.Second,
			apiKey:           "test-key",
			maxItems:         10,
			translateTimeout: 30 * time.Second,
			// 2 波抓取 * 15s + 5s，加翻译 1 波 * 30s + 5s。
			want: 2*15*time.Second + 5*time.Second + 30*time.Second + 5*time.Second,
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			cfg := Config{
				DataFile:         filepath.Join(t.TempDir(), "news.json"),
				Feeds:            feeds(tc.feedCount),
				FetchTimeout:     tc.fetchTimeout,
				DeepSeekAPIKey:   tc.apiKey,
				DeepSeekBaseURL:  "https://api.deepseek.com",
				MaxItems:         tc.maxItems,
				TranslateTimeout: tc.translateTimeout,
			}
			svc := newService(cfg)
			if got := svc.translationEnabled(); got != (tc.apiKey != "") {
				t.Fatalf("translationEnabled() = %v, want %v", got, tc.apiKey != "")
			}
			if got := svc.refreshTimeout(); got != tc.want {
				t.Fatalf("refreshTimeout() = %s, want %s", got, tc.want)
			}
		})
	}
}
