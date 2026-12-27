import { describe, expect, it } from 'vitest'
import {
  emptyNewsFeed,
  isNewsCategory,
  normalizeNewsFeed,
  normalizeTakes,
  normalizeTakesResponse,
} from '@/src/features/news/model'

const bilingualPayload = {
  lastUpdated: '2026-12-18T01:00:00Z',
  items: [
    {
      id: 'en-item',
      title: 'OpenAI ships model',
      summary: 'English summary',
      titleZh: 'OpenAI 发布模型',
      summaryZh: '中文摘要',
      url: 'https://example.com/en',
      source: 'Example',
      category: 'models',
      publishedAt: '2026-12-18T00:30:00Z',
      language: 'en',
    },
    {
      id: 'zh-item',
      title: '国产模型发布',
      summary: '中文摘要',
      titleEn: 'Chinese model released',
      summaryEn: 'English summary',
      url: 'https://example.com/zh',
      source: 'Example',
      category: 'models',
      publishedAt: '2026-12-17T10:00:00Z',
      language: 'zh',
    },
  ],
}

describe('资讯响应归一化', () => {
  it('只保留合法链接与日期，并按时间倒序截断', () => {
    const feed = normalizeNewsFeed(
      {
        lastUpdated: '2026-12-18T01:00:00Z',
        items: [
          {
            id: 'a',
            title: 'Older item',
            url: 'https://example.com/a',
            source: 'Example',
            category: 'models',
            summary: 'old',
            publishedAt: '2026-12-17T10:00:00Z',
            language: 'en',
          },
          {
            id: 'b',
            title: 'Newer item',
            url: 'https://example.com/b',
            source: 'Example',
            category: 'unknown-category',
            summary: ' new ',
            publishedAt: '2026-12-18T00:30:00Z',
            language: 'zh',
          },
          { id: 'bad-url', title: 'Bad URL', url: 'javascript:alert(1)', publishedAt: '2026-12-18T00:00:00Z' },
          { id: 'bad-date', title: 'Bad date', url: 'https://example.com/c', publishedAt: 'not-a-date' },
          {
            id: 'a',
            title: 'Duplicate item',
            url: 'https://example.com/a2',
            publishedAt: '2026-12-16T10:00:00Z',
          },
        ],
      },
      10,
    )

    expect(feed.available).toBe(true)
    expect(feed.lastUpdated).toBe('2026-12-18T01:00:00.000Z')
    expect(feed.items).toHaveLength(2)
    expect(feed.items[0].id).toBe('b')
    expect(feed.items[0].category).toBe('industry')
    expect(feed.items[0].summary).toBe('new')
    expect(feed.items[1].id).toBe('a')
  })

  it('缺省来源时回退到链接域名，并限制条数', () => {
    const items = Array.from({ length: 5 }, (_, index) => ({
      title: `Item ${index}`,
      url: `https://news.example.com/${index}`,
      publishedAt: new Date(Date.UTC(2026, 11, 18, index)).toISOString(),
    }))
    const feed = normalizeNewsFeed({ items }, 3)
    expect(feed.items).toHaveLength(3)
    expect(feed.items[0].source).toBe('news.example.com')
    expect(feed.items[0].id).toBe('https://news.example.com/4')
    expect(feed.items.every((item) => item.category === 'industry')).toBe(true)
  })

  it('拒绝凭据与内网链接，并清洗双向控制符与超长字段', () => {
    const feed = normalizeNewsFeed(
      {
        items: [
          { title: 'Local', url: 'http://127.0.0.1:3000/admin', publishedAt: '2026-12-18T00:00:00Z' },
          { title: 'Creds', url: 'https://user:pass@example.com/a', publishedAt: '2026-12-18T00:00:00Z' },
          { title: 'Private', url: 'https://10.0.0.1/secret', publishedAt: '2026-12-18T00:00:00Z' },
          { title: 'Ipv6', url: 'http://[::1]/admin', publishedAt: '2026-12-18T00:00:00Z' },
          {
            id: 'bidi',
            title: `Hello \u202eWorld ${'x'.repeat(400)}`,
            summary: `<b>Summary</b>${'y'.repeat(800)}`,
            url: 'https://example.com/ok',
            source: 'S'.repeat(300),
            summaryZh: '中文\u2066摘要',
            publishedAt: '2026-12-18T00:00:00Z',
          },
        ],
      },
      10,
      'zh',
    )
    expect(feed.items).toHaveLength(1)
    const item = feed.items[0]
    expect(item.title).not.toContain('\u202e')
    expect(item.title.length).toBeLessThanOrEqual(301)
    expect(item.summary).not.toContain('\u2066')
    expect(item.summary.length).toBeLessThanOrEqual(601)
    expect(item.source.length).toBeLessThanOrEqual(121)
  })

  it('异常响应返回不可用空状态', () => {
    expect(normalizeNewsFeed(null)).toEqual(emptyNewsFeed())
    expect(normalizeNewsFeed({ items: 'nope' })).toEqual(emptyNewsFeed())
    expect(normalizeNewsFeed({ items: [] })).toEqual({ items: [], lastUpdated: null, available: true })
  })

  it('识别已知分类', () => {
    expect(isNewsCategory('models')).toBe(true)
    expect(isNewsCategory('embodied')).toBe(true)
    expect(isNewsCategory('gossip')).toBe(false)
  })

  it('按页面语言选择翻译后的标题与摘要，缺失时回退原文', () => {
    const zh = normalizeNewsFeed(bilingualPayload, 10, 'zh')
    expect(zh.items[0].title).toBe('OpenAI 发布模型')
    expect(zh.items[0].summary).toBe('中文摘要')
    expect(zh.items[1].title).toBe('国产模型发布')

    const en = normalizeNewsFeed(bilingualPayload, 10, 'en')
    expect(en.items[0].title).toBe('OpenAI ships model')
    expect(en.items[1].title).toBe('Chinese model released')

    const partial = normalizeNewsFeed(
      { items: [{ ...bilingualPayload.items[0], titleZh: '', summaryZh: '' }] },
      10,
      'zh',
    )
    expect(partial.items[0].title).toBe('OpenAI ships model')
    expect(partial.items[0].summary).toBe('English summary')
  })
})

const takeItem = (takes: unknown, takesVersion = 3) => ({
  id: 'with-takes',
  title: 'OpenAI ships model',
  summary: 'English summary',
  titleZh: 'OpenAI 发布模型',
  summaryZh: '中文摘要',
  url: 'https://example.com/takes',
  source: 'Example',
  category: 'models',
  publishedAt: '2026-12-18T00:30:00Z',
  language: 'en',
  takes,
  takesVersion,
})

const takeZhJobs =
  '冷启动时延降四成，直接压缩了每次强化学习实验的排队时间，让二十组工作负载能在同样预算下多跑几轮，瓶颈因此从机器调度转到评测质量，谁先补齐评测，谁就能把省下的算力换成更快的模型迭代。'
const takeEnJobs =
  'Cutting cold-start latency by 40 percent compresses the queue time for every reinforcement-learning experiment, letting twenty workloads run more rounds on the same budget, which shifts the bottleneck from machine scheduling to evaluation quality, and whoever fixes evaluation first turns the saved compute into faster model iterations.'
const takeZhTaleb =
  '冷启动时延砍掉四成，省下的算力很快会被更多实验吃光，风险在于评测没跟上却让模型迭代加速，把原本可见的排队成本变成更难发现的质量漏洞。'
const takeEnTaleb =
  'Cutting sandbox cold-start latency by 40 percent frees capacity that will quickly be absorbed by more experiments, and the risk is that evaluation quality lags while model iteration speeds up, turning a visible queue cost into a much harder-to-detect quality failure.'

const validTakes = [
  {
    guestId: 'charlie-munger',
    thesisZh: `  ${takeZhJobs}  `,
    thesisEn: `  ${takeEnJobs}  `,
  },
  {
    guestId: 'nassim-taleb',
    thesisZh: takeZhTaleb,
    thesisEn: takeEnTaleb,
  },
]

describe('资讯嘉宾点评归一化', () => {
  it('按语言选取单句并清洗空白', () => {
    const zh = normalizeNewsFeed({ items: [takeItem(validTakes)] }, 10, 'zh')
    expect(zh.items[0].takes).toEqual([
      { guestId: 'charlie-munger', thesis: takeZhJobs },
      { guestId: 'nassim-taleb', thesis: takeZhTaleb },
    ])
    const en = normalizeNewsFeed({ items: [takeItem(validTakes)] }, 10, 'en')
    expect(en.items[0].takes).toEqual([
      {
        guestId: 'charlie-munger',
        thesis: takeEnJobs,
      },
      {
        guestId: 'nassim-taleb',
        thesis: takeEnTaleb,
      },
    ])
  })

  it('只接受 takesVersion 3，忽略旧版本与缺失版本', () => {
    expect(normalizeNewsFeed({ items: [takeItem(validTakes, 2)] }, 10, 'en').items[0].takes).toEqual([])
    expect(normalizeNewsFeed({ items: [takeItem(validTakes, 1)] }, 10, 'en').items[0].takes).toEqual([])
    expect(normalizeNewsFeed({ items: [takeItem(validTakes, 0)] }, 10, 'en').items[0].takes).toEqual([])
    expect(normalizeTakes(validTakes, undefined, 'en')).toEqual([])
    expect(normalizeTakes(validTakes, 2, 'en')).toEqual([])
    expect(normalizeTakes(validTakes, 3, 'en')).toHaveLength(2)
    expect(normalizeTakesResponse({ takes: validTakes, takesVersion: 3 }, 'en')).toHaveLength(2)
    expect(normalizeTakesResponse({ takes: validTakes, takesVersion: 2 }, 'en')).toEqual([])
    expect(normalizeTakesResponse({ takes: validTakes, takesVersion: 1 }, 'en')).toEqual([])
    expect(normalizeTakesResponse(null, 'en')).toEqual([])
  })

  it('丢弃未知嘉宾、重复嘉宾与缺句子的点评', () => {
    const unknown = normalizeNewsFeed(
      { items: [takeItem([validTakes[0], { ...validTakes[1], guestId: 'nobody' }])] },
      10,
      'zh',
    )
    expect(unknown.items[0].takes).toEqual([])
    const duplicate = normalizeNewsFeed({ items: [takeItem([validTakes[0], validTakes[0]])] }, 10, 'zh')
    expect(duplicate.items[0].takes).toEqual([])
    const missing = normalizeNewsFeed(
      { items: [takeItem([validTakes[0], { ...validTakes[1], thesisEn: '  ' }])] },
      10,
      'en',
    )
    expect(missing.items[0].takes).toEqual([])
    const sameLine = normalizeNewsFeed(
      { items: [takeItem([validTakes[0], { ...validTakes[1], thesisEn: validTakes[0].thesisEn }])] },
      10,
      'en',
    )
    expect(sameLine.items[0].takes).toEqual([])
  })

  it('接受新长度区间的边界并拒绝越界文本', () => {
    const minZh = { ...validTakes[1], thesisZh: `${'长'.repeat(35)}。` }
    const maxZh = { ...validTakes[1], thesisZh: `${'长'.repeat(139)}。` }
    const minEn = { ...validTakes[1], thesisEn: `${'x'.repeat(99)}.` }
    const maxEn = { ...validTakes[1], thesisEn: `${'y'.repeat(479)}.` }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], minZh])] }, 10, 'zh').items[0].takes).toHaveLength(2)
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], maxZh])] }, 10, 'zh').items[0].takes).toHaveLength(2)
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], minEn])] }, 10, 'en').items[0].takes).toHaveLength(2)
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], maxEn])] }, 10, 'en').items[0].takes).toHaveLength(2)
    const belowMinZh = { ...validTakes[1], thesisZh: `${'长'.repeat(34)}。` }
    const aboveMaxZh = { ...validTakes[1], thesisZh: `${'长'.repeat(140)}。` }
    const belowMinEn = { ...validTakes[1], thesisEn: `${'x'.repeat(98)}.` }
    const aboveMaxEn = { ...validTakes[1], thesisEn: `${'y'.repeat(480)}.` }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], belowMinZh])] }, 10, 'zh').items[0].takes).toEqual([])
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], aboveMaxZh])] }, 10, 'zh').items[0].takes).toEqual([])
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], belowMinEn])] }, 10, 'en').items[0].takes).toEqual([])
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], aboveMaxEn])] }, 10, 'en').items[0].takes).toEqual([])
  })

  it('拒绝多句、过短、超长文本并过滤非法字符', () => {
    const twoSentencesZh = { ...validTakes[1], thesisZh: takeZhTaleb.replace('，风险', '。风险') }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], twoSentencesZh])] }, 10, 'zh').items[0].takes).toEqual(
      [],
    )
    const twoSentencesEn = {
      ...validTakes[1],
      thesisEn: takeEnTaleb.replace(', and the risk', '. The risk'),
    }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], twoSentencesEn])] }, 10, 'en').items[0].takes).toEqual(
      [],
    )
    const shortZh = { ...validTakes[1], thesisZh: '先看机制' }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], shortZh])] }, 10, 'zh').items[0].takes).toEqual([])
    const shortEn = { ...validTakes[1], thesisEn: 'Risk first.' }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], shortEn])] }, 10, 'en').items[0].takes).toEqual([])
    const longZh = { ...validTakes[1], thesisZh: '长'.repeat(141) }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], longZh])] }, 10, 'zh').items[0].takes).toEqual([])
    const longEn = { ...validTakes[1], thesisEn: `Look at cost ${'x'.repeat(480)}.` }
    expect(normalizeNewsFeed({ items: [takeItem([validTakes[0], longEn])] }, 10, 'en').items[0].takes).toEqual([])
    const dirty = {
      ...validTakes[0],
      thesisZh: validTakes[0].thesisZh.replace('冷启动', '冷\u202e启动'),
    }
    const cleaned = normalizeNewsFeed({ items: [takeItem([dirty, validTakes[1]])] }, 10, 'zh')
    expect(cleaned.items[0].takes[0].thesis).toBe(takeZhJobs.replace('冷启动', '冷 启动'))
    const third = { ...validTakes[1], guestId: 'paul-graham' }
    const three = normalizeNewsFeed({ items: [takeItem([validTakes[0], validTakes[1], third])] }, 10, 'zh')
    expect(three.items[0].takes.map((take) => take.guestId)).toEqual(['charlie-munger', 'nassim-taleb'])
  })

  it('没有点评或结构异常时返回空数组', () => {
    expect(normalizeNewsFeed({ items: [takeItem(undefined)] }, 10).items[0].takes).toEqual([])
    expect(normalizeNewsFeed({ items: [takeItem('nope')] }, 10).items[0].takes).toEqual([])
    const plain = {
      id: 'no-takes',
      title: 'No takes',
      url: 'https://example.com/no',
      publishedAt: '2026-12-18T00:00:00Z',
    }
    expect(normalizeNewsFeed({ items: [plain] }, 10).items[0].takes).toEqual([])
  })
})
