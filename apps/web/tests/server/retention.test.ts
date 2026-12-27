import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const {
  viewLogDeleteManyMock,
  commentLogDeleteManyMock,
  aiReplyDeleteManyMock,
  aiReplyQuotaDeleteManyMock,
  commentModerationDeleteManyMock,
  adminLoginAttemptDeleteManyMock,
} = vi.hoisted(() => ({
  viewLogDeleteManyMock: vi.fn(),
  commentLogDeleteManyMock: vi.fn(),
  aiReplyDeleteManyMock: vi.fn(),
  aiReplyQuotaDeleteManyMock: vi.fn(),
  commentModerationDeleteManyMock: vi.fn(),
  adminLoginAttemptDeleteManyMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    viewLog: { deleteMany: viewLogDeleteManyMock },
    commentLog: { deleteMany: commentLogDeleteManyMock },
    aiReply: { deleteMany: aiReplyDeleteManyMock },
    aiReplyQuota: { deleteMany: aiReplyQuotaDeleteManyMock },
    commentModeration: { deleteMany: commentModerationDeleteManyMock },
    adminLoginAttempt: { deleteMany: adminLoginAttemptDeleteManyMock },
  },
}))

import {
  retentionRules,
  retentionTestUtils,
  runRetentionCleanup,
  scheduleRetentionCleanup,
} from '@/src/server/retention.server'

const NOW = new Date('2026-06-01T12:00:00.000Z')
const DAY_MS = 24 * 60 * 60 * 1000
const daysBefore = (days: number) => new Date(NOW.getTime() - days * DAY_MS)

function stubCounts() {
  viewLogDeleteManyMock.mockResolvedValue({ count: 1 })
  commentLogDeleteManyMock.mockResolvedValue({ count: 2 })
  aiReplyDeleteManyMock.mockResolvedValue({ count: 3 })
  aiReplyQuotaDeleteManyMock.mockResolvedValue({ count: 4 })
  commentModerationDeleteManyMock.mockResolvedValueOnce({ count: 5 }).mockResolvedValueOnce({ count: 6 })
  adminLoginAttemptDeleteManyMock.mockResolvedValue({ count: 7 })
}

describe('SQLite 留存清理', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    retentionTestUtils.reset()
    stubCounts()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('按各表保留期与状态过滤过期日志、配额和队列记录', async () => {
    const result = await runRetentionCleanup(NOW)

    expect(viewLogDeleteManyMock).toHaveBeenCalledWith({
      where: { createdAt: { lt: daysBefore(retentionRules.viewLogDays) } },
    })
    expect(commentLogDeleteManyMock).toHaveBeenCalledWith({
      where: { createdAt: { lt: daysBefore(retentionRules.commentLogDays) } },
    })
    expect(aiReplyDeleteManyMock).toHaveBeenCalledWith({
      where: {
        status: { in: ['done', 'failed'] },
        updatedAt: { lt: daysBefore(retentionRules.aiReplyDays) },
      },
    })
    expect(aiReplyQuotaDeleteManyMock).toHaveBeenCalledWith({
      where: { date: { lt: '2026-05-02' } },
    })
    expect(commentModerationDeleteManyMock).toHaveBeenNthCalledWith(1, {
      where: { status: 'done', updatedAt: { lt: daysBefore(retentionRules.moderationDoneDays) } },
    })
    expect(commentModerationDeleteManyMock).toHaveBeenNthCalledWith(2, {
      where: { status: 'failed', updatedAt: { lt: daysBefore(retentionRules.moderationFailedDays) } },
    })
    expect(adminLoginAttemptDeleteManyMock).toHaveBeenCalledWith({
      where: { createdAt: { lt: daysBefore(retentionRules.adminLoginAttemptDays) } },
    })
    expect(result).toEqual({
      viewLogs: 1,
      commentLogs: 2,
      aiReplies: 3,
      aiReplyQuotas: 4,
      moderationDone: 5,
      moderationFailed: 6,
      adminLoginAttempts: 7,
    })
  })

  it('单表失败时记录错误并继续清理其他表', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    commentLogDeleteManyMock.mockRejectedValue(new Error('database busy'))

    const result = await runRetentionCleanup(NOW)

    expect(result.commentLogs).toBe(0)
    expect(result.viewLogs).toBe(1)
    expect(result.aiReplies).toBe(3)
    expect(commentModerationDeleteManyMock).toHaveBeenCalledTimes(2)
    expect(errorSpy).toHaveBeenCalledWith('Retention cleanup failed for CommentLog:', expect.any(Error))
  })

  it('按小时节流并阻止并发执行', async () => {
    const first = scheduleRetentionCleanup(NOW.getTime())
    expect(first).not.toBeNull()
    await first
    expect(viewLogDeleteManyMock).toHaveBeenCalledTimes(1)

    expect(scheduleRetentionCleanup(NOW.getTime() + retentionRules.intervalMs - 1)).toBeNull()
    expect(viewLogDeleteManyMock).toHaveBeenCalledTimes(1)

    const third = scheduleRetentionCleanup(NOW.getTime() + retentionRules.intervalMs)
    expect(third).not.toBeNull()
    await third
    expect(viewLogDeleteManyMock).toHaveBeenCalledTimes(2)
  })
})
