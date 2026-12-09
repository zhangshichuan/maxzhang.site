import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  transactionMock,
  findUniqueMock,
  countMock,
  createMock,
  updateMock,
  updateManyMock,
  quotaUpsertMock,
  quotaUpdateManyMock,
} = vi.hoisted(() => ({
  transactionMock: vi.fn(),
  findUniqueMock: vi.fn(),
  countMock: vi.fn(),
  createMock: vi.fn(),
  updateMock: vi.fn(),
  updateManyMock: vi.fn(),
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

  it('会在全局额度用完后拒绝占坑', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValue(0)
    quotaUpdateManyMock.mockResolvedValue({ count: 0 })

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'DAILY_LIMIT',
    })
    expect(createMock).not.toHaveBeenCalled()
  })

  it('会在单人额度用完后拒绝占坑', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValue(aiReplyRules.perUserDailyLimit)

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'USER_LIMIT',
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
  })

  it('会在单篇文章额度用完后拒绝占坑', async () => {
    findUniqueMock.mockResolvedValue(null)
    countMock.mockResolvedValueOnce(0).mockResolvedValueOnce(aiReplyRules.perArticleDailyLimit)

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'ARTICLE_LIMIT',
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
  })

  it('会拒绝重复生成', async () => {
    findUniqueMock.mockResolvedValue({ id: 3, status: 'done', date: '2026-12-08' })

    await expect(aiReplyTestUtils.reserveAiReply(1, 'fp-1', 'post-1')).resolves.toEqual({
      ok: false,
      reason: 'DUPLICATE',
    })
    expect(quotaUpdateManyMock).not.toHaveBeenCalled()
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
      data: expect.objectContaining({ slug: 'post-1' }),
    })
    expect(quotaUpsertMock).toHaveBeenCalled()
    expect(quotaUpdateManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ used: { lt: expect.any(Number) } }),
        data: { used: { increment: 1 } },
      }),
    )
  })

  it('失败时会释放占坑', async () => {
    findUniqueMock.mockResolvedValue({ id: 9, status: 'pending', date: '2026-12-08' })
    updateManyMock.mockResolvedValue({ count: 1 })

    await aiReplyTestUtils.releaseAiReply(9, 'UPSTREAM_ERROR')

    expect(updateManyMock).toHaveBeenCalledWith({
      where: { id: 9, status: 'pending' },
      data: { status: 'failed', error: 'UPSTREAM_ERROR' },
    })
    expect(quotaUpdateManyMock).toHaveBeenCalledWith({
      where: { date: '2026-12-08', used: { gt: 0 } },
      data: { used: { decrement: 1 } },
    })
  })
})
