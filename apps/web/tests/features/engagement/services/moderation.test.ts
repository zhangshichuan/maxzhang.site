import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const {
  commentFindUniqueMock,
  commentFindManyMock,
  commentUpdateManyMock,
  commentDeleteManyMock,
  moderationFindManyMock,
  moderationUpdateManyMock,
  moderationDeleteManyMock,
  aiReplyDeleteManyMock,
  transactionMock,
  fetchMock,
} = vi.hoisted(() => ({
  commentFindUniqueMock: vi.fn(),
  commentFindManyMock: vi.fn(),
  commentUpdateManyMock: vi.fn(),
  commentDeleteManyMock: vi.fn(),
  moderationFindManyMock: vi.fn(),
  moderationUpdateManyMock: vi.fn(),
  moderationDeleteManyMock: vi.fn(),
  aiReplyDeleteManyMock: vi.fn(),
  transactionMock: vi.fn(),
  fetchMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => {
  const prisma = {
    comment: {
      findUnique: commentFindUniqueMock,
      findMany: commentFindManyMock,
      updateMany: commentUpdateManyMock,
      deleteMany: commentDeleteManyMock,
    },
    commentModeration: {
      findMany: moderationFindManyMock,
      updateMany: moderationUpdateManyMock,
      deleteMany: moderationDeleteManyMock,
    },
    aiReply: {
      deleteMany: aiReplyDeleteManyMock,
    },
    $transaction: transactionMock,
  }
  return { prisma }
})

import {
  hardDeleteCommentSubtree,
  moderationRules,
  moderationTestUtils,
  parseModerationServicePayload,
  processModerationQueueOnce,
  scheduleModerationProcessing,
} from '@/src/features/engagement/services/moderation.server'

function job(overrides: Record<string, unknown> = {}) {
  return { id: 1, commentId: 10, attempts: 0, ...overrides }
}

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

function stubFetchOutcome(body: unknown, status = 200) {
  fetchMock.mockResolvedValue(jsonResponse(body, status))
}

describe('评论异步审核', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('CHAT_BASE_URL', 'http://chat.test')
    vi.stubGlobal('fetch', fetchMock)
    moderationTestUtils.stopWorkerTimerForTest()

    moderationFindManyMock.mockResolvedValue([])
    moderationUpdateManyMock.mockImplementation(async (args: { data?: { status?: string } }) => {
      if (args.data?.status === 'processing') return { count: 1 }
      return { count: 0 }
    })
    moderationDeleteManyMock.mockResolvedValue({ count: 0 })
    commentUpdateManyMock.mockResolvedValue({ count: 1 })
    commentDeleteManyMock.mockResolvedValue({ count: 1 })
    aiReplyDeleteManyMock.mockResolvedValue({ count: 0 })
    commentFindManyMock.mockResolvedValue([])
    transactionMock.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) =>
      callback({
        comment: {
          findUnique: commentFindUniqueMock,
          findMany: commentFindManyMock,
          updateMany: commentUpdateManyMock,
          deleteMany: commentDeleteManyMock,
        },
        commentModeration: {
          findMany: moderationFindManyMock,
          updateMany: moderationUpdateManyMock,
          deleteMany: moderationDeleteManyMock,
        },
        aiReply: {
          deleteMany: aiReplyDeleteManyMock,
        },
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    moderationTestUtils.stopWorkerTimerForTest()
  })

  it('会解析 allow 与 block 判定，并归一化未知分类', () => {
    expect(parseModerationServicePayload({ verdict: 'allow' })).toEqual({ kind: 'allow' })
    expect(parseModerationServicePayload({ verdict: 'block', category: 'cn_politics' })).toEqual({
      kind: 'block',
      category: 'cn_politics',
    })
    expect(parseModerationServicePayload({ verdict: 'block', category: 'spam' })).toEqual({
      kind: 'block',
      category: 'other',
    })
    expect(parseModerationServicePayload({ verdict: 'block' })).toEqual({ kind: 'block', category: 'other' })
    expect(parseModerationServicePayload({ verdict: 'maybe' })).toEqual({ kind: 'retry', reason: 'INVALID_VERDICT' })
    expect(parseModerationServicePayload(null)).toEqual({ kind: 'retry', reason: 'INVALID_PAYLOAD' })
  })

  it('会在测试环境跳过定时器调度', () => {
    const intervalSpy = vi.spyOn(globalThis, 'setInterval')
    scheduleModerationProcessing()
    expect(intervalSpy).not.toHaveBeenCalled()
    intervalSpy.mockRestore()
  })

  it('会从叶子到根硬删除整棵评论子树与关联记录', async () => {
    commentFindManyMock
      .mockResolvedValueOnce([{ id: 11 }, { id: 12 }])
      .mockResolvedValueOnce([{ id: 13 }])
      .mockResolvedValueOnce([])

    const deleted = await hardDeleteCommentSubtree(10)

    expect(deleted).toBe(4)
    expect(aiReplyDeleteManyMock).toHaveBeenCalledWith({ where: { triggerCommentId: { in: [10, 11, 12, 13] } } })
    expect(moderationDeleteManyMock).toHaveBeenCalledWith({ where: { commentId: { in: [10, 11, 12, 13] } } })
    const deletionOrder = commentDeleteManyMock.mock.calls.map((call) => call[0].where.id)
    expect(deletionOrder).toEqual([13, 12, 11, 10])
  })

  it('审核通过后标记 done，并在请求里发送反转义后的正文', async () => {
    moderationFindManyMock.mockResolvedValue([job()])
    commentFindUniqueMock.mockResolvedValue({ id: 10, content: 'hello &amp; world', quote: null, isAi: false })
    stubFetchOutcome({ verdict: 'allow' })

    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 1, allowed: 1, blocked: 0, failed: 0, skipped: false })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://chat.test/api/v1/comment/moderate')
    expect(JSON.parse(init.body)).toEqual({ content: 'hello & world', quote: '', locale: 'zh' })
    expect(moderationUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 1, status: 'pending' },
      data: { status: 'processing', attempts: { increment: 1 } },
    })
    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(commentUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { moderationStatus: 'approved' },
    })
    expect(moderationUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 1, status: 'processing' },
      data: { status: 'done' },
    })
    expect(commentDeleteManyMock).not.toHaveBeenCalled()
  })

  it('命中违规后硬删除评论子树', async () => {
    moderationFindManyMock.mockResolvedValue([job({ commentId: 20 })])
    commentFindUniqueMock.mockResolvedValue({ id: 20, content: '违规内容', quote: '引用', isAi: false })
    stubFetchOutcome({ verdict: 'block', category: 'porn' })

    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 1, allowed: 0, blocked: 1, failed: 0, skipped: false })
    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(aiReplyDeleteManyMock).toHaveBeenCalledWith({ where: { triggerCommentId: { in: [20] } } })
    expect(moderationDeleteManyMock).toHaveBeenCalledWith({ where: { commentId: { in: [20] } } })
    expect(commentDeleteManyMock).toHaveBeenCalledWith({ where: { id: 20 } })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).quote).toBe('引用')
  })

  it('上游失败会按退避重新排队而不是删除评论', async () => {
    moderationFindManyMock.mockResolvedValue([job()])
    commentFindUniqueMock.mockResolvedValue({ id: 10, content: '正常评论', quote: null, isAi: false })
    stubFetchOutcome({ error: 'UPSTREAM_ERROR' }, 502)

    const before = Date.now()
    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 1, allowed: 0, blocked: 0, failed: 0, skipped: false })
    expect(commentDeleteManyMock).not.toHaveBeenCalled()
    const retryCall = moderationUpdateManyMock.mock.calls.find(
      (call) => call[0].data?.status === 'pending' && call[0].where?.id === 1,
    )
    if (!retryCall) throw new Error('retry update not found')
    expect(retryCall[0].where).toEqual({ id: 1, status: 'processing' })
    expect(retryCall[0].data.nextAttemptAt).toBeInstanceOf(Date)
    expect(retryCall[0].data.nextAttemptAt.getTime()).toBeGreaterThanOrEqual(before + 60_000 - 1000)
  })

  it('遇到 429 每日上限时至少等待一小时再重试', async () => {
    moderationFindManyMock.mockResolvedValue([job()])
    commentFindUniqueMock.mockResolvedValue({ id: 10, content: '正常评论', quote: null, isAi: false })
    stubFetchOutcome({ error: 'SERVICE_DAILY_LIMIT' }, 429)

    const before = Date.now()
    await processModerationQueueOnce()

    const retryCall = moderationUpdateManyMock.mock.calls.find(
      (call) => call[0].data?.status === 'pending' && call[0].where?.id === 1,
    )
    if (!retryCall) throw new Error('retry update not found')
    expect(retryCall[0].data.nextAttemptAt.getTime()).toBeGreaterThanOrEqual(before + 60 * 60 * 1000 - 1000)
  })

  it('连续失败达到上限后标记 failed，并保留评论', async () => {
    moderationFindManyMock.mockResolvedValue([job({ attempts: moderationRules.maxAttempts - 1 })])
    commentFindUniqueMock.mockResolvedValue({ id: 10, content: '正常评论', quote: null, isAi: false })
    stubFetchOutcome({ error: 'UPSTREAM_ERROR' }, 502)

    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 1, allowed: 0, blocked: 0, failed: 1, skipped: false })
    expect(moderationUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 1, status: 'processing' },
      data: { status: 'failed' },
    })
    expect(commentUpdateManyMock).not.toHaveBeenCalled()
    expect(commentDeleteManyMock).not.toHaveBeenCalled()
  })

  it('终态失败命中规则兜底时硬删除子树', async () => {
    // 与 moderation-rules.ts 中反转存储的词项保持一致，测试里不出现敏感词明文。
    const blockedContent = Array.from('府政翻推').reverse().join('')
    moderationFindManyMock.mockResolvedValue([job({ attempts: moderationRules.maxAttempts - 1 })])
    commentFindUniqueMock.mockResolvedValue({ id: 10, content: blockedContent, quote: null, isAi: false })
    stubFetchOutcome({ error: 'UPSTREAM_ERROR' }, 502)

    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 1, allowed: 0, blocked: 1, failed: 0, skipped: false })
    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(aiReplyDeleteManyMock).toHaveBeenCalledWith({ where: { triggerCommentId: { in: [10] } } })
    expect(moderationDeleteManyMock).toHaveBeenCalledWith({ where: { commentId: { in: [10] } } })
    expect(commentDeleteManyMock).toHaveBeenCalledWith({ where: { id: 10 } })
    expect(commentUpdateManyMock).not.toHaveBeenCalled()
    expect(moderationUpdateManyMock).not.toHaveBeenCalledWith({
      where: { id: 1, status: 'processing' },
      data: { status: 'failed' },
    })
  })

  it('AI 回复同样调用审核服务，审核通过后置为 approved 并标记 done', async () => {
    moderationFindManyMock.mockResolvedValue([job()])
    commentFindUniqueMock.mockResolvedValue({ id: 10, content: 'AI reply', quote: null, isAi: true })
    stubFetchOutcome({ verdict: 'allow' })

    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 1, allowed: 1, blocked: 0, failed: 0, skipped: false })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(transactionMock).toHaveBeenCalledTimes(1)
    expect(commentUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { moderationStatus: 'approved' },
    })
    expect(moderationUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 1, status: 'processing' },
      data: { status: 'done' },
    })
  })

  it('评论已被删除时清理队列记录', async () => {
    moderationFindManyMock.mockResolvedValue([job()])
    commentFindUniqueMock.mockResolvedValue(null)

    const result = await processModerationQueueOnce()

    expect(result).toEqual({ processed: 0, allowed: 0, blocked: 0, failed: 0, skipped: false })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(moderationDeleteManyMock).toHaveBeenCalledWith({ where: { id: 1 } })
  })

  it('清理超过七天的 done 记录不影响评论可见性', async () => {
    moderationFindManyMock.mockResolvedValue([])
    moderationTestUtils.resetDoneCleanupForTest()

    await processModerationQueueOnce()

    expect(moderationDeleteManyMock).toHaveBeenCalledTimes(1)
    const call = moderationDeleteManyMock.mock.calls[0][0]
    expect(call.where.status).toBe('done')
    expect(call.where.updatedAt.lt).toBeInstanceOf(Date)
    expect(commentUpdateManyMock).not.toHaveBeenCalled()
    expect(commentDeleteManyMock).not.toHaveBeenCalled()
  })
})
