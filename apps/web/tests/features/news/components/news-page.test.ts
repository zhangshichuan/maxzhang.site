import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { NewsFeed } from '@/src/features/news/model'

vi.mock('@/src/i18n/client', () => ({
  useLocale: () => 'zh',
  useTranslations: (namespace: string) => (key: string, values?: Record<string, string | number>) => {
    if (namespace === 'NewsPage') {
      if (key === 'kicker') return '资讯 003 / 每日日报'
      if (key === 'title') return '日报'
      return key
    }
    const map: Record<string, string> = {
      updated: `更新于 ${values?.date ?? ''}`,
      cadence: '每日日报',
      digestLabel: '每日日报',
      digestDatesLabel: '日报日期',
      digestItems: `汇总 ${values?.count ?? 0} 条资讯`,
      digestSourcesLabel: '数据源：',
      digestNote: 'AI 据当日资讯标题与摘要总结。',
      empty: '今日日报还在生成，稍后再来看看。',
      unavailable: '资讯服务暂时不可用，下次刷新后恢复。',
    }
    return map[key] ?? key
  },
}))

const feedWithDigests: NewsFeed = {
  available: true,
  lastUpdated: '2026-12-18T01:00:00Z',
  items: [],
  digests: [
    {
      date: '2026-12-18',
      title: '推理降价与机器人落地并进',
      paragraphs: ['第一段。', '第二段。'],
      itemCount: 4,
      sources: [
        { name: 'Test Atom', url: 'https://example.org/' },
        { name: 'Broken', url: '' },
      ],
    },
    {
      date: '2026-12-17',
      title: '旧日报标题',
      paragraphs: ['旧日报段落。'],
      itemCount: 2,
      sources: [],
    },
  ],
}

describe('/news 日报页', () => {
  it('SSR 直接输出最新日报、日期按钮、数据源与 AI 声明', async () => {
    const { NewsPage } = await import('@/src/features/news')
    const html = renderToStaticMarkup(createElement(NewsPage, { feed: feedWithDigests }))

    expect(html).toContain('资讯 003 / 每日日报')
    expect(html).toContain('日报')
    expect(html).toContain('ni-brief')
    expect(html).toContain('推理降价与机器人落地并进')
    expect(html).toContain('第一段。')
    expect(html).toContain('第二段。')
    expect(html).not.toContain('旧日报标题')
    expect(html).toContain('aria-label="2026-12-18"')
    expect(html).toContain('aria-label="2026-12-17"')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('12.18')
    expect(html).toContain('12.17')
    expect(html).toContain('汇总 4 条资讯')
    expect(html).toContain('2026.12.18')
    expect(html).toContain('role="group" aria-label="日报日期"')
    expect(html).toContain('数据源：')
    expect(html).toContain('href="https://example.org/"')
    expect(html).toContain('rel="nofollow noopener noreferrer"')
    expect(html).toContain('Test Atom ↗')
    expect(html).toContain('Broken')
    expect(html).toContain('AI 据当日资讯标题与摘要总结。')
    expect(html).not.toContain('ni-news-list')
  })

  it('服务可用但没有日报时显示生成中，服务不可用时显示不可用', async () => {
    const { NewsPage } = await import('@/src/features/news')
    const emptyHtml = renderToStaticMarkup(
      createElement(NewsPage, { feed: { ...feedWithDigests, digests: [], available: true } }),
    )
    expect(emptyHtml).toContain('ni-news-empty')
    expect(emptyHtml).toContain('今日日报还在生成，稍后再来看看。')
    expect(emptyHtml).not.toContain('ni-brief')

    const unavailableHtml = renderToStaticMarkup(
      createElement(NewsPage, { feed: { ...feedWithDigests, digests: [], available: false } }),
    )
    expect(unavailableHtml).toContain('资讯服务暂时不可用，下次刷新后恢复。')
  })
})
