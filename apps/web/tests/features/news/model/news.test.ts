import { describe, expect, it } from 'vitest'
import { emptyNewsFeed, isNewsCategory, normalizeNewsDigests, normalizeNewsFeed } from '@/src/features/news/model'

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

const digestPayload = (overrides: Record<string, unknown> = {}) => ({
  date: '2026-12-18',
  version: 2,
  titleZh: '推理降价与机器人落地并进',
  titleEn: 'Cheaper inference collides with robot reality',
  leadZh: ['中文导语。'],
  leadEn: ['English lead.'],
  sections: [
    {
      headingZh: '模型与工具',
      headingEn: 'Models and tools',
      paragraphsZh: ['中文小节第一段。', '中文小节第二段。'],
      paragraphsEn: ['English section one.', 'English section two.'],
    },
    {
      headingZh: '机器人与产业',
      headingEn: 'Robotics and industry',
      paragraphsZh: ['中文小节第三段。'],
      paragraphsEn: ['English section three.'],
    },
  ],
  itemCount: 4,
  itemIds: ['a', 'b', 'c', 'd'],
  sources: [
    { name: 'Test Atom', url: 'https://example.org/' },
    { name: 'Test RSS', url: 'https://example.com/' },
  ],
  generatedAt: '2026-12-18T02:00:00Z',
  ...overrides,
})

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
    expect(normalizeNewsFeed({ items: [] })).toEqual({ items: [], digests: [], lastUpdated: null, available: true })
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

  it('条目只保留已知字段，缺失日报时返回空日报数组', () => {
    const feed = normalizeNewsFeed(
      {
        items: [
          {
            id: 'legacy',
            title: 'Legacy item',
            url: 'https://example.com/legacy',
            publishedAt: '2026-12-18T00:00:00Z',
            legacyNote: 'should be dropped',
          },
        ],
      },
      10,
      'zh',
    )
    expect(feed.digests).toEqual([])
    expect(Object.keys(feed.items[0]).sort()).toEqual([
      'category',
      'id',
      'language',
      'publishedAt',
      'source',
      'summary',
      'title',
      'url',
    ])
  })
})

describe('日报归一化', () => {
  it('按页面语言取标题、导语与主题小节，缺失语言字段的条目会跳过', () => {
    const zh = normalizeNewsDigests([digestPayload()], 'zh')
    expect(zh).toEqual([
      {
        date: '2026-12-18',
        title: '推理降价与机器人落地并进',
        lead: ['中文导语。'],
        sections: [
          { heading: '模型与工具', paragraphs: ['中文小节第一段。', '中文小节第二段。'] },
          { heading: '机器人与产业', paragraphs: ['中文小节第三段。'] },
        ],
        itemCount: 4,
        sources: [
          { name: 'Test Atom', url: 'https://example.org/' },
          { name: 'Test RSS', url: 'https://example.com/' },
        ],
      },
    ])
    const en = normalizeNewsDigests([digestPayload()], 'en')
    expect(en[0].title).toBe('Cheaper inference collides with robot reality')
    expect(en[0].lead).toEqual(['English lead.'])
    expect(en[0].sections).toEqual([
      { heading: 'Models and tools', paragraphs: ['English section one.', 'English section two.'] },
      { heading: 'Robotics and industry', paragraphs: ['English section three.'] },
    ])

    const missingTitle = normalizeNewsDigests([digestPayload({ titleEn: ' ' })], 'en')
    expect(missingTitle).toEqual([])
    const emptyTitle = normalizeNewsDigests([digestPayload({ titleZh: '' })], 'zh')
    expect(emptyTitle).toEqual([])
    const emptyLead = normalizeNewsDigests([digestPayload({ leadZh: ['  ', ''] })], 'zh')
    expect(emptyLead).toEqual([])
    const emptySections = normalizeNewsDigests([digestPayload({ sections: [] })], 'en')
    expect(emptySections).toEqual([])
    const invalidSections = normalizeNewsDigests(
      [
        digestPayload({
          sections: [
            { headingEn: '  ', paragraphsEn: ['No heading'] },
            { headingEn: 'No paragraphs', paragraphsEn: ['  ', ''] },
            'bad',
          ],
        }),
      ],
      'en',
    )
    expect(invalidSections).toEqual([])

    const mixedLocale = normalizeNewsDigests(
      [
        digestPayload({
          sections: [
            { headingZh: '仅中文', paragraphsZh: ['中文段落'], headingEn: '', paragraphsEn: [] },
            {
              headingZh: '有效小节',
              paragraphsZh: ['有效段落'],
              headingEn: 'Valid',
              paragraphsEn: ['Valid paragraph'],
            },
          ],
        }),
      ],
      'en',
    )
    expect(mixedLocale).toHaveLength(1)
    expect(mixedLocale[0].sections).toEqual([{ heading: 'Valid', paragraphs: ['Valid paragraph'] }])
  })

  it('只接受 version 2、合法日期、正整数条目数与完整字段', () => {
    expect(normalizeNewsDigests([digestPayload({ version: 1 })], 'en')).toEqual([])
    expect(normalizeNewsDigests([digestPayload({ version: 3 })], 'en')).toEqual([])
    expect(normalizeNewsDigests([digestPayload({ version: undefined })], 'en')).toEqual([])
    expect(normalizeNewsDigests([digestPayload({ date: '2026-12-18T00:00:00Z' })], 'en')).toEqual([])
    expect(normalizeNewsDigests([digestPayload({ date: '2026-02-30' })], 'en')).toEqual([])
    expect(normalizeNewsDigests([digestPayload({ itemCount: 0 })], 'en')).toEqual([])
    expect(normalizeNewsDigests([digestPayload({ itemCount: 1.5 })], 'en')).toEqual([])
    expect(normalizeNewsDigests('nope', 'en')).toEqual([])
    expect(normalizeNewsDigests([null, 'x', { ...digestPayload(), version: 1 }, digestPayload()], 'en')).toHaveLength(1)
  })

  it('按日期倒序去重，只保留最近 7 篇', () => {
    const digests = Array.from({ length: 9 }, (_, index) =>
      digestPayload({
        date: `2026-12-${String(9 + index).padStart(2, '0')}`,
        titleZh: `第 ${index} 篇`,
        titleEn: `Brief ${index}`,
      }),
    )
    const shuffled = [
      digests[3],
      digests[0],
      digests[8],
      digests[1],
      digests[7],
      digests[2],
      digests[6],
      digests[4],
      digests[5],
    ]
    const normalized = normalizeNewsDigests(shuffled, 'en')
    expect(normalized).toHaveLength(7)
    expect(normalized.map((digest) => digest.date)).toEqual([
      '2026-12-17',
      '2026-12-16',
      '2026-12-15',
      '2026-12-14',
      '2026-12-13',
      '2026-12-12',
      '2026-12-11',
    ])

    const duplicate = normalizeNewsDigests([digestPayload(), digestPayload({ titleEn: 'Later duplicate' })], 'en')
    expect(duplicate).toHaveLength(1)
    expect(duplicate[0].title).toBe('Cheaper inference collides with robot reality')
  })

  it('清洗导语、小节、标题与来源，无效来源链接降级为纯文本并去重', () => {
    const normalized = normalizeNewsDigests(
      [
        digestPayload({
          titleZh: `标题\u202e${'长'.repeat(200)}`,
          leadZh: [`导语\u2066一${'字'.repeat(4500)}`, '  '],
          sections: [
            {
              headingZh: `小节\u202e${'题'.repeat(100)}`,
              headingEn: 'Section',
              paragraphsZh: [`段落\u2066一${'字'.repeat(4500)}`, '', '  '],
              paragraphsEn: ['English'],
            },
            { headingZh: '   ', paragraphsZh: ['无标题小节'], paragraphsEn: ['No heading'] },
            { headingZh: '无段落小节', paragraphsZh: ['  '], paragraphsEn: ['  '] },
          ],
          sources: [
            { name: ' \u202eAlpha News ', url: 'https://alpha.example/story?x=1#top' },
            { name: 'alpha news', url: 'https://other.example/' },
            { name: 'Local', url: 'http://127.0.0.1/admin' },
            { name: 'Creds', url: 'https://user:pass@example.com/' },
            { name: 'No URL' },
            { name: '', url: 'https://empty.example/' },
            'bad',
          ],
        }),
      ],
      'zh',
    )
    expect(normalized).toHaveLength(1)
    const digest = normalized[0]
    expect(digest.title).not.toContain('\u202e')
    expect(digest.title.length).toBeLessThanOrEqual(121)
    expect(digest.lead).toHaveLength(1)
    expect(digest.lead[0]).not.toContain('\u2066')
    expect(digest.lead[0].length).toBeLessThanOrEqual(4001)
    expect(digest.sections).toHaveLength(1)
    const section = digest.sections[0]
    expect(section.heading).not.toContain('\u202e')
    expect(section.heading.length).toBeLessThanOrEqual(81)
    expect(section.paragraphs).toHaveLength(1)
    expect(section.paragraphs[0]).not.toContain('\u2066')
    expect(section.paragraphs[0].length).toBeLessThanOrEqual(4001)
    expect(digest.sources).toEqual([
      { name: 'Alpha News', url: 'https://alpha.example/' },
      { name: 'Local', url: '' },
      { name: 'Creds', url: '' },
      { name: 'No URL', url: '' },
    ])
  })

  it('限制导语 2 段、小节 8 个与每节 8 段，并截断超出来源', () => {
    const lead = ['一', '二', '三']
    const sections = Array.from({ length: 10 }, (_, index) => ({
      headingZh: `小节 ${index}`,
      headingEn: `Section ${index}`,
      paragraphsZh: ['一', '二', '三', '四', '五', '六', '七', '八', '九'],
      paragraphsEn: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
    }))
    const sources = Array.from({ length: 30 }, (_, index) => ({
      name: `Source ${index}`,
      url: `https://s${index}.example/`,
    }))
    const digest = normalizeNewsDigests([digestPayload({ leadEn: lead, sections, sources })], 'en')[0]
    expect(digest.lead).toEqual(['一', '二'])
    expect(digest.sections).toHaveLength(8)
    expect(digest.sections[0].paragraphs).toEqual(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'])
    expect(digest.sources).toHaveLength(24)
  })

  it('通过资讯响应归一化时一并返回按语言选取的日报', () => {
    const feed = normalizeNewsFeed({ items: [], digests: [digestPayload()] }, 10, 'zh')
    expect(feed.available).toBe(true)
    expect(feed.digests).toHaveLength(1)
    expect(feed.digests[0].title).toBe('推理降价与机器人落地并进')
    expect(feed.digests[0].lead).toEqual(['中文导语。'])
    expect(feed.digests[0].sections[0].heading).toBe('模型与工具')

    const enFeed = normalizeNewsFeed({ items: [], digests: [digestPayload()] }, 10, 'en')
    expect(enFeed.digests[0].title).toBe('Cheaper inference collides with robot reality')
  })
})
