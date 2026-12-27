import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn()

const takeZhJobs =
  '冷启动时延降四成，把二十组强化学习实验的排队时间一起压短，同样预算下能多跑几轮，瓶颈于是从机器调度转到评测质量；如果团队仍按旧节奏增加实验却不补评测集，省下来的算力只会被更多重复训练吃光，账面成本更低、模型迭代更快，能拿去做上线决策的可靠结论却没有增加，更该先补齐的是评测覆盖、线上监控和可回滚的小流量发布，否则省下的时间只会变成更难发现的返工，下一次故障出现时也只能靠临时加机器掩盖，连成本究竟省在哪里都算不清。'
const takeEnJobs =
  "Cutting sandbox cold-start latency by 40 percent shortens the queue for all twenty reinforcement-learning workloads and lets the same budget fund more training rounds, so the bottleneck moves from machine scheduling to evaluation quality; if the team keeps adding experiments without expanding its evaluation set, the saved compute will be absorbed by repeated runs, and a lower bill with faster iteration will not produce more reliable launch decisions unless evaluation coverage and rollback discipline improve first, because the next constraint becomes the team's ability to separate a real gain from noise before it reaches users."
const takeZhTaleb =
  '把冷启动成本砍四成听着像工程胜利，可省下的算力很快会被更多实验吃掉，该追问的是新增实验有没有提高评测质量，否则这笔节省只是把浪费从排队时间搬到模型训练里；账面吞吐更好看，团队对模型真实能力的判断反而更模糊，下一次故障也更难定位，所以预算应该先投向评测、监控和可回滚的小流量发布，别让节省下来的时间变成更晚才暴露的返工，也不要让新增实验只是在旧评测集上重复刷分，否则省下的算力越多，离能拿去做上线决策的结论反而越远。'
const takeEnTaleb =
  "A 40 percent cut in sandbox cold-start cost looks like an engineering win, but the freed capacity will quickly be absorbed by more experiments, and the important question is whether those extra runs improve evaluation quality; otherwise the saving only moves waste from the queue into training, makes throughput look better while the team's picture of real model capability gets blurrier, and leaves the next failure harder to diagnose, so the budget should go first to evaluation, monitoring and small rollback-safe releases instead of turning saved time into hidden rework, deferred maintenance and a compute bill nobody can explain."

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

  it('按需点评通过 POST 请求内网接口并返回点评', async () => {
    const takesPayload = {
      takesVersion: 4,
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
    const result = await requestNewsTakes('item-1', 'en')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('http://news.test:9002/api/news/takes')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'item-1' }),
    })
    expect(result).toEqual({
      takes: [
        {
          guestId: 'charlie-munger',
          thesis: takeEnJobs,
        },
        {
          guestId: 'nassim-taleb',
          thesis: takeEnTaleb,
        },
      ],
      failure: null,
    })

    const zhResult = await requestNewsTakes('item-1', 'zh')
    expect(zhResult).toEqual({
      takes: [
        {
          guestId: 'charlie-munger',
          thesis: takeZhJobs,
        },
        {
          guestId: 'nassim-taleb',
          thesis: takeZhTaleb,
        },
      ],
      failure: null,
    })
  })

  it('点评接口失败、旧版本或参数非法时返回失败结果', async () => {
    const { requestNewsTakes } = await import('@/src/features/news/queries/home-news.server')
    const failed = { takes: [], failure: 'failed' }
    const articleFailed = { takes: [], failure: 'article' }
    expect(await requestNewsTakes('   ')).toEqual(failed)
    expect(await requestNewsTakes('x'.repeat(201))).toEqual(failed)
    expect(fetchMock).not.toHaveBeenCalled()

    fetchMock.mockResolvedValue(new Response('busy', { status: 429 }))
    expect(await requestNewsTakes('item-1')).toEqual({ ...failed, reason: 'daily_limit' })

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'article unavailable' }), { status: 502 }))
    expect(await requestNewsTakes('item-1')).toEqual(articleFailed)

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'takes failed' }), { status: 502 }))
    expect(await requestNewsTakes('item-1')).toEqual(failed)

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          error: 'takes failed',
          reason: 'thesisZh for charlie-munger was 185 characters, must be 200-300',
        }),
        { status: 502 },
      ),
    )
    expect(await requestNewsTakes('item-1')).toEqual({
      takes: [],
      failure: 'failed',
      reason: 'thesisZh for charlie-munger was 185 characters, must be 200-300',
    })

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: 'takes failed', reason: 'x'.repeat(1300) }), { status: 502 }),
    )
    const truncated = await requestNewsTakes('item-1')
    expect(truncated.failure).toBe('failed')
    expect(truncated.reason).toHaveLength(1200)

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          takesVersion: 3,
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
    expect(await requestNewsTakes('item-1')).toEqual(failed)

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          takesVersion: 4,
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
    expect(await requestNewsTakes('item-1')).toEqual(failed)

    fetchMock.mockRejectedValue(new DOMException('The operation was aborted', 'AbortError'))
    expect(await requestNewsTakes('item-1')).toEqual(failed)
  })

  it('点评接口透传安全失败状态用于诊断', async () => {
    const { requestNewsTakes } = await import('@/src/features/news/queries/home-news.server')
    const failed = { takes: [], failure: 'failed' }

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'daily limit reached' }), { status: 429 }))
    expect(await requestNewsTakes('item-1')).toEqual({ ...failed, reason: 'daily_limit' })

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'takes disabled' }), { status: 503 }))
    expect(await requestNewsTakes('item-1')).toEqual({ ...failed, reason: 'takes_disabled' })

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'not found' }), { status: 404 }))
    expect(await requestNewsTakes('item-1')).toEqual({ ...failed, reason: 'not_found' })

    fetchMock.mockResolvedValue(new Response('<html>bad gateway</html>', { status: 502 }))
    expect(await requestNewsTakes('item-1')).toEqual(failed)

    fetchMock.mockResolvedValue(new Response('unavailable', { status: 503 }))
    expect(await requestNewsTakes('item-1')).toEqual({ ...failed, reason: 'takes_disabled' })

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'invalid id' }), { status: 400 }))
    expect(await requestNewsTakes('item-1')).toEqual(failed)
  })
})
