import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn()

const takeZhJobs =
  '冷启动时延降四成，直接压缩了每次强化学习实验的排队时间，让二十组工作负载能在同样预算下多跑几轮，瓶颈因此从机器调度转到评测质量，谁先补齐评测，谁就能把省下的算力换成更快的模型迭代。'
const takeEnJobs =
  'Cutting cold-start latency by 40 percent compresses the queue time for every reinforcement-learning experiment, letting twenty workloads run more rounds on the same budget, which shifts the bottleneck from machine scheduling to evaluation quality, and whoever fixes evaluation first turns the saved compute into faster model iterations.'
const takeZhTaleb =
  '冷启动时延砍掉四成，省下的算力很快会被更多实验吃光，风险在于评测没跟上却让模型迭代加速，把原本可见的排队成本变成更难发现的质量漏洞。'
const takeEnTaleb =
  'Cutting sandbox cold-start latency by 40 percent frees capacity that will quickly be absorbed by more experiments, and the risk is that evaluation quality lags while model iteration speeds up, turning a visible queue cost into a much harder-to-detect quality failure.'

describe('首页资讯查询', () => {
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

  it('请求内网资讯接口并归一化响应', async () => {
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
  })

  it('中文页面优先使用翻译后的标题与摘要', async () => {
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
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews('zh')

    expect(feed.items[0].title).toBe('新模型发布')
    expect(feed.items[0].summary).toBe('摘要内容')
  })

  it('上游非 2xx 时降级为空状态', async () => {
    fetchMock.mockResolvedValue(new Response('oops', { status: 503 }))
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], lastUpdated: null, available: false })
  })

  it('网络错误或超时时降级为空状态', async () => {
    fetchMock.mockRejectedValue(new DOMException('The operation was aborted', 'AbortError'))
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], lastUpdated: null, available: false })
  })

  it('响应体超过上限时降级为空状态', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ items: [], padding: 'x'.repeat(600 * 1024) }), { status: 200 }),
    )
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], lastUpdated: null, available: false })
  })

  it('响应 JSON 损坏时降级为空状态', async () => {
    fetchMock.mockResolvedValue(new Response('not-json', { status: 200 }))
    const { getHomeNews } = await import('@/src/features/news/queries/home-news.server')
    const feed = await getHomeNews()
    expect(feed).toEqual({ items: [], lastUpdated: null, available: false })
  })

  it('按需点评通过 POST 请求内网接口并返回单句点评', async () => {
    const takesPayload = {
      takesVersion: 3,
      cached: false,
      takes: [
        {
          guestId: 'charlie-munger',
          thesisZh: takeZhJobs,
          thesisEn: takeEnJobs,
        },
        {
          guestId: 'nassim-taleb',
          thesisZh: takeZhTaleb,
          thesisEn: takeEnTaleb,
        },
      ],
    }
    fetchMock.mockImplementation(
      async () =>
        new Response(JSON.stringify(takesPayload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    )
    const { requestNewsTakes } = await import('@/src/features/news/queries/home-news.server')
    const takes = await requestNewsTakes('item-1', 'en')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('http://news.test:9002/api/news/takes')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'item-1' }),
    })
    expect(takes).toEqual([
      {
        guestId: 'charlie-munger',
        thesis: takeEnJobs,
      },
      {
        guestId: 'nassim-taleb',
        thesis: takeEnTaleb,
      },
    ])

    const zhTakes = await requestNewsTakes('item-1', 'zh')
    expect(zhTakes).toEqual([
      {
        guestId: 'charlie-munger',
        thesis: takeZhJobs,
      },
      {
        guestId: 'nassim-taleb',
        thesis: takeZhTaleb,
      },
    ])
  })

  it('点评接口失败、旧版本或参数非法时返回空数组', async () => {
    const { requestNewsTakes } = await import('@/src/features/news/queries/home-news.server')
    expect(await requestNewsTakes('   ')).toEqual([])
    expect(await requestNewsTakes('x'.repeat(201))).toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()

    fetchMock.mockResolvedValue(new Response('busy', { status: 429 }))
    expect(await requestNewsTakes('item-1')).toEqual([])

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          takesVersion: 2,
          takes: [
            {
              guestId: 'charlie-munger',
              thesisEn: takeEnJobs,
            },
            {
              guestId: 'nassim-taleb',
              thesisEn: takeEnTaleb,
            },
          ],
        }),
        { status: 200 },
      ),
    )
    expect(await requestNewsTakes('item-1')).toEqual([])

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          takesVersion: 3,
          takes: [
            {
              guestId: 'charlie-munger',
              thesisEn: 'Too short.',
            },
            {
              guestId: 'nassim-taleb',
              thesisEn: takeEnTaleb,
            },
          ],
        }),
        { status: 200 },
      ),
    )
    expect(await requestNewsTakes('item-1')).toEqual([])

    fetchMock.mockRejectedValue(new DOMException('The operation was aborted', 'AbortError'))
    expect(await requestNewsTakes('item-1')).toEqual([])
  })
})
