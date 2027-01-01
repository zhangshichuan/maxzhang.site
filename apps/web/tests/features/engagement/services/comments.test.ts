import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  getRemainingCommentsMock,
  getRemainingCommentsForFingerprintMock,
  findFirstMock,
  commentCreateMock,
  commentLogCreateMock,
  transactionMock,
  enqueueAiReplyMock,
} = vi.hoisted(() => ({
  getRemainingCommentsMock: vi.fn(),
  getRemainingCommentsForFingerprintMock: vi.fn(),
  findFirstMock: vi.fn(),
  commentCreateMock: vi.fn(),
  commentLogCreateMock: vi.fn(),
  transactionMock: vi.fn(),
  enqueueAiReplyMock: vi.fn(),
}))

vi.mock('@/src/features/engagement/queries', () => ({
  getRemainingComments: getRemainingCommentsMock,
  getRemainingCommentsForFingerprint: getRemainingCommentsForFingerprintMock,
}))

vi.mock('@/src/features/engagement/services/ai-reply.server', () => ({
  enqueueAiReply: enqueueAiReplyMock,
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    comment: {
      findFirst: findFirstMock,
      create: commentCreateMock,
    },
    commentLog: {
      create: commentLogCreateMock,
    },
    $transaction: transactionMock,
  },
}))

import { commentAllowsAiReplies } from '@/src/features/engagement/model'
import { addComment, engagementRules, validateCommentInput } from '@/src/features/engagement/services'

const createdAt = new Date('2026-01-01T00:00:00.000Z')

function createdComment(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    slug: 'post-1',
    fingerprint: 'fp-1',
    content: 'hello',
    quote: null,
    quoteStart: null,
    quoteEnd: null,
    quotePrefix: null,
    quoteSuffix: null,
    isAi: false,
    moderationStatus: 'pending',
    createdAt,
    parentId: null,
    ...overrides,
  }
}

describe('评论服务', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    enqueueAiReplyMock.mockResolvedValue({ status: 'skipped' })
    getRemainingCommentsForFingerprintMock.mockResolvedValue(50)
  })

  it('会拒绝缺失指纹的输入', () => {
    expect(validateCommentInput('hello', '')).toEqual({
      ok: false,
      error: 'Invalid fingerprint',
    })
  })

  it('会拒绝去除空白后为空的评论', () => {
    expect(validateCommentInput('   ', 'fp-1')).toEqual({
      ok: false,
      error: 'Comment cannot be empty',
    })
  })

  it('会拒绝超过配置长度上限的评论', () => {
    const result = validateCommentInput('a'.repeat(engagementRules.maxCommentLength + 1), 'fp-1')

    expect(result).toEqual({
      ok: false,
      error: `Comment cannot exceed ${engagementRules.maxCommentLength} characters`,
    })
  })

  it('会为合法评论返回去除空白后的内容', () => {
    expect(validateCommentInput('  hello world  ', 'fp-1')).toEqual({
      ok: true,
      trimmedContent: 'hello world',
    })
  })

  it('会在父评论不存在于同一 slug 下时拒绝回复', async () => {
    findFirstMock.mockResolvedValue(null)

    await expect(addComment('post-1', 'hello', 'fp-1', 42)).resolves.toEqual({
      success: false,
      error: 'Parent comment not found',
    })

    expect(findFirstMock).toHaveBeenCalledWith({
      where: { id: 42, slug: 'post-1', moderationStatus: 'approved' },
    })
    expect(transactionMock).not.toHaveBeenCalled()
  })

  it('只会把已审核通过的评论当作可回复的父评论', async () => {
    const pendingParent = createdComment({ id: 42, moderationStatus: 'pending' })
    // 模拟数据库按 where 过滤：查询带 moderationStatus: 'approved'，待审核父评论不会命中。
    findFirstMock.mockImplementation(async ({ where }: { where: { moderationStatus?: string } }) =>
      where.moderationStatus === pendingParent.moderationStatus ? pendingParent : null,
    )

    await expect(addComment('post-1', 'reply', 'fp-1', 42)).resolves.toEqual({
      success: false,
      error: 'Parent comment not found',
    })

    expect(findFirstMock).toHaveBeenCalledWith({
      where: { id: 42, slug: 'post-1', moderationStatus: 'approved' },
    })
    expect(transactionMock).not.toHaveBeenCalled()
  })

  it('会在单篇文章每日额度耗尽后拒绝评论', async () => {
    getRemainingCommentsMock.mockResolvedValue(0)

    await expect(addComment('post-1', 'hello', 'fp-1')).resolves.toEqual({
      success: false,
      error: `You have reached the maximum of ${engagementRules.maxCommentsPerDay} comments per article in 24 hours. Please try again later.`,
    })

    expect(getRemainingCommentsMock).toHaveBeenCalledWith('post-1', 'fp-1', engagementRules.maxCommentsPerDay)
    expect(transactionMock).not.toHaveBeenCalled()
  })

  it('会在全站指纹每日额度耗尽后拒绝评论', async () => {
    getRemainingCommentsMock.mockResolvedValue(10)
    getRemainingCommentsForFingerprintMock.mockResolvedValue(0)

    await expect(addComment('post-1', 'hello', 'fp-1')).resolves.toEqual({
      success: false,
      error: `You have reached the maximum of ${engagementRules.maxCommentsPerFingerprintPerDay} comments in 24 hours. Please try again later.`,
    })

    expect(getRemainingCommentsForFingerprintMock).toHaveBeenCalledWith(
      'fp-1',
      engagementRules.maxCommentsPerFingerprintPerDay,
    )
    expect(transactionMock).not.toHaveBeenCalled()
  })

  it('会在事务中写入转义后的评论和日志记录', async () => {
    const comment = createdComment({ content: '&lt;b&gt;Hello&lt;/b&gt;' })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([comment])
    getRemainingCommentsMock.mockResolvedValue(3)

    await expect(addComment('post-1', ' <b>Hello</b> ', 'fp-1')).resolves.toEqual({
      success: true,
      remaining: 2,
      comment,
    })

    expect(commentCreateMock).toHaveBeenCalledWith({
      data: {
        slug: 'post-1',
        fingerprint: 'fp-1',
        content: '&lt;b&gt;Hello&lt;/b&gt;',
        quote: null,
        quoteStart: null,
        quoteEnd: null,
        quotePrefix: null,
        quoteSuffix: null,
        parentId: null,
        moderationStatus: 'pending',
        moderation: {
          create: { slug: 'post-1', fingerprint: 'fp-1' },
        },
      },
    })
    expect(commentLogCreateMock).toHaveBeenCalledWith({
      data: {
        fingerprint: 'fp-1',
        slug: 'post-1',
      },
    })
    expect(transactionMock).toHaveBeenCalledWith(['comment-create-op', 'comment-log-op'])
    expect(enqueueAiReplyMock).not.toHaveBeenCalled()
  })

  it('会在写入前转义引用内容并触发 AI 回复', async () => {
    const comment = createdComment({ quote: '&lt;b&gt;Quote&lt;/b&gt;' })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([comment])
    enqueueAiReplyMock.mockResolvedValue({ status: 'queued' })
    getRemainingCommentsMock.mockResolvedValue(3)

    await expect(
      addComment('post-1', 'hello', 'fp-1', undefined, ' <b>Quote</b> ', { quoteStart: 10, quoteEnd: 25 }, 'zh'),
    ).resolves.toEqual({
      success: true,
      remaining: 2,
      comment,
      aiQueued: true,
    })

    expect(commentCreateMock).toHaveBeenCalledWith({
      data: {
        slug: 'post-1',
        fingerprint: 'fp-1',
        content: 'hello',
        quote: '&lt;b&gt;Quote&lt;/b&gt;',
        quoteStart: 10,
        quoteEnd: 25,
        quotePrefix: null,
        quoteSuffix: null,
        parentId: null,
        moderationStatus: 'pending',
        moderation: {
          create: { slug: 'post-1', fingerprint: 'fp-1' },
        },
      },
    })
    expect(enqueueAiReplyMock).toHaveBeenCalledWith(7, 'zh')
  })

  it('会在 AI 回复超出额度时返回额度原因', async () => {
    const comment = createdComment({ quote: '&lt;b&gt;Quote&lt;/b&gt;' })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([comment])
    enqueueAiReplyMock.mockResolvedValue({ status: 'limited', reason: 'DAILY_LIMIT' })
    getRemainingCommentsMock.mockResolvedValue(3)

    await expect(
      addComment('post-1', 'hello', 'fp-1', undefined, ' <b>Quote</b> ', { quoteStart: 10, quoteEnd: 25 }, 'zh'),
    ).resolves.toEqual({
      success: true,
      remaining: 2,
      comment,
      aiError: 'DAILY_LIMIT',
    })

    expect(enqueueAiReplyMock).toHaveBeenCalledWith(7, 'zh')
  })

  it('会在已有 AI 回复时返回已存在的回复', async () => {
    const comment = createdComment({ quote: '&lt;b&gt;Quote&lt;/b&gt;' })
    const aiComment = createdComment({ id: 8, isAi: true, parentId: 7, content: 'AI reply' })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([comment])
    enqueueAiReplyMock.mockResolvedValue({ status: 'existing', comment: aiComment })
    getRemainingCommentsMock.mockResolvedValue(3)

    await expect(
      addComment('post-1', 'hello', 'fp-1', undefined, ' <b>Quote</b> ', { quoteStart: 10, quoteEnd: 25 }, 'zh'),
    ).resolves.toEqual({
      success: true,
      remaining: 2,
      comment,
      aiReply: aiComment,
    })

    expect(enqueueAiReplyMock).toHaveBeenCalledWith(7, 'zh')
  })

  it('会在引用讨论里回复读者和回复 AI 时都继续触发 AI', async () => {
    const humanParent = createdComment({ id: 2, moderationStatus: 'approved' })
    const aiParent = createdComment({ id: 3, isAi: true, moderationStatus: 'approved' })
    const reply = createdComment({ id: 9, parentId: 2 })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([reply])
    getRemainingCommentsMock.mockResolvedValue(3)

    findFirstMock.mockResolvedValueOnce(humanParent)
    await addComment('post-1', 'reply', 'fp-1', 2)
    expect(enqueueAiReplyMock).toHaveBeenCalledWith(9, undefined)

    findFirstMock.mockResolvedValueOnce(aiParent)
    await addComment('post-1', 'reply', 'fp-1', 3)
    expect(enqueueAiReplyMock).toHaveBeenCalledTimes(2)
    expect(enqueueAiReplyMock).toHaveBeenLastCalledWith(9, undefined)
  })

  it('会在品味档案命名空间里回复读者时不触发 AI', async () => {
    const humanParent = createdComment({ id: 2, slug: 'taste:bu-wo-pei', moderationStatus: 'approved' })
    const reply = createdComment({ id: 11, slug: 'taste:bu-wo-pei', parentId: 2 })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([reply])
    getRemainingCommentsMock.mockResolvedValue(3)
    findFirstMock.mockResolvedValueOnce(humanParent)

    await expect(addComment('taste:bu-wo-pei', 'reply', 'fp-1', 2)).resolves.toEqual({
      success: true,
      remaining: 2,
      comment: reply,
    })

    expect(enqueueAiReplyMock).not.toHaveBeenCalled()
  })

  it('会在品味档案命名空间里引用留言时不触发 AI', async () => {
    const comment = createdComment({ id: 12, slug: 'taste:homeland', quote: '&lt;b&gt;Quote&lt;/b&gt;' })
    commentCreateMock.mockReturnValue('comment-create-op')
    commentLogCreateMock.mockReturnValue('comment-log-op')
    transactionMock.mockResolvedValue([comment])
    getRemainingCommentsMock.mockResolvedValue(3)

    await expect(
      addComment(
        'taste:homeland',
        'hello',
        'fp-1',
        undefined,
        ' <b>Quote</b> ',
        { quoteStart: 10, quoteEnd: 25 },
        'zh',
      ),
    ).resolves.toEqual({
      success: true,
      remaining: 2,
      comment,
    })

    expect(commentCreateMock).toHaveBeenCalledWith({
      data: {
        slug: 'taste:homeland',
        fingerprint: 'fp-1',
        content: 'hello',
        quote: '&lt;b&gt;Quote&lt;/b&gt;',
        quoteStart: 10,
        quoteEnd: 25,
        quotePrefix: null,
        quoteSuffix: null,
        parentId: null,
        moderationStatus: 'pending',
        moderation: {
          create: { slug: 'taste:homeland', fingerprint: 'fp-1' },
        },
      },
    })
    expect(enqueueAiReplyMock).not.toHaveBeenCalled()
  })

  it('会只在非品味命名空间允许 AI 回复', () => {
    expect(commentAllowsAiReplies('some-article-slug')).toBe(true)
    expect(commentAllowsAiReplies('taste:bu-wo-pei')).toBe(false)
    expect(commentAllowsAiReplies('taste:homeland')).toBe(false)
  })
})
