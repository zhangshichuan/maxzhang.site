/**
 * 评论异步审核
 *
 * 评论（含 AI 回复）入库时在同一个事务里写入 CommentModeration 队列，接口立即返回。
 * 后台按队列调用 Go 服务的 /api/v1/comment/moderate：
 * - allow：在同一个事务里把评论置为 approved 并标记 job done；
 * - block：在事务里从数据库硬删除整棵评论子树（含 AI 回复与审核记录）；
 * - 上游失败、超时、限流：按退避重新排队；达到终态失败时评论保持 pending 隐藏，
 *   由规则兜底决定硬删除子树或标记 failed，绝不自动放行。
 *
 * 读者可见性只由 Comment.moderationStatus 决定，清理旧的 done 队列记录不影响可见性。
 * 队列记录只保存 commentId、slug、fingerprint 和状态，不保存评论正文。
 * 日志里也不打印评论内容。
 */

import { unescapeHtml } from '@/src/shared/utils'
import { prisma } from '@/src/server/db'
import { COMMENT_MODERATION_STATUS } from '../model/comment'
import { scheduleAiReplyProcessing } from './ai-reply.server'
import { evaluateModerationFallback } from './moderation-rules'

const MODERATION_PENDING = 'pending'
const MODERATION_PROCESSING = 'processing'
const MODERATION_DONE = 'done'
const MODERATION_FAILED = 'failed'

const DEFAULT_MAX_ATTEMPTS = 8
const DEFAULT_TIMEOUT_MS = 15_000
const DEFAULT_TICK_MS = 5_000
const DEFAULT_BATCH_SIZE = 4
const STALE_PROCESSING_MS = 3 * 60 * 1000
const DONE_CLEANUP_AGE_MS = 7 * 24 * 60 * 60 * 1000
const DONE_CLEANUP_INTERVAL_MS = 60 * 60 * 1000
const MAX_SUBTREE_NODES = 500

// 退避时间：1 分钟、5 分钟、15 分钟、1 小时、4 小时、12 小时、24 小时。
const RETRY_BACKOFF_MS = [
  60_000,
  5 * 60_000,
  15 * 60_000,
  60 * 60_000,
  4 * 60 * 60_000,
  12 * 60 * 60_000,
  24 * 60 * 60_000,
]

const MODERATION_CATEGORIES = new Set(['cn_politics', 'porn', 'violence_terror', 'cult', 'other'])

function envNonNegativeInt(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw === undefined || raw === '') return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

export const moderationRules = {
  maxAttempts: Math.max(1, envNonNegativeInt('MODERATION_MAX_ATTEMPTS', DEFAULT_MAX_ATTEMPTS)),
  timeoutMs: Math.max(1_000, envNonNegativeInt('MODERATION_CLIENT_TIMEOUT_MS', DEFAULT_TIMEOUT_MS)),
  tickMs: Math.max(1_000, envNonNegativeInt('MODERATION_TICK_MS', DEFAULT_TICK_MS)),
  batchSize: Math.max(1, envNonNegativeInt('MODERATION_BATCH_SIZE', DEFAULT_BATCH_SIZE)),
}

type ModerationClient = {
  comment: typeof prisma.comment
  commentModeration: typeof prisma.commentModeration
  aiReply: typeof prisma.aiReply
}

export interface ModerationBatchResult {
  processed: number
  allowed: number
  blocked: number
  failed: number
  skipped: boolean
}

export type ModerationServiceOutcome =
  | { kind: 'allow' }
  | { kind: 'block'; category: string }
  | { kind: 'retry'; reason: string; retryAfterMs?: number }

function delayForAttempt(attempt: number): number {
  const index = Math.min(Math.max(attempt - 1, 0), RETRY_BACKOFF_MS.length - 1)
  return RETRY_BACKOFF_MS[index]
}

export function parseModerationServicePayload(payload: unknown): ModerationServiceOutcome {
  if (typeof payload !== 'object' || payload === null) {
    return { kind: 'retry', reason: 'INVALID_PAYLOAD' }
  }
  const record = payload as { verdict?: unknown; category?: unknown }
  if (record.verdict === 'allow') {
    return { kind: 'allow' }
  }
  if (record.verdict === 'block') {
    const rawCategory = typeof record.category === 'string' ? record.category.trim().toLowerCase() : ''
    const category = MODERATION_CATEGORIES.has(rawCategory) ? rawCategory : 'other'
    return { kind: 'block', category }
  }
  return { kind: 'retry', reason: 'INVALID_VERDICT' }
}

async function callModerationService(content: string, quote: string): Promise<ModerationServiceOutcome> {
  const baseUrl = (process.env.CHAT_BASE_URL ?? 'http://localhost:9000').replace(/\/$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), moderationRules.timeoutMs)

  try {
    let response: Response
    try {
      response = await fetch(baseUrl + '/api/v1/comment/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, quote, locale: 'zh' }),
        signal: controller.signal,
      })
    } catch {
      return { kind: 'retry', reason: 'NETWORK_ERROR' }
    }

    if (response.status === 429) {
      let code = ''
      try {
        const payload = (await response.json()) as { error?: unknown }
        code = typeof payload.error === 'string' ? payload.error : ''
      } catch {
        code = ''
      }
      const retryAfterMs = code === 'SERVICE_DAILY_LIMIT' ? 60 * 60 * 1000 : 60_000
      return { kind: 'retry', reason: code || 'RATE_LIMITED', retryAfterMs }
    }

    if (!response.ok) {
      return { kind: 'retry', reason: 'UPSTREAM_' + response.status }
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      return { kind: 'retry', reason: 'INVALID_JSON' }
    }
    return parseModerationServicePayload(payload)
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 从数据库硬删除某条评论及其全部子孙评论。
 * 先删 AI 回复预占记录与审核队列记录，再按叶子到根的顺序删评论，
 * 保证外键约束不会挡住删除，也不留下孤儿记录。
 */
export async function hardDeleteCommentSubtree(commentId: number, client: ModerationClient = prisma): Promise<number> {
  const ids: number[] = []
  let frontier = [commentId]

  while (frontier.length > 0 && ids.length < MAX_SUBTREE_NODES) {
    const remaining = MAX_SUBTREE_NODES - ids.length
    const batch = frontier.slice(0, remaining)
    ids.push(...batch)
    const children = await client.comment.findMany({
      where: { parentId: { in: batch } },
      select: { id: true },
    })
    frontier = children.map((child) => child.id).filter((id) => !ids.includes(id))
  }

  if (ids.length === 0) return 0

  await client.aiReply.deleteMany({ where: { triggerCommentId: { in: ids } } })
  await client.commentModeration.deleteMany({ where: { commentId: { in: ids } } })
  for (const id of [...ids].reverse()) {
    await client.comment.deleteMany({ where: { id } })
  }
  return ids.length
}

async function recoverStaleJobs(now: Date): Promise<number> {
  const cutoff = new Date(now.getTime() - STALE_PROCESSING_MS)
  const result = await prisma.commentModeration.updateMany({
    where: { status: MODERATION_PROCESSING, updatedAt: { lt: cutoff } },
    data: { status: MODERATION_PENDING, nextAttemptAt: now },
  })
  if (result.count > 0) {
    console.warn('Recovered stale moderation jobs:', result.count)
  }
  return result.count
}

let lastDoneCleanupAt = Date.now()

async function cleanupOldDoneJobs(now: Date): Promise<void> {
  if (now.getTime() - lastDoneCleanupAt < DONE_CLEANUP_INTERVAL_MS) return
  lastDoneCleanupAt = now.getTime()
  try {
    await prisma.commentModeration.deleteMany({
      where: { status: MODERATION_DONE, updatedAt: { lt: new Date(now.getTime() - DONE_CLEANUP_AGE_MS) } },
    })
  } catch (error) {
    console.error('Failed to clean old moderation jobs:', error)
  }
}

async function approveCommentAndMarkJobDone(jobId: number, commentId: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.comment.updateMany({
      where: { id: commentId },
      data: { moderationStatus: COMMENT_MODERATION_STATUS.approved },
    })
    await tx.commentModeration.updateMany({
      where: { id: jobId, status: MODERATION_PROCESSING },
      data: { status: MODERATION_DONE },
    })
  })
}

async function finalizeTerminalFailure(
  jobId: number,
  commentId: number,
  reason: string,
): Promise<'failed' | 'blocked'> {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, content: true, quote: true },
  })
  if (!comment) {
    await prisma.commentModeration.updateMany({
      where: { id: jobId, status: MODERATION_PROCESSING },
      data: { status: MODERATION_FAILED },
    })
    return 'failed'
  }

  const content = unescapeHtml(comment.content).trim()
  const quote = comment.quote ? unescapeHtml(comment.quote).trim() : ''
  const verdict = evaluateModerationFallback(content, quote)
  if (verdict === 'block') {
    await prisma.$transaction(async (tx) => {
      await hardDeleteCommentSubtree(commentId, tx)
    })
    console.warn('Moderation fallback removed comment subtree:', jobId)
    return 'blocked'
  }

  await prisma.commentModeration.updateMany({
    where: { id: jobId, status: MODERATION_PROCESSING },
    data: { status: MODERATION_FAILED },
  })
  console.error('Moderation job failed after max attempts:', jobId, reason)
  return 'failed'
}

async function retryOrFailJob(
  jobId: number,
  commentId: number,
  attempts: number,
  reason: string,
  now: Date,
  retryAfterMs?: number,
): Promise<'retry' | 'failed' | 'blocked'> {
  if (attempts >= moderationRules.maxAttempts) {
    return finalizeTerminalFailure(jobId, commentId, reason)
  }
  const delay = Math.max(delayForAttempt(attempts), retryAfterMs ?? 0)
  await prisma.commentModeration.updateMany({
    where: { id: jobId, status: MODERATION_PROCESSING },
    data: { status: MODERATION_PENDING, nextAttemptAt: new Date(now.getTime() + delay) },
  })
  return 'retry'
}

interface PendingJob {
  id: number
  commentId: number
  attempts: number
}

async function processSingleJob(
  job: PendingJob,
  now: Date,
): Promise<'allowed' | 'blocked' | 'failed' | 'retry' | 'gone'> {
  const attempts = job.attempts + 1
  if (attempts > moderationRules.maxAttempts) {
    return finalizeTerminalFailure(job.id, job.commentId, 'MAX_ATTEMPTS_EXCEEDED')
  }

  const comment = await prisma.comment.findUnique({
    where: { id: job.commentId },
    select: { id: true, content: true, quote: true },
  })
  if (!comment) {
    await prisma.commentModeration.deleteMany({ where: { id: job.id } })
    return 'gone'
  }

  const content = unescapeHtml(comment.content).trim().slice(0, 1200)
  const quote = comment.quote ? unescapeHtml(comment.quote).trim().slice(0, 600) : ''
  if (!content) {
    return finalizeTerminalFailure(job.id, job.commentId, 'EMPTY_CONTENT')
  }

  const outcome = await callModerationService(content, quote)
  if (outcome.kind === 'allow') {
    await approveCommentAndMarkJobDone(job.id, job.commentId)
    // 审核通过后尽快唤醒 AI 回复队列，让因触发评论未过审而延后的任务及时运行。
    scheduleAiReplyProcessing()
    return 'allowed'
  }
  if (outcome.kind === 'block') {
    await prisma.$transaction(async (tx) => {
      await hardDeleteCommentSubtree(job.commentId, tx)
    })
    console.warn('Moderation removed comment subtree:', job.id, 'category=' + outcome.category)
    return 'blocked'
  }
  return retryOrFailJob(job.id, job.commentId, attempts, outcome.reason, now, outcome.retryAfterMs)
}

let inFlight = false

/**
 * 处理一批到期的审核任务。测试直接调用这个函数，不依赖定时器。
 */
export async function processModerationQueueOnce(): Promise<ModerationBatchResult> {
  const empty: ModerationBatchResult = { processed: 0, allowed: 0, blocked: 0, failed: 0, skipped: false }
  if (inFlight) return { ...empty, skipped: true }
  inFlight = true
  try {
    const now = new Date()
    await recoverStaleJobs(now)
    await cleanupOldDoneJobs(now)

    const due = await prisma.commentModeration.findMany({
      where: { status: MODERATION_PENDING, nextAttemptAt: { lte: now } },
      orderBy: [{ nextAttemptAt: 'asc' }, { id: 'asc' }],
      take: moderationRules.batchSize,
      select: { id: true, commentId: true, attempts: true },
    })

    const result: ModerationBatchResult = { ...empty }
    for (const job of due) {
      const claimed = await prisma.commentModeration.updateMany({
        where: { id: job.id, status: MODERATION_PENDING },
        data: { status: MODERATION_PROCESSING, attempts: { increment: 1 } },
      })
      if (claimed.count === 0) continue
      try {
        const outcome = await processSingleJob(job, now)
        if (outcome === 'allowed') {
          result.allowed += 1
          result.processed += 1
        } else if (outcome === 'blocked') {
          result.blocked += 1
          result.processed += 1
        } else if (outcome === 'failed') {
          result.failed += 1
          result.processed += 1
        } else if (outcome === 'retry') {
          result.processed += 1
        }
      } catch (error) {
        console.error('Moderation job processing error:', job.id, error instanceof Error ? error.message : 'UNKNOWN')
        try {
          const retryOutcome = await retryOrFailJob(
            job.id,
            job.commentId,
            job.attempts + 1,
            'PROCESSING_ERROR',
            new Date(),
          )
          if (retryOutcome === 'blocked') {
            result.blocked += 1
            result.processed += 1
          } else if (retryOutcome === 'failed') {
            result.failed += 1
            result.processed += 1
          }
        } catch (retryError) {
          console.error(
            'Failed to reschedule moderation job:',
            job.id,
            retryError instanceof Error ? retryError.message : 'UNKNOWN',
          )
        }
      }
    }
    return result
  } finally {
    inFlight = false
  }
}

const globalForModeration = globalThis as unknown as {
  moderationTimer?: ReturnType<typeof setInterval>
  moderationKick?: ReturnType<typeof setTimeout> | null
}

function unrefTimer(handle: { unref?: () => void }): void {
  handle.unref?.()
}

function runQueueSafely(): void {
  void processModerationQueueOnce().catch((error: unknown) => {
    console.error('Moderation queue tick failed:', error instanceof Error ? error.message : 'UNKNOWN')
  })
}

function ensureWorkerTimer(): void {
  if (globalForModeration.moderationTimer) return
  const timer = setInterval(runQueueSafely, moderationRules.tickMs)
  unrefTimer(timer as { unref?: () => void })
  globalForModeration.moderationTimer = timer
}

/**
 * 写入评论或读取评论区后调用：确保后台定时器在跑，并尽快处理一次。
 * 测试环境不启动定时器。
 */
export function scheduleModerationProcessing(): void {
  if (process.env.VITEST || process.env.NODE_ENV === 'test') return
  if (typeof window !== 'undefined') return
  ensureWorkerTimer()
  if (globalForModeration.moderationKick) return
  const kick = setTimeout(() => {
    globalForModeration.moderationKick = null
    runQueueSafely()
  }, 0)
  unrefTimer(kick as { unref?: () => void })
  globalForModeration.moderationKick = kick
}

export const moderationTestUtils = {
  delayForAttempt,
  resetDoneCleanupForTest(): void {
    lastDoneCleanupAt = 0
  },
  stopWorkerTimerForTest(): void {
    if (globalForModeration.moderationTimer) {
      clearInterval(globalForModeration.moderationTimer)
      globalForModeration.moderationTimer = undefined
    }
    if (globalForModeration.moderationKick) {
      clearTimeout(globalForModeration.moderationKick)
      globalForModeration.moderationKick = null
    }
    lastDoneCleanupAt = Date.now()
  },
}
