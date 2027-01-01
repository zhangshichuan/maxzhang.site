import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const {
  commentFindUniqueMock,
  commentFindFirstMock,
  commentFindManyMock,
  aiReplyFindManyMock,
  aiReplyUpdateManyMock,
  transactionMock,
  txAiReplyFindUniqueMock,
  txAiReplyUpdateManyMock,
  txAiReplyQuotaUpdateManyMock,
  txCommentCreateMock,
  txCommentFindFirstMock,
  getPostBySlugMock,
  stripMdxToPlainTextMock,
  fetchMock,
} = vi.hoisted(() => ({
  commentFindUniqueMock: vi.fn(),
  commentFindFirstMock: vi.fn(),
  commentFindManyMock: vi.fn(),
  aiReplyFindManyMock: vi.fn(),
  aiReplyUpdateManyMock: vi.fn(),
  transactionMock: vi.fn(),
  txAiReplyFindUniqueMock: vi.fn(),
  txAiReplyUpdateManyMock: vi.fn(),
  txAiReplyQuotaUpdateManyMock: vi.fn(),
  txCommentCreateMock: vi.fn(),
  txCommentFindFirstMock: vi.fn(),
  getPostBySlugMock: vi.fn(),
  stripMdxToPlainTextMock: vi.fn(),
  fetchMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    comment: {
      findUnique: commentFindUniqueMock,
      findFirst: commentFindFirstMock,
      findMany: commentFindManyMock,
    },
    aiReply: {
      findMany: aiReplyFindManyMock,
      updateMany: aiReplyUpdateManyMock,
    },
    $transaction: transactionMock,
  },
}))

vi.mock('@/src/features/posts/queries/posts.server', () => ({
  getPostBySlug: getPostBySlugMock,
}))

vi.mock('@/src/features/posts/services/article-text', () => ({
  stripMdxToPlainText: stripMdxToPlainTextMock,
}))

import type { Comment } from '@/src/features/engagement/model'
import {
  aiReplyRules,
  aiReplyTestUtils,
  processAiReplyQueueOnce,
} from '@/src/features/engagement/services/ai-reply.server'

function makeComment(overrides: Partial<Comment> & { id: number }): Comment {
  return {
    slug: 'post-1',
    fingerprint: 'fp-reader',
    content: '请解释这段引用',
    quote: 'quote text',
    quoteStart: 0,
    quoteEnd: 10,
    quotePrefix: null,
    quoteSuffix: null,
    isAi: false,
    moderationStatus: 'approved',
    createdAt: new Date('2027-01-01T00:00:00.000Z'),
    parentId: null,
    ...overrides,
  }
}

function dueJob(overrides: Record<string, unknown> = {}) {
  return { id: 2, triggerCommentId: 10, slug: 'post-1', locale: 'zh', attempts: 0, ...overrides }
}

function articlePost() {
  return {
    title: '测试文章',
    summary: '文章摘要',
    tags: ['tech', 'ai'],
    content: '开头段落。\n\nquote text\n\n结尾段落。',
  }
}

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

const tx = {
  aiReply: {
    findUnique: txAiReplyFindUniqueMock,
    updateMany: txAiReplyUpdateManyMock,
  },
  aiReplyQuota: {
    updateMany: txAiReplyQuotaUpdateManyMock,
  },
  comment: {
    create: txCommentCreateMock,
    findFirst: txCommentFindFirstMock,
  },
}

describe('AI 回复异步队列 worker', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('CHAT_BASE_URL', 'http://chat.test')
    vi.stubGlobal('fetch', fetchMock)
    aiReplyTestUtils.stopWorkerTimerForTest()

    commentFindUniqueMock.mockResolvedValue(null)
    commentFindFirstMock.mockResolvedValue(null)
    commentFindManyMock.mockResolvedValue([])
    aiReplyFindManyMock.mockResolvedValue([])
    aiReplyUpdateManyMock.mockImplementation(async (args: { where?: { status?: unknown } }) => {
      if (args?.where?.status === 'pending') return { count: 1 }
      if (args?.where?.status === 'processing') return { count: 1 }
      return { count: 0 }
    })
    txAiReplyFindUniqueMock.mockResolvedValue(null)
    txAiReplyUpdateManyMock.mockResolvedValue({ count: 1 })
    txAiReplyQuotaUpdateManyMock.mockResolvedValue({ count: 1 })
    txCommentCreateMock.mockResolvedValue(null)
    txCommentFindFirstMock.mockResolvedValue(null)
    transactionMock.mockImplementation(async (callback: (client: typeof tx) => unknown) => callback(tx))
    getPostBySlugMock.mockReturnValue(articlePost())
    stripMdxToPlainTextMock.mockImplementation((content: string) => content)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    aiReplyTestUtils.stopWorkerTimerForTest()
  })

  it('触发评论未审核通过时暂缓任务且不调用模型', async () => {
    const before = Date.now()
    const job = dueJob()
    aiReplyFindManyMock.mockResolvedValueOnce([]).mockResolvedValueOnce([job])
    commentFindUniqueMock.mockResolvedValue(makeComment({ id: 10, moderationStatus: 'pending' }))

    const result = await processAiReplyQueueOnce()

    expect(result).toEqual({ processed: 1, replied: 0, failed: 0, deferred: 1, skipped: false })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(transactionMock).not.toHaveBeenCalled()
    expect(aiReplyUpdateManyMock).toHaveBeenCalledWith({
      where: { id: job.id, status: 'pending' },
      data: { status: 'processing', attempts: { increment: 1 } },
    })

    const deferCall = aiReplyUpdateManyMock.mock.calls.find(
      (call) => call[0]?.where?.id === job.id && call[0]?.where?.status === 'processing',
    )
    if (!deferCall) throw new Error('defer update not found')
    expect(deferCall[0].where).toEqual({ id: job.id, status: 'processing' })
    expect(deferCall[0].data.status).toBe('pending')
    expect(deferCall[0].data.nextAttemptAt).toBeInstanceOf(Date)
    expect(deferCall[0].data.nextAttemptAt.getTime()).toBeGreaterThanOrEqual(before + aiReplyRules.deferMs)
    expect(deferCall[0].data.nextAttemptAt.getTime()).toBeGreaterThan(before)
    expect(commentFindManyMock).not.toHaveBeenCalled()
    expect(getPostBySlugMock).not.toHaveBeenCalled()
  })

  it('成功生成后在同一事务标记 done 并创建待审核 AI 评论', async () => {
    const job = dueJob()
    const trigger = makeComment({ id: 10 })
    const rawReply = 'AI <answer> & "quoted"'
    const escapedContent = 'AI &lt;answer&gt; &amp; &quot;quoted&quot;'
    const created = makeComment({
      id: 77,
      content: escapedContent,
      fingerprint: 'night-instrument-ai',
      isAi: true,
      parentId: trigger.id,
      moderationStatus: 'pending',
    })

    aiReplyFindManyMock.mockResolvedValueOnce([]).mockResolvedValueOnce([job])
    commentFindUniqueMock.mockResolvedValue(trigger)
    commentFindManyMock.mockResolvedValue([])
    fetchMock.mockResolvedValue(jsonResponse({ reply: rawReply }))
    txAiReplyFindUniqueMock.mockResolvedValue({ id: job.id, triggerCommentId: trigger.id, status: 'processing' })
    txAiReplyUpdateManyMock.mockResolvedValue({ count: 1 })
    txCommentCreateMock.mockResolvedValue(created)

    const result = await processAiReplyQueueOnce()

    expect(result).toEqual({ processed: 1, replied: 1, failed: 0, deferred: 0, skipped: false })
    expect(getPostBySlugMock).toHaveBeenCalledWith('post-1', 'zh', true)
    expect(stripMdxToPlainTextMock).toHaveBeenCalledWith(articlePost().content)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://chat.test/api/v1/comment/reply')
    expect(JSON.parse(init.body)).toMatchObject({ quote: 'quote text', locale: 'zh' })
    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(txAiReplyFindUniqueMock).toHaveBeenCalledWith({ where: { id: job.id } })
    expect(txAiReplyUpdateManyMock).toHaveBeenCalledWith({
      where: { id: job.id, status: 'processing' },
      data: { status: 'done', error: null },
    })
    expect(txCommentCreateMock).toHaveBeenCalledTimes(1)
    expect(txCommentCreateMock).toHaveBeenCalledWith({
      data: {
        slug: 'post-1',
        fingerprint: 'night-instrument-ai',
        content: escapedContent,
        isAi: true,
        parentId: trigger.id,
        moderationStatus: 'pending',
        moderation: {
          create: { slug: 'post-1', fingerprint: 'night-instrument-ai' },
        },
      },
    })
    const data = txCommentCreateMock.mock.calls[0]?.[0]?.data
    expect(data?.content).toBe(escapedContent)
    expect(data?.content).not.toBe(rawReply)
  })

  it('触发评论已删除时标记 failed 并释放配额', async () => {
    const job = dueJob()
    aiReplyFindManyMock.mockResolvedValueOnce([]).mockResolvedValueOnce([job])
    commentFindUniqueMock.mockResolvedValue(null)
    txAiReplyFindUniqueMock.mockResolvedValue({ date: '2026-12-08' })
    txAiReplyUpdateManyMock.mockResolvedValue({ count: 1 })
    txAiReplyQuotaUpdateManyMock.mockResolvedValue({ count: 1 })

    const result = await processAiReplyQueueOnce()

    expect(result).toEqual({ processed: 1, replied: 0, failed: 1, deferred: 0, skipped: false })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(txAiReplyFindUniqueMock).toHaveBeenCalledWith({
      where: { id: job.id },
      select: { date: true },
    })
    expect(txAiReplyUpdateManyMock).toHaveBeenCalledWith({
      where: { id: job.id, status: { in: ['pending', 'processing'] } },
      data: { status: 'failed', error: 'TRIGGER_DELETED' },
    })
    expect(txAiReplyQuotaUpdateManyMock).toHaveBeenCalledWith({
      where: { date: '2026-12-08', used: { gt: 0 } },
      data: { used: { decrement: 1 } },
    })
    expect(txCommentCreateMock).not.toHaveBeenCalled()
  })

  it('状态已被其他任务处理时不再重复扣减配额', async () => {
    const job = dueJob()
    aiReplyFindManyMock.mockResolvedValueOnce([]).mockResolvedValueOnce([job])
    commentFindUniqueMock.mockResolvedValue(null)
    txAiReplyFindUniqueMock.mockResolvedValue({ date: '2026-12-08' })
    txAiReplyUpdateManyMock.mockResolvedValue({ count: 0 })

    const result = await processAiReplyQueueOnce()

    expect(result).toEqual({ processed: 1, replied: 0, failed: 1, deferred: 0, skipped: false })
    expect(txAiReplyQuotaUpdateManyMock).not.toHaveBeenCalled()
  })

  it('上游 fetch 抛错时标记 failed 并释放配额', async () => {
    const job = dueJob()
    const trigger = makeComment({ id: 10 })
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    aiReplyFindManyMock.mockResolvedValueOnce([]).mockResolvedValueOnce([job])
    commentFindUniqueMock.mockResolvedValue(trigger)
    commentFindManyMock.mockResolvedValue([])
    fetchMock.mockRejectedValue(new Error('upstream exploded'))
    txAiReplyFindUniqueMock.mockResolvedValue({ date: '2026-12-08' })
    txAiReplyUpdateManyMock.mockResolvedValue({ count: 1 })

    try {
      const result = await processAiReplyQueueOnce()

      expect(result).toEqual({ processed: 1, replied: 0, failed: 1, deferred: 0, skipped: false })
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(txAiReplyUpdateManyMock).toHaveBeenCalledWith({
        where: { id: job.id, status: { in: ['pending', 'processing'] } },
        data: { status: 'failed', error: 'upstream exploded' },
      })
      expect(txAiReplyQuotaUpdateManyMock).toHaveBeenCalledWith({
        where: { date: '2026-12-08', used: { gt: 0 } },
        data: { used: { decrement: 1 } },
      })
      expect(txCommentCreateMock).not.toHaveBeenCalled()
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('过期任务标记 TIMEOUT、释放配额，并恢复超时的 processing 行', async () => {
    const before = Date.now()
    aiReplyFindManyMock.mockResolvedValueOnce([{ id: 5, date: '2026-12-08' }]).mockResolvedValueOnce([])
    txAiReplyUpdateManyMock.mockResolvedValue({ count: 1 })

    const result = await processAiReplyQueueOnce()

    expect(result).toEqual({ processed: 1, replied: 0, failed: 1, deferred: 0, skipped: false })
    expect(fetchMock).not.toHaveBeenCalled()

    const staleCall = aiReplyUpdateManyMock.mock.calls.find(
      (call) => call[0]?.where?.status === 'processing' && call[0]?.where?.updatedAt,
    )
    if (!staleCall) throw new Error('stale recovery update not found')
    expect(staleCall[0].where.updatedAt.lt).toBeInstanceOf(Date)
    expect(staleCall[0].where.updatedAt.lt.getTime()).toBeLessThan(before)
    expect(staleCall[0].data).toEqual({ status: 'pending', nextAttemptAt: expect.any(Date) })

    expect(aiReplyFindManyMock).toHaveBeenCalledTimes(2)
    const expiredQuery = aiReplyFindManyMock.mock.calls[0]?.[0]
    expect(expiredQuery.where.status).toEqual({ in: ['pending', 'processing'] })
    expect(expiredQuery.where.createdAt.lt).toBeInstanceOf(Date)
    const dueQuery = aiReplyFindManyMock.mock.calls[1]?.[0]
    expect(dueQuery.where).toMatchObject({ status: 'pending' })
    expect(aiReplyUpdateManyMock).toHaveBeenCalledTimes(1)

    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(txAiReplyUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 5, status: { in: ['pending', 'processing'] } },
      data: { status: 'failed', error: 'TIMEOUT' },
    })
    expect(txAiReplyQuotaUpdateManyMock).toHaveBeenCalledWith({
      where: { date: '2026-12-08', used: { gt: 0 } },
      data: { used: { decrement: 1 } },
    })
  })

  it('存在 inFlight 批次时跳过重入', async () => {
    let releaseFirst!: () => void
    const gate = new Promise<void>((resolve) => {
      releaseFirst = resolve
    })
    aiReplyUpdateManyMock.mockImplementationOnce(async () => {
      await gate
      return { count: 0 }
    })
    aiReplyFindManyMock.mockResolvedValue([])

    const first = processAiReplyQueueOnce()
    const second = await processAiReplyQueueOnce()

    expect(second).toEqual({ processed: 0, replied: 0, failed: 0, deferred: 0, skipped: true })

    releaseFirst()
    await expect(first).resolves.toEqual({
      processed: 0,
      replied: 0,
      failed: 0,
      deferred: 0,
      skipped: false,
    })
    expect(aiReplyFindManyMock).toHaveBeenCalledTimes(2)
  })
})
