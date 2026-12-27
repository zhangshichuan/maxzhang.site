import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { NewsItem } from '@/src/features/news/model'

vi.mock('@/src/i18n/client', async () => {
  const { createElement } = await import('react')
  const messages: Record<string, Record<string, string>> = {
    HomePage: {
      'sections.newsIndex': '03',
      'sections.newsTitle': 'Latest dispatches',
      'sections.newsAll': 'All news',
      'sections.newsCount': '{count} items',
    },
    NewsFeed: {
      'categories.models': 'Models',
      'categories.tools': 'Tools',
      'categories.embodied': 'Embodied',
      'categories.industry': 'Industry',
    },
  }
  return {
    Link: ({ href, children, ...props }: { href: string; children?: unknown; [key: string]: unknown }) =>
      createElement('a', { href, ...props }, children as never),
    useLocale: () => 'en',
    useTranslations: (namespace: string) => (key: string, params?: Record<string, string | number>) =>
      (messages[namespace]?.[key] ?? key).replace(/\{(\w+)\}/g, (match, name: string) =>
        params && name in params ? String(params[name]) : match,
      ),
  }
})

const item = (overrides: Partial<NewsItem> & Pick<NewsItem, 'id' | 'title'>): NewsItem => ({
  url: `https://example.com/${overrides.id}`,
  source: 'Example Source',
  category: 'models',
  summary: 'Example summary.',
  publishedAt: '2026-12-27T08:05:00.000Z',
  language: 'en',
  ...overrides,
})

const newsItems: NewsItem[] = [
  item({
    id: 'dispatch-1',
    title: 'First dispatch title',
    url: 'https://example.com/first',
    source: 'OpenAI Blog',
    category: 'models',
    summary: 'First dispatch summary.',
    publishedAt: '2026-12-27T08:05:00.000Z',
  }),
  item({
    id: 'dispatch-2',
    title: 'Second dispatch title',
    url: 'https://example.com/second',
    source: 'GitHub Blog',
    category: 'tools',
    summary: 'Second dispatch summary.',
    publishedAt: '2026-12-27T07:00:00.000Z',
  }),
  item({
    id: 'dispatch-3',
    title: 'Third dispatch title',
    url: 'https://example.com/third',
    source: 'The Robot Report',
    category: 'embodied',
    summary: 'Third dispatch summary.',
    publishedAt: '2026-12-27T06:30:00.000Z',
  }),
  item({
    id: 'dispatch-4',
    title: 'Fourth dispatch title',
    url: 'https://example.com/fourth',
    source: 'TechCrunch',
    category: 'industry',
    summary: 'Fourth dispatch summary.',
    publishedAt: '2026-12-27T05:15:00.000Z',
  }),
  item({
    id: 'dispatch-5',
    title: 'Fifth dispatch title',
    url: 'https://example.com/fifth',
    source: 'Hugging Face',
    category: 'models',
    summary: '',
    publishedAt: '2026-12-27T04:45:00.000Z',
  }),
  item({
    id: 'dispatch-6',
    title: 'Sixth dispatch should be hidden',
    url: 'https://example.com/sixth',
    source: 'Hidden Source',
    summary: 'Hidden summary.',
  }),
]

const render = (HomeNews: (props: { items: NewsItem[] }) => ReactNode, items: NewsItem[]) =>
  renderToStaticMarkup(createElement(HomeNews, { items }))

describe('HomeNews', () => {
  it('renders the section header with index, count, and all-news link', async () => {
    const { HomeNews } = await import('@/src/features/home/components/home-news')
    const html = render(HomeNews, newsItems)

    expect(html).toContain(
      '<section class="ni-section ni-home-news" id="dispatches" aria-labelledby="ni-home-news-title">',
    )
    expect(html).toContain('<header class="ni-section-head">')
    expect(html).toContain('<span class="ni-index ni-mono">03</span>')
    expect(html).toContain('<h2 id="ni-home-news-title">Latest dispatches</h2>')
    expect(html).toContain('<span class="ni-section-count ni-mono">5 items</span>')
    expect(html).toContain('<a href="/news" class="ni-section-link">All news ↗</a>')
    expect(html.indexOf('ni-section-count')).toBeLessThan(html.indexOf('ni-section-link'))
  })

  it('renders the five latest items as numbered ledger rows', async () => {
    const { HomeNews } = await import('@/src/features/home/components/home-news')
    const html = render(HomeNews, newsItems)

    expect(html).toContain('<ol class="ni-home-ledger">')
    expect(html.match(/<li class="ni-home-dispatch">/g)).toHaveLength(5)
    const indices = [...html.matchAll(/class="ni-home-dispatch-index ni-mono">(\d\d)</g)].map((match) => match[1])
    expect(indices).toEqual(['01', '02', '03', '04', '05'])

    expect(html).toContain('<span class="ni-news-tag ni-news-tag--models">Models</span>')
    expect(html).toContain('<span class="ni-news-tag ni-news-tag--tools">Tools</span>')
    expect(html).toContain('<span class="ni-news-tag ni-news-tag--embodied">Embodied</span>')
    expect(html).toContain('<span class="ni-news-tag ni-news-tag--industry">Industry</span>')
    expect(html.match(/class="ni-news-tag ni-news-tag--models"/g)).toHaveLength(2)

    expect(html).toContain('<span class="ni-home-dispatch-source">OpenAI Blog</span>')
    expect(html).toContain('<span class="ni-home-dispatch-source">GitHub Blog</span>')
    expect(html).toContain('<time dateTime="2026-12-27T08:05:00.000Z">2026-12-27 08:05 UTC</time>')
    expect(html).toContain('2026-12-27 07:00 UTC')
    expect(html).toContain('2026-12-27 04:45 UTC')

    expect(html).not.toContain('Sixth dispatch')
    expect(html).not.toContain('Hidden Source')
    expect(html.match(/class="ni-home-dispatch-title"/g)).toHaveLength(5)
    expect(html.match(/target="_blank"/g)).toHaveLength(5)
    expect(html.match(/rel="nofollow noopener noreferrer"/g)).toHaveLength(5)
    expect(html).toContain('href="https://example.com/first"')
    expect(html).toContain('<span class="ni-home-dispatch-title-text">First dispatch title</span>')
    expect(html).toContain('<span class="ni-home-dispatch-go" aria-hidden="true">↗</span>')
    expect(html.match(/class="ni-home-dispatch-go"/g)).toHaveLength(5)

    expect(html).toContain('<p class="ni-home-dispatch-summary">First dispatch summary.</p>')
    expect(html).toContain('<p class="ni-home-dispatch-summary">Fourth dispatch summary.</p>')
    expect(html.match(/class="ni-home-dispatch-summary"/g)).toHaveLength(4)
  })

  it('returns null when there are no items', async () => {
    const { HomeNews } = await import('@/src/features/home/components/home-news')
    const html = render(HomeNews, [])

    expect(html).toBe('')
    expect(html).not.toContain('ni-home-news')
    expect(html).not.toContain('ni-home-ledger')
  })
})
