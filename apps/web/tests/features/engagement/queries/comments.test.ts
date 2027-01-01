import { beforeEach, describe, expect, it, vi } from 'vitest'

const { commentFindManyMock, commentCountMock, commentGroupByMock } = vi.hoisted(() => ({
  commentFindManyMock: vi.fn(),
  commentCountMock: vi.fn(),
  commentGroupByMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    comment: {
      findMany: commentFindManyMock,
      count: commentCountMock,
      groupBy: commentGroupByMock,
    },
  },
}))

import { buildCommentTree } from '@/src/features/engagement/queries'
import { getCommentCount, getCommentCounts, getComments } from '@/src/features/engagement/queries/comments.server'

describe('评论树构建', () => {
  it('会递归地将回复挂到对应父评论下', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z')
    const tree = buildCommentTree([
      {
        id: 1,
        slug: 'post',
        fingerprint: 'root',
        content: 'root',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        isAi: false,
        createdAt,
        parentId: null,
      },
      {
        id: 2,
        slug: 'post',
        fingerprint: 'child',
        content: 'child',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        isAi: false,
        createdAt,
        parentId: 1,
      },
      {
        id: 3,
        slug: 'post',
        fingerprint: 'leaf',
        content: 'leaf',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        isAi: false,
        createdAt,
        parentId: 2,
      },
    ])

    expect(tree).toHaveLength(1)
    expect(tree[0].replies).toHaveLength(1)
    expect(tree[0].replies[0].id).toBe(2)
    expect(tree[0].replies[0].replies[0].id).toBe(3)
  })

  it('会忽略找不到父评论的孤儿回复', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z')
    const tree = buildCommentTree([
      {
        id: 1,
        slug: 'post',
        fingerprint: 'root',
        content: 'root',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        isAi: false,
        createdAt,
        parentId: null,
      },
      {
        id: 2,
        slug: 'post',
        fingerprint: 'orphan',
        content: 'orphan',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        isAi: false,
        createdAt,
        parentId: 999,
      },
    ])

    expect(tree).toHaveLength(1)
    expect(tree[0].id).toBe(1)
    expect(tree[0].replies).toHaveLength(0)
  })
})

describe('评论读路径只返回已审核评论', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('getComments 只查询已审核评论并构建评论树', async () => {
    commentFindManyMock.mockResolvedValue([
      {
        id: 1,
        slug: 'post-1',
        fingerprint: 'fp-1',
        content: 'approved root',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        isAi: false,
        moderationStatus: 'approved',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        parentId: null,
      },
    ])

    const tree = await getComments('post-1')

    expect(commentFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: 'post-1', moderationStatus: 'approved' },
      }),
    )
    expect(tree).toHaveLength(1)
    expect(tree[0].id).toBe(1)
    expect(tree[0].replies).toEqual([])
  })

  it('getCommentCount 只统计已审核评论', async () => {
    commentCountMock.mockResolvedValue(3)

    await expect(getCommentCount('post-1')).resolves.toBe(3)

    expect(commentCountMock).toHaveBeenCalledWith({
      where: { slug: 'post-1', moderationStatus: 'approved' },
    })
  })

  it('getCommentCounts 按 slug 归约已审核评论数量', async () => {
    commentGroupByMock.mockResolvedValue([
      { slug: 'a', _count: { id: 2 } },
      { slug: 'b', _count: { id: 5 } },
    ])

    await expect(getCommentCounts(['a', 'b'])).resolves.toEqual({ a: 2, b: 5 })

    expect(commentGroupByMock).toHaveBeenCalledWith({
      by: ['slug'],
      _count: { id: true },
      where: { slug: { in: ['a', 'b'] }, moderationStatus: 'approved' },
    })
  })
})
