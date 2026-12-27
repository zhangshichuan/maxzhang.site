/**
 * SQLite 留存清理
 *
 * 只清理用于去重、每日限额和审核队列的日志类表，控制 sqlite_data 体积：
 * - ViewLog 只服务 24 小时阅读去重，保留 30 天；
 * - CommentLog 只服务 24 小时评论限额，保留 7 天；
 * - AiReply / AiReplyQuota 保留最近 30 天；
 * - CommentModeration 的 done 保留 7 天、failed 保留 30 天；
 * - AdminLoginAttempt 是遗留表，保留 30 天。
 *
 * Comment、PostView、PhotoWork、Photo 等业务与用户数据永远不会在这里删除。
 * SQLite 会复用删除后的空闲页，因此清理后文件不会继续增长，但也不执行 VACUUM。
 */

import { prisma } from '@/src/server/db'

const DAY_MS = 24 * 60 * 60 * 1000

export const retentionRules = {
  viewLogDays: 30,
  commentLogDays: 7,
  aiReplyDays: 30,
  aiReplyQuotaDays: 30,
  moderationDoneDays: 7,
  moderationFailedDays: 30,
  adminLoginAttemptDays: 30,
  intervalMs: 60 * 60 * 1000,
} as const

export interface RetentionCleanupResult {
  viewLogs: number
  commentLogs: number
  aiReplies: number
  aiReplyQuotas: number
  moderationDone: number
  moderationFailed: number
  adminLoginAttempts: number
}

function cutoff(now: Date, days: number): Date {
  return new Date(now.getTime() - days * DAY_MS)
}

function utcDateKey(now: Date, days: number): string {
  return new Date(now.getTime() - days * DAY_MS).toISOString().slice(0, 10)
}

async function prune(label: string, run: () => Promise<{ count: number }>): Promise<number> {
  try {
    const result = await run()
    return result.count
  } catch (error) {
    console.error(`Retention cleanup failed for ${label}:`, error)
    return 0
  }
}

/**
 * 执行一轮清理。每张表独立 try/catch，单表失败不会阻止其他表清理。
 */
export async function runRetentionCleanup(now: Date = new Date()): Promise<RetentionCleanupResult> {
  const viewLogs = await prune('ViewLog', () =>
    prisma.viewLog.deleteMany({
      where: { createdAt: { lt: cutoff(now, retentionRules.viewLogDays) } },
    }),
  )
  const commentLogs = await prune('CommentLog', () =>
    prisma.commentLog.deleteMany({
      where: { createdAt: { lt: cutoff(now, retentionRules.commentLogDays) } },
    }),
  )
  const aiReplies = await prune('AiReply', () =>
    prisma.aiReply.deleteMany({
      where: {
        status: { in: ['done', 'failed'] },
        updatedAt: { lt: cutoff(now, retentionRules.aiReplyDays) },
      },
    }),
  )
  const aiReplyQuotas = await prune('AiReplyQuota', () =>
    prisma.aiReplyQuota.deleteMany({
      where: { date: { lt: utcDateKey(now, retentionRules.aiReplyQuotaDays) } },
    }),
  )
  const moderationDone = await prune('CommentModeration done', () =>
    prisma.commentModeration.deleteMany({
      where: { status: 'done', updatedAt: { lt: cutoff(now, retentionRules.moderationDoneDays) } },
    }),
  )
  const moderationFailed = await prune('CommentModeration failed', () =>
    prisma.commentModeration.deleteMany({
      where: { status: 'failed', updatedAt: { lt: cutoff(now, retentionRules.moderationFailedDays) } },
    }),
  )
  const adminLoginAttempts = await prune('AdminLoginAttempt', () =>
    prisma.adminLoginAttempt.deleteMany({
      where: { createdAt: { lt: cutoff(now, retentionRules.adminLoginAttemptDays) } },
    }),
  )

  return {
    viewLogs,
    commentLogs,
    aiReplies,
    aiReplyQuotas,
    moderationDone,
    moderationFailed,
    adminLoginAttempts,
  }
}

const globalForRetention = globalThis as unknown as {
  retentionLastRunAt?: number
  retentionRunning?: boolean
}

/**
 * 按小时节流触发清理。返回本次启动的清理 Promise；被节流或在途时返回 null。
 * 由服务端请求中间件调用：站点有写入流量时日志表才会增长，清理也随之运行。
 */
export function scheduleRetentionCleanup(now: number = Date.now()): Promise<void> | null {
  if (globalForRetention.retentionRunning) return null
  const lastRunAt = globalForRetention.retentionLastRunAt ?? 0
  if (now - lastRunAt < retentionRules.intervalMs) return null

  globalForRetention.retentionLastRunAt = now
  globalForRetention.retentionRunning = true
  return runRetentionCleanup(new Date(now))
    .then(() => undefined)
    .catch((error: unknown) => {
      console.error('Retention cleanup failed:', error instanceof Error ? error.message : 'UNKNOWN')
    })
    .finally(() => {
      globalForRetention.retentionRunning = false
    })
}

export const retentionTestUtils = {
  reset(): void {
    globalForRetention.retentionLastRunAt = 0
    globalForRetention.retentionRunning = false
  },
}
