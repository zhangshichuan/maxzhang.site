import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  transactionMock,
  findUniqueMock,
  countMock,
  createMock,
  updateMock,
  updateManyMock,
  upsertMock,
  quotaUpsertMock,
  quotaUpdateManyMock,
} = vi.hoisted(() => ({
  transactionMock: vi.fn(),
  findUniqueMock: vi.fn(),
  countMock: vi.fn(),
  createMock: vi.fn(),
  updateMock: vi.fn(),
  updateManyMock: vi.fn(),
  upsertMock: vi.fn(),
  quotaUpsertMock: vi.fn(),
  quotaUpdateManyMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    $transaction: transactionMock,
    aiReply: {
      findUnique: findUniqueMock,
      count: countMock,
      create: createMock,
      update: updateMock,
      updateMany: updateManyMock,
      upsert: upsertMock,
    },
    aiReplyQuota: {
      upsert: quotaUpsertMock,
      updateMany: quotaUpdateManyMock,
    },
  },
}))

import { aiReplyRules, aiReplyTestUtils } from '@/src/features/engagement/services/ai-reply.server'

const tx = {
  aiReply: {
    findUnique: findUniqueMock,
    count: countMock,
    create: createMock,
    update: updateMock,
    updateMany: updateManyMock,
    upsert: upsertMock,
  },
  aiReplyQuota: {
    upsert: quotaUpsertMock,
    updateMany: quotaUpdateManyMock,
  },
}

describe('AI 回复每日硬门禁', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    transactionMock.mockImplementation(async (callback: (client: typeof tx) => unknown) => callback(tx))
  })

  it('会在全局额度用完后拒绝占坑并记录 limited，不递增额度', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValue(0)
    quotaUpdateManyMock.mockResolvedValue({ count: 0 })

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'DAILY_LIMIT',
    })
    expect(createMock).not.toHaveBeenCalled()
    expect(updateMock).not.toHaveBeenCalled()
    expect(quotaUpsertMock).toHaveBeenCalledWith({
      where: { date: expect.any(String) },
      create: { date: expect.any(String), used: 0 },
      update: {},
    })
    expect(quotaUpdateManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ used: { lt: expect.any(Number) } }),
        data: { used: { increment: 1 } },
      }),
    )
    expect(upsertMock).toHaveBeenCalledWith({
      where: { triggerCommentId: 1 },
      create: expect.objectContaining({
        triggerCommentId: 1,
        status: 'limited',
        error: 'DAILY_LIMIT',
        locale: 'zh',
      }),
      update: expect.objectContaining({
        status: 'limited',
        error: 'DAILY_LIMIT',
        locale: 'zh',
      }),
    })
  })

  it('会在单人额度用完后拒绝占坑并记录 limited，不消耗额度', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValue(aiReplyRules.perUserDailyLimit)

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1', 'en')).resolves.toEqual({
      ok: false,
      reason: 'USER_LIMIT',
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
    expect(quotaUpsertMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
    expect(updateMock).not.toHaveBeenCalled()
    expect(upsertMock).toHaveBeenCalledWith({
      where: { triggerCommentId: 1 },
      create: expect.objectContaining({
        triggerCommentId: 1,
        status: 'limited',
        error: 'USER_LIMIT',
        locale: 'en',
      }),
      update: expect.objectContaining({
        status: 'limited',
        error: 'USER_LIMIT',
        locale: 'en',
      }),
    })
  })

  it('会在单篇文章额度用完后拒绝占坑并记录 limited，不消耗额度', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValueOnce(0).mockResolvedValueOnce(aiReplyRules.perArticleDailyLimit)

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'ARTICLE_LIMIT',
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
    expect(quotaUpsertMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
    expect(updateMock).not.toHaveBeenCalled()
    expect(upsertMock).toHaveBeenCalledWith({
      where: { triggerCommentId: 1 },
      create: expect.objectContaining({
        triggerCommentId: 1,
        status: 'limited',
        error: 'ARTICLE_LIMIT',
        locale: 'zh',
      }),
      update: expect.objectContaining({
        status: 'limited',
        error: 'ARTICLE_LIMIT',
        locale: 'zh',
      }),
    })
  })

  it('会拒绝重复生成', async () => {
    findUniqueMock.mockResolvedValue({ id: 3, status: 'done', date: '2026-12-08' })

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'DUPLICATE',
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
    expect(upsertMock).not.toHaveBeenCalled()
  })

  it('已有 pending 或 processing 任务时返回 PENDING 且不重复占额', async () => {
    findUniqueMock.mockResolvedValueOnce({ id: 3, status: 'pending', date: '2026-12-08' })
    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'PENDING',
    })

    findUniqueMock.mockResolvedValueOnce({ id: 3, status: 'processing', date: '2026-12-08' })
    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'PENDING',
    })

    expect(countMock).not.toHaveBeenCalled()
    expect(quotaUpsertMock).not.toHaveBeenCalled()
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
    expect(updateMock).not.toHaveBeenCalled()
    expect(upsertMock).not.toHaveBeenCalled()
  })

  it('failed 或 limited 的旧记录在额度充足时可以重试', async () => {
    findUniqueMock.mockResolvedValueOnce({ id: 9, status: 'failed', date: '2026-12-08' })
    countMock.mockResolvedValue(2)
    quotaUpdateManyMock.mockResolvedValue({ count: 1 })
    updateMock.mockResolvedValue({ id: 9 })

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: true,
      id: 9,
    })

    findUniqueMock.mockResolvedValueOnce({ id: 9, status: 'limited', date: '2026-12-08' })
    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1', 'en')).resolves.toEqual({
      ok: true,
      id: 9,
    })

    expect(createMock).not.toHaveBeenCalled()
    expect(updateMock).toHaveBeenCalledTimes(2)
    expect(updateMock).toHaveBeenLastCalledWith({
      where: { triggerCommentId: 1 },
      data: expect.objectContaining({ locale: 'en', status: 'pending', error: null, attempts: 0 }),
    })
    expect(upsertMock).not.toHaveBeenCalled()
  })

  it('会原子占用成功并返回 reservation id', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValue(2)
    quotaUpdateManyMock.mockResolvedValue({ count: 1 })
    createMock.mockResolvedValue({ id: 9 })

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: true,
      id: 9,
    })
    expect(createMock).toHaveBeenCalledWith({
      data: expect.objectContaining({
        triggerCommentId: 1,
        slug: 'post-1',
        locale: 'zh',
        status: 'pending',
        error: null,
        attempts: 0,
      }),
    })
    expect(quotaUpsertMock).toHaveBeenCalled()
    expect(quotaUpdateManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ used: { lt: expect.any(Number) } }),
        data: { used: { increment: 1 } },
      }),
    )
    expect(upsertMock).not.toHaveBeenCalled()
  })

  it('失败时会释放占坑', async () => {
    findUniqueMock.mockResolvedValue({ id: 9, status: 'pending', date: '2026-12-08' })
    updateManyMock.mockResolvedValue({ count: 1 })

    await expect(aiReplyTestUtils.releaseAiReply(9, 'UPSTREAM_ERROR')).resolves.toBe(true)

    expect(updateManyMock).toHaveBeenCalledWith({
      where: { id: 9, status: { in: ['pending', 'processing'] } },
      data: { status: 'failed', error: 'UPSTREAM_ERROR' },
    })
    expect(quotaUpdateManyMock).toHaveBeenCalledWith({
      where: { date: '2026-12-08', used: { gt: 0 } },
      data: { used: { decrement: 1 } },
    })
  })

  it('释放占坑未命中 pending 或 processing 时不再回退额度', async () => {
    findUniqueMock.mockResolvedValue({ id: 9, status: 'done', date: '2026-12-08' })
    updateManyMock.mockResolvedValue({ count: 0 })

    await expect(aiReplyTestUtils.releaseAiReply(9, 'UPSTREAM_ERROR')).resolves.toBe(false)

    expect(updateManyMock).toHaveBeenCalledWith({
      where: { id: 9, status: { in: ['pending', 'processing'] } },
      data: { status: 'failed', error: 'UPSTREAM_ERROR' },
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
  })
})
