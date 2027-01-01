import { beforeEach, describe, expect, it, vi } from 'vitest'

const { commentFindFirstMock, aiReplyFindUniqueMock } = vi.hoisted(() => ({
  commentFindFirstMock: vi.fn(),
  aiReplyFindUniqueMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    comment: {
      findFirst: commentFindFirstMock,
    },
    aiReply: {
      findUnique: aiReplyFindUniqueMock,
    },
  },
}))

import { aiReplyRules, aiReplyTestUtils } from '@/src/features/engagement/services/ai-reply.server'

const { getAiReplyStatusForComment } = aiReplyTestUtils

const UNIQUE_REPLY_TEXT = 'SECRET_AI_REPLY_TEXT_DO_NOT_LEAK_9f3c'

function freshCreatedAt(): Date {
  return new Date(Date.now() - 1_000)
}

function staleCreatedAt(): Date {
  return new Date(Date.now() - aiReplyRules.deadlineMs - 60_000)
}

describe('getAiReplyStatusForComment 状态映射', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    commentFindFirstMock.mockResolvedValue(null)
    aiReplyFindUniqueMock.mockResolvedValue(null)
  })

  it.each([
    ['0', 0],
    ['负数', -1],
    ['更小的负数', -42],
    ['非整数（小数）', 1.5],
    ['非整数（NaN）', Number.NaN],
    ['非整数（Infinity）', Number.POSITIVE_INFINITY],
  ])('非法 commentId（%s）返回 none 且不查询数据库', async (_label, commentId) => {
    const result = await getAiReplyStatusForComment(commentId)

    expect(result).toEqual({ state: 'none' })
    expect(commentFindFirstMock).not.toHaveBeenCalled()
    expect(aiReplyFindUniqueMock).not.toHaveBeenCalled()
  })

  it('没有 AiReply 记录且没有 AI 评论时返回 none', async () => {
    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'none' })
    expect(commentFindFirstMock).toHaveBeenCalledTimes(1)
    expect(commentFindFirstMock).toHaveBeenCalledWith({
      where: { parentId: 42, isAi: true },
      orderBy: { id: 'asc' },
      select: { id: true, moderationStatus: true },
    })
    expect(aiReplyFindUniqueMock).toHaveBeenCalledTimes(1)
    expect(aiReplyFindUniqueMock).toHaveBeenCalledWith({ where: { triggerCommentId: 42 } })
  })

  it('AiReply 为 pending 且刚创建时返回 queued', async () => {
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status: 'pending',
      createdAt: freshCreatedAt(),
      error: null,
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'queued' })
  })

  it('AiReply 为 processing 且刚创建时返回 generating', async () => {
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status: 'processing',
      createdAt: freshCreatedAt(),
      error: null,
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'generating' })
  })

  it.each(['pending', 'processing'])('AiReply 为 %s 但 createdAt 早于 deadlineMs 时返回 timeout', async (status) => {
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status,
      createdAt: staleCreatedAt(),
      error: null,
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'timeout' })
  })

  it('AiReply 为 limited 时返回 limited（即使记录已很旧）', async () => {
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status: 'limited',
      createdAt: staleCreatedAt(),
      error: 'DAILY_LIMIT',
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'limited' })
  })

  it('AiReply 为 failed 且没有 AI 评论时返回 timeout', async () => {
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status: 'failed',
      createdAt: freshCreatedAt(),
      error: 'UPSTREAM_ERROR',
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'timeout' })
  })

  it('AiReply 为 done 但尚无 AI 评论时返回 timeout', async () => {
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status: 'done',
      createdAt: freshCreatedAt(),
      error: null,
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'timeout' })
  })

  it('AI 评论存在但 moderationStatus 为 pending 时返回 moderating', async () => {
    commentFindFirstMock.mockResolvedValue({ id: 77, moderationStatus: 'pending' })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'moderating' })
    expect(aiReplyFindUniqueMock).not.toHaveBeenCalled()
  })

  it('AI 评论存在但 moderationStatus 为 blocked（未审核通过）时返回 moderating', async () => {
    commentFindFirstMock.mockResolvedValue({ id: 77, moderationStatus: 'blocked' })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'moderating' })
  })

  it('AI 评论存在且 moderationStatus 为 approved 时返回 ready', async () => {
    commentFindFirstMock.mockResolvedValue({ id: 77, moderationStatus: 'approved' })
    aiReplyFindUniqueMock.mockResolvedValue({
      triggerCommentId: 42,
      status: 'done',
      createdAt: freshCreatedAt(),
      error: null,
    })

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: 'ready' })
    expect(aiReplyFindUniqueMock).not.toHaveBeenCalled()
  })
})

describe('getAiReplyStatusForComment 载荷边界', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    commentFindFirstMock.mockResolvedValue(null)
    aiReplyFindUniqueMock.mockResolvedValue(null)
  })

  it.each([
    ['ready', 'approved', null],
    ['moderating', 'pending', null],
    ['queued', null, { status: 'pending', createdAt: freshCreatedAt(), error: UNIQUE_REPLY_TEXT }],
    ['timeout', null, { status: 'failed', createdAt: freshCreatedAt(), error: UNIQUE_REPLY_TEXT }],
    ['limited', null, { status: 'limited', createdAt: freshCreatedAt(), error: UNIQUE_REPLY_TEXT }],
  ])('状态 %s 只返回 state 字段且不泄漏评论或回复正文', async (expectedState, moderationStatus, job) => {
    if (moderationStatus) {
      commentFindFirstMock.mockResolvedValue({
        id: 77,
        moderationStatus,
        content: UNIQUE_REPLY_TEXT,
        quote: UNIQUE_REPLY_TEXT,
        fingerprint: 'night-instrument-ai',
      })
    }
    if (job) {
      aiReplyFindUniqueMock.mockResolvedValue({ triggerCommentId: 42, ...job })
    }

    const result = await getAiReplyStatusForComment(42)

    expect(result).toEqual({ state: expectedState })
    expect(Object.keys(result)).toEqual(['state'])
    expect(JSON.stringify(result)).not.toContain(UNIQUE_REPLY_TEXT)
  })
})
