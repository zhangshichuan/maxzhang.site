package main

import (
	"context"
	"errors"
	"fmt"
	"net/url"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

const (
	articleFetchTimeout     = 8 * time.Second
	articleFetchConcurrency = 4
	articleRetryInterval    = 24 * time.Hour
	articleErrorMaxRunes    = 200
)

// articleFetcherFunc fetches one public article URL and returns its extracted
// main text. Tests inject a stub so no real network is used.
type articleFetcherFunc func(ctx context.Context, rawURL string) (string, error)

// fetchArticleExcerpt validates the URL against the public-address policy and
// extracts the article main text with the bounded article helper.
func (s *service) fetchArticleExcerpt(ctx context.Context, rawURL string) (string, error) {
	if err := validateArticleURL(ctx, rawURL); err != nil {
		return "", err
	}
	return fetchArticleText(ctx, newHTTPClient(articleFetchTimeout), rawURL)
}

func validateArticleURL(ctx context.Context, rawURL string) error {
	parsed, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil || parsed.Host == "" {
		return errors.New("invalid article url")
	}
	scheme := strings.ToLower(parsed.Scheme)
	if scheme != "http" && scheme != "https" {
		return fmt.Errorf("unsupported article url scheme %q", parsed.Scheme)
	}
	if isPrivateHost(ctx, parsed.Hostname()) {
		return errors.New("private article host blocked")
	}
	return nil
}

func articleFetchWaves(itemCount int) int {
	if itemCount <= 0 {
		return 0
	}
	return (itemCount + articleFetchConcurrency - 1) / articleFetchConcurrency
}

func clipArticleError(value string) string {
	runes := []rune(value)
	if len(runes) <= articleErrorMaxRunes {
		return value
	}
	return string(runes[:articleErrorMaxRunes-1]) + "…"
}

// articleNeedsFetch reports whether an item still needs an article attempt:
// a missing timestamp, or an empty excerpt whose last attempt is older than
// 24 hours.
func articleNeedsFetch(item NewsItem, now time.Time) bool {
	if strings.TrimSpace(item.URL) == "" {
		return false
	}
	if item.ArticleFetchedAt == nil {
		return true
	}
	return strings.TrimSpace(item.ArticleText) == "" && now.Sub(*item.ArticleFetchedAt) >= articleRetryInterval
}

type articleFetchOutcome struct {
	index   int
	text    string
	err     error
	skipped bool
}

// ensureArticleTexts fetches missing article excerpts for the given batch with
// bounded concurrency and a per-article timeout. Article-level failures are
// recorded on the item and never returned as an error; only a cancelled or
// expired caller context is returned.
func (s *service) ensureArticleTexts(ctx context.Context, items []NewsItem, now time.Time) ([]NewsItem, bool, error) {
	result := append([]NewsItem(nil), items...)
	pending := make([]int, 0, len(result))
	for i := range result {
		if articleNeedsFetch(result[i], now) {
			pending = append(pending, i)
		}
	}
	if len(pending) == 0 {
		return result, false, nil
	}
	if err := ctx.Err(); err != nil {
		return result, false, err
	}
	fetcher := s.articleFetcher
	if fetcher == nil {
		fetcher = s.fetchArticleExcerpt
	}

	outcomes := make(chan articleFetchOutcome, len(pending))
	semaphore := make(chan struct{}, articleFetchConcurrency)
	var wg sync.WaitGroup
	for _, index := range pending {
		wg.Add(1)
		go func(index int) {
			defer wg.Done()
			select {
			case semaphore <- struct{}{}:
			case <-ctx.Done():
				outcomes <- articleFetchOutcome{index: index, skipped: true}
				return
			}
			defer func() { <-semaphore }()
			fetchCtx, cancel := context.WithTimeout(ctx, articleFetchTimeout)
			defer cancel()
			text, err := fetcher(fetchCtx, result[index].URL)
			outcomes <- articleFetchOutcome{index: index, text: text, err: err}
		}(index)
	}
	wg.Wait()
	close(outcomes)

	parentErr := ctx.Err()
	attemptAt := now.UTC()
	changed := false
	for outcome := range outcomes {
		if outcome.skipped {
			continue
		}
		if parentErr != nil && (errors.Is(outcome.err, context.Canceled) || errors.Is(outcome.err, context.DeadlineExceeded)) {
			continue
		}
		item := &result[outcome.index]
		stamp := attemptAt
		item.ArticleFetchedAt = &stamp
		if outcome.err == nil {
			text := capArticleRunes(cleanText(outcome.text, articleMaxRunes))
			if utf8.RuneCountInString(text) < articleMinRunes {
				outcome.err = errors.New("article text too short")
			} else {
				item.ArticleText = text
				item.ArticleError = ""
				changed = true
				continue
			}
		}
		message := cleanText(s.redact(outcome.err.Error()), 0)
		if message == "" {
			message = "article fetch failed"
		}
		item.ArticleError = clipArticleError(message)
		changed = true
	}
	return result, changed, parentErr
}

// applyArticleTexts replaces items in the stored slice with their enriched
// copies, matching by ID, so only the enriched day changes.
func applyArticleTexts(items, enriched []NewsItem) []NewsItem {
	byID := make(map[string]NewsItem, len(enriched))
	for _, item := range enriched {
		byID[item.ID] = item
	}
	out := append([]NewsItem(nil), items...)
	for i := range out {
		if updated, ok := byID[out[i].ID]; ok {
			out[i] = updated
		}
	}
	return out
}
