import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn()

const digestPayload = {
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
  ],
  itemCount: 4,
  itemIds: ['a', 'b', 'c', 'd'],
  sources: [
    { name: 'Test Atom', url: 'https://example.org/' },
    { name: 'Test RSS', url: 'https://example.com/' },
  ],
  generatedAt: '2026-12-18T02:00:00Z',
}

describe('资讯查询', () => {
  beforeEach(() => {
    vi.resetModules()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('NEWS_BASE_URL', 'http://news.test:9002/')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('请求内网资讯接口并归一化条目与日报', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          lastUpdated: '2026-12-18T01:00:00Z',
          items: [
            {
              id: 'item-1',
              title: 'Model release',
              url: 'https://example.com/post',
              source: 'Example',
              category: 'models',
              summary: 'Summary',
              publishedAt: '2026-12-18T00:00:00Z',
              language: 'en',
            },
          ],
          digests: [digestPayload],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    const { getHomeNews, HOME_NEWS_LIMIT } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe(`http://news.test:9002/api/news?limit=${HOME_NEWS_LIMIT}`)
    expect(feed.available).toBe(true)
    expect(feed.items).toHaveLength(1)
    expect(feed.items[0].title).toBe('Model release')
    expect(feed.digests).toHaveLength(1)
    expect(feed.digests[0].title).toBe('Cheaper inference collides with robot reality')
    expect(feed.digests[0].lead).toEqual(['English lead.'])
    expect(feed.digests[0].sections[0].heading).toBe('Models and tools')
    expect(feed.digests[0].sources).toEqual([
      { name: 'Test Atom', url: 'https://example.org/' },
      { name: 'Test RSS', url: 'https://example.com/' },
    ])
  })

  it('中文页面优先使用翻译后的标题、摘要与日报', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          lastUpdated: '2026-12-18T01:00:00Z',
          items: [
            {
              id: 'item-1',
              title: 'Model release',
              titleZh: '新模型发布',
              summary: 'Summary',
              summaryZh: '摘要内容',
              url: 'https://example.com/post',
              source: 'Example',
              category: 'models',
              publishedAt: '2026-12-18T00:00:00Z',
              language: 'en',
            },
          ],
          digests: [digestPayload],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews('zh')

    expect(feed.items[0].title).toBe('新模型发布')
    expect(feed.items[0].summary).toBe('摘要内容')
    expect(feed.digests[0].title).toBe('推理降价与机器人落地并进')
    expect(feed.digests[0].lead).toEqual(['中文导语。'])
    expect(feed.digests[0].sections[0].heading).toBe('模型与工具')
  })

  it('上游非 2xx 时降级为空状态', async () => {
    fetchMock.mockResolvedValue(new Response('oops', { status: 503 }))
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], digests: [], lastUpdated: null, available: false })
  })

  it('网络错误或超时时降级为空状态', async () => {
    fetchMock.mockRejectedValue(new DOMException('The operation was aborted', 'AbortError'))
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], digests: [], lastUpdated: null, available: false })
  })

  it('响应体超过上限时降级为空状态', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ items: [], padding: 'x'.repeat(600 * 1024) }), { status: 200 }),
    )
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], digests: [], lastUpdated: null, available: false })
  })

  it('响应 JSON 损坏时降级为空状态', async () => {
    fetchMock.mockResolvedValue(new Response('not-json', { status: 200 }))
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], digests: [], lastUpdated: null, available: false })
  })
})
