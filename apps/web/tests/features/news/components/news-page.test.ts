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
      lead: ['导语第一段。'],
      sections: [
        { heading: '模型与工具', paragraphs: ['小节第一段。', '小节第二段。'] },
        { heading: '机器人与产业', paragraphs: ['小节第三段。'] },
      ],
      itemCount: 4,
      sources: [
        { name: 'Test Atom', url: 'https://example.org/' },
        { name: 'Broken', url: '' },
      ],
    },
    {
      date: '2026-12-17',
      title: '旧日报标题',
      lead: ['旧日报导语。'],
      sections: [{ heading: '旧小节', paragraphs: ['旧日报段落。'] }],
      itemCount: 2,
      sources: [],
    },
  ],
}

describe('/news 日报页', () => {
  it('SSR 直接输出最新日报的导语与主题小节、日期按钮与数据源，底部不含 AI 声明', async () => {
    const { NewsPage } = await import('@/src/features/news')
    const html = renderToStaticMarkup(createElement(NewsPage, { feed: feedWithDigests }))

    expect(html).toContain('资讯 003 / 每日日报')
    expect(html).toContain('日报')
    expect(html).toContain('ni-brief')
    expect(html).toContain('推理降价与机器人落地并进')
    expect(html).toContain('ni-brief-lead')
    expect(html).toContain('导语第一段。')
    expect(html).toContain('ni-brief-section')
    expect(html).toContain('ni-brief-section-title')
    expect(html).toContain('aria-labelledby="ni-brief-section-1"')
    expect(html).toContain('id="ni-brief-section-1"')
    expect(html).toContain('模型与工具')
    expect(html).toContain('小节第一段。')
    expect(html).toContain('小节第二段。')
    expect(html).toContain('机器人与产业')
    expect(html).toContain('小节第三段。')
    expect(html).not.toContain('旧日报标题')
    expect(html).not.toContain('旧日报导语。')
    expect(html).not.toContain('旧小节')
    expect(html).toContain('aria-label="2026-12-18"')
    expect(html).toContain('aria-label="2026-12-17"')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('12.18')
    expect(html).toContain('12.17')
    expect(html).toContain('汇总 4 条资讯')
    expect(html).toContain('2026.12.18')
    expect(html).toContain('role="group" aria-label="日报日期"')
    expect(html).toContain('ni-brief-foot')
    expect(html).toContain('数据源：')
    expect(html).toContain('href="https://example.org/"')
    expect(html).toContain('rel="nofollow noopener noreferrer"')
    expect(html).toContain('Test Atom ↗')
    expect(html).toContain('Broken')
    expect(html).not.toContain('ni-brief-note')
    expect(html).not.toContain('AI 据当日资讯标题与摘要总结。')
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
