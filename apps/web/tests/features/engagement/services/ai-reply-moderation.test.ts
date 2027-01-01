import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  commentFindFirstMock,
  commentFindManyMock,
  commentCreateMock,
  aiReplyFindUniqueMock,
  aiReplyUpdateManyMock,
  transactionMock,
} = vi.hoisted(() => ({
  commentFindFirstMock: vi.fn(),
  commentFindManyMock: vi.fn(),
  commentCreateMock: vi.fn(),
  aiReplyFindUniqueMock: vi.fn(),
  aiReplyUpdateManyMock: vi.fn(),
  transactionMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    comment: {
      findFirst: commentFindFirstMock,
      findMany: commentFindManyMock,
      create: commentCreateMock,
    },
    $transaction: transactionMock,
  },
}))

import type { Comment } from '@/src/features/engagement/model'
import { aiReplyTestUtils } from '@/src/features/engagement/services/ai-reply.server'

function makeComment(overrides: Partial<Comment> & { id: number }): Comment {
  return {
    slug: 'post-1',
    fingerprint: 'fp-reader',
    content: '评论正文',
    quote: null,
    quoteStart: null,
    quoteEnd: null,
    quotePrefix: null,
    quoteSuffix: null,
    isAi: false,
    moderationStatus: 'approved',
    createdAt: new Date('2027-01-01T00:00:00.000Z'),
    parentId: null,
    ...overrides,
  }
}

const tx = {
  aiReply: {
    findUnique: aiReplyFindUniqueMock,
    updateMany: aiReplyUpdateManyMock,
  },
  comment: {
    findFirst: commentFindFirstMock,
    create: commentCreateMock,
  },
}

describe('AI 回复先审后发', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    commentFindFirstMock.mockResolvedValue(null)
    commentFindManyMock.mockResolvedValue([])
    commentCreateMock.mockResolvedValue(null)
    aiReplyFindUniqueMock.mockResolvedValue(null)
    aiReplyUpdateManyMock.mockResolvedValue({ count: 0 })
    transactionMock.mockImplementation(async (callback: (client: typeof tx) => unknown) => callback(tx))
  })

  it('向上加载线程路径时只接受审核通过的父评论', async () => {
    const trigger = makeComment({ id: 5, parentId: 4, content: '触发评论' })
    commentFindFirstMock.mockResolvedValue(null)

    const path = await aiReplyTestUtils.loadThreadPath(trigger)

    expect(commentFindFirstMock).toHaveBeenCalledTimes(1)
    expect(commentFindFirstMock).toHaveBeenCalledWith({
      where: { id: 4, moderationStatus: 'approved' },
    })
    expect(path).toEqual([trigger])
    expect(path.map((comment) => comment.id)).toEqual([5])
  })

  it('加载线程上下文时只拉取审核通过的同线程分支', async () => {
    const root = makeComment({
      id: 1,
      parentId: null,
      quote: '被引用的段落',
      createdAt: new Date('2027-01-01T00:00:00.000Z'),
    })
    const trigger = makeComment({
      id: 5,
      parentId: 1,
      createdAt: new Date('2027-01-01T00:01:00.000Z'),
    })
    commentFindManyMock.mockResolvedValue([])

    const context = await aiReplyTestUtils.loadThreadContext(root, [root, trigger], trigger)

    expect(commentFindManyMock).toHaveBeenCalledTimes(1)
    expect(commentFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          parentId: { in: [1] },
          moderationStatus: 'approved',
        }),
      }),
    )
    expect(context.map((comment) => comment.id)).toEqual([1, 5])
  })

  it('写入 AI 回复时标记 pending 并在同一事务创建审核任务', async () => {
    const rawContent = '<b>你好</b> & "世界"'
    const escapedContent = '&lt;b&gt;你好&lt;/b&gt; &amp; &quot;世界&quot;'
    const created = makeComment({
      id: 77,
      content: escapedContent,
      fingerprint: 'night-instrument-ai',
      isAi: true,
      parentId: 5,
      moderationStatus: 'pending',
    })
    aiReplyFindUniqueMock.mockResolvedValue({ id: 1, status: 'processing' })
    aiReplyUpdateManyMock.mockResolvedValue({ count: 1 })
    commentCreateMock.mockResolvedValue(created)

    const result = await aiReplyTestUtils.completeAiReply(1, 5, 'post-1', rawContent)

    expect(result).toBe(created)
    expect(aiReplyUpdateManyMock).toHaveBeenCalledWith({
      where: { id: 1, status: 'processing' },
      data: { status: 'done', error: null },
    })
    expect(commentCreateMock).toHaveBeenCalledTimes(1)
    expect(commentCreateMock).toHaveBeenCalledWith({
      data: expect.objectContaining({
        slug: 'post-1',
        fingerprint: 'night-instrument-ai',
        isAi: true,
        parentId: 5,
        moderationStatus: 'pending',
        content: escapedContent,
        moderation: {
          create: { slug: 'post-1', fingerprint: 'night-instrument-ai' },
        },
      }),
    })
    const data = commentCreateMock.mock.calls[0]?.[0]?.data
    expect(data?.content).not.toBe(rawContent)
  })
})
