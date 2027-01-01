/**
 * AI 批注回复服务
 *
 * 引用讨论里的消息会生成回复：
 * 1. 新的「引用正文」根评论；
 * 2. 引用讨论里的任何回复，包括回复 AI 和其他读者。
 *
 * 普通评论线程没有引用根，会在这里直接跳过。回复只基于文章主题 +
 * 被引用的那段文字。全站每日、单指纹每日和单篇文章 24 小时次数都在
 * 数据库里做原子占坑，模型调用失败会释放占坑；任何失败都不会影响
 * 用户评论本身的发布。
 */

import { MAX_AI_REPLY_LENGTH, type Comment } from '@/src/features/engagement/model'
import { COMMENT_MODERATION_STATUS, type AiReplyStatus } from '@/src/features/engagement/model/comment'
import { escapeHtml, unescapeHtml } from '@/src/shared/utils'
import { prisma } from '@/src/server/db'

const AI_FINGERPRINT = 'night-instrument-ai'
const AI_REPLY_PENDING = 'pending'
const AI_REPLY_PROCESSING = 'processing'
const AI_REPLY_DONE = 'done'
const AI_REPLY_FAILED = 'failed'
const AI_REPLY_LIMITED = 'limited'
const AI_REPLY_COUNTED_STATUSES = [AI_REPLY_PENDING, AI_REPLY_PROCESSING, AI_REPLY_DONE]

const DEFAULT_DAILY_LIMIT = 500
const DEFAULT_PER_USER_DAILY_LIMIT = 30
const DEFAULT_PER_ARTICLE_DAILY_LIMIT = 100
const DEFAULT_TIMEOUT_MS = 35_000
const SLIDING_WINDOW_MS = 24 * 60 * 60 * 1000
const MAX_THREAD_MESSAGES = 20
const MAX_THREAD_CHARS = 6_000
const MAX_CONTEXT_COMMENTS = 200
const MAX_ARTICLE_EXCERPT_CHARS = 3_000
const QUOTE_CONTEXT_RADIUS = 400

function envNonNegativeInt(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw === undefined || raw === '') return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

export const aiReplyRules = {
  dailyLimit: envNonNegativeInt('AI_COMMENT_DAILY_LIMIT', DEFAULT_DAILY_LIMIT),
  perUserDailyLimit: envNonNegativeInt('AI_COMMENT_PER_USER_DAILY_LIMIT', DEFAULT_PER_USER_DAILY_LIMIT),
  perArticleDailyLimit: envNonNegativeInt('AI_COMMENT_PER_ARTICLE_DAILY_LIMIT', DEFAULT_PER_ARTICLE_DAILY_LIMIT),
  timeoutMs: Math.max(1_000, envNonNegativeInt('AI_COMMENT_TIMEOUT_MS', DEFAULT_TIMEOUT_MS)),
  tickMs: Math.max(1_000, envNonNegativeInt('AI_REPLY_TICK_MS', 3_000)),
  batchSize: Math.max(1, envNonNegativeInt('AI_REPLY_BATCH_SIZE', 2)),
  deadlineMs: Math.max(30_000, envNonNegativeInt('AI_REPLY_QUEUE_DEADLINE_MS', 600_000)),
  deferMs: Math.max(1_000, envNonNegativeInt('AI_REPLY_DEFER_MS', 5_000)),
}

function localDateKey(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 清理模型输出：去代码块、Markdown 和多余空白，并把长度硬限制在 300 字符。
 * Go 服务已经做过一次，这里是服务端入库前的最后一道保险。
 */
export function sanitizeAiReply(raw: string): string | null {
  let text = raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`+/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/\*\*|__/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  text = text.replace(/^(AI|助手|回复|Reply)\s*[:：]\s*/i, '').trim()

  const chars = Array.from(text)
  if (chars.length > MAX_AI_REPLY_LENGTH) {
    text = `${chars.slice(0, MAX_AI_REPLY_LENGTH - 1).join('')}…`
  }

  return text || null
}

function normalizeLocale(locale: string | undefined): 'zh' | 'en' {
  return locale === 'en' ? 'en' : 'zh'
}

interface ArticleContext {
  title: string
  summary: string
  tags: string[]
  excerpt: string
  quoteContext: string
  sectionTitle: string
  locale: 'zh' | 'en'
}

function findSectionTitle(content: string, quote: string): string {
  const quoteIndex = content.indexOf(quote)
  if (quoteIndex === -1) return ''
  const before = content.slice(0, quoteIndex)
  const headings = [...before.matchAll(/^#{1,6}\s+(.+)$/gm)]
  return (headings.at(-1)?.[1] ?? '').trim().slice(0, 200)
}

/**
 * 用于校验 quote 是否真的来自文章。
 *
 * 单纯依赖 stripMdxToPlainText 会漏掉 MDX 组件 props 和代码块里的文字；
 * 这里额外保留标签属性值和去掉 Markdown 标记后的原文，只用于「是否存在」
 * 判断和截取附近段落，不参与用户内容渲染。
 */
export function isQuoteFromArticleText(searchText: string, quote: string): boolean {
  if (!quote.trim()) return false
  if (searchText.includes(quote)) return true
  const compactText = searchText.replace(/\s+/g, '')
  const compactQuote = quote.replace(/\s+/g, '')
  return compactQuote.length > 0 && compactText.includes(compactQuote)
}

function buildArticleSearchText(content: string, plainText: string): string {
  const withoutFences = content.replace(/```[a-zA-Z0-9_-]*/g, '')
  const withoutTags = withoutFences.replace(/<[^>]+>/g, ' ')
  const attributeText = Array.from(
    content.matchAll(
      /(?:title|label|caption|note|text|term|name|value|unit|description|summary|placeholder)="([^"]+)"/g,
    ),
    (match) => match[1],
  ).join('\n')

  return `${plainText}\n${withoutTags}\n${attributeText}`
}

async function loadArticleContext(slug: string, locale: string, quote: string): Promise<ArticleContext | null> {
  try {
    // 动态导入避免 posts <-> engagement 的模块循环。
    const [{ getPostBySlug }, { stripMdxToPlainText }] = await Promise.all([
      import('@/src/features/posts/queries/posts.server'),
      import('@/src/features/posts/services/article-text'),
    ])

    const normalizedLocale = normalizeLocale(locale)
    // 评论在两种语言间共享；如果读者切到另一种语言继续对话，
    // 仍然用引用真正出现的那一版文章做上下文。
    const candidateLocales: Array<'zh' | 'en'> = normalizedLocale === 'en' ? ['en', 'zh'] : ['zh', 'en']

    for (const candidate of candidateLocales) {
      let post
      try {
        post = getPostBySlug(slug, candidate, true)
      } catch {
        continue
      }

      const plainText = stripMdxToPlainText(post.content)
      const searchText = buildArticleSearchText(post.content, plainText)
      const quoteIndex = searchText.indexOf(quote)

      // 安全门禁：引用必须真的来自这篇文章。这样即使客户端伪造 quote，
      // 也不能把任意任务塞进「被引用的正文」里。
      if (!isQuoteFromArticleText(searchText, quote)) continue

      const excerptStart = Math.max(0, quoteIndex - Math.floor(MAX_ARTICLE_EXCERPT_CHARS / 2))
      const excerpt =
        quoteIndex === -1
          ? plainText.slice(0, MAX_ARTICLE_EXCERPT_CHARS)
          : searchText.slice(excerptStart, excerptStart + MAX_ARTICLE_EXCERPT_CHARS)
      const quoteContext =
        quoteIndex === -1
          ? plainText.slice(0, QUOTE_CONTEXT_RADIUS * 2)
          : searchText.slice(
              Math.max(0, quoteIndex - QUOTE_CONTEXT_RADIUS),
              quoteIndex + quote.length + QUOTE_CONTEXT_RADIUS,
            )

      return {
        title: post.title.slice(0, 300),
        summary: post.summary.slice(0, 2_000),
        tags: post.tags.slice(0, 12).map((tag) => tag.slice(0, 50)),
        excerpt,
        quoteContext,
        sectionTitle: findSectionTitle(post.content, quote),
        locale: normalizedLocale,
      }
    }

    return null
  } catch {
    return null
  }
}

interface ThreadMessage {
  role: 'user' | 'assistant'
  content: string
}

async function loadThreadPath(trigger: Comment): Promise<Comment[]> {
  const path: Comment[] = [trigger]
  let cursor = trigger
  const seen = new Set<number>([trigger.id])

  while (cursor.parentId !== null && path.length < 30) {
    if (seen.has(cursor.parentId)) break
    // 只沿审核通过的祖先向上取，未审核的评论不能进入 AI 上下文。
    const parent = await prisma.comment.findFirst({
      where: { id: cursor.parentId, moderationStatus: COMMENT_MODERATION_STATUS.approved },
    })
    if (!parent) break
    seen.add(parent.id)
    path.unshift(parent)
    cursor = parent
  }

  return path
}

/**
 * 取整条引用讨论作为 AI 上下文：祖先链 + 同线程的其他分支。
 *
 * 只沿 parentId 向上取会让 AI 看不到同一引用下已经发生的讨论，
 * 回复另一个读者时容易重复甚至反驳自己上一轮的回答。
 */
async function loadThreadContext(root: Comment, path: Comment[], trigger: Comment): Promise<Comment[]> {
  const byId = new Map<number, Comment>(path.map((comment) => [comment.id, comment]))
  const expanded = new Set<number>()
  const triggerTime = new Date(trigger.createdAt).getTime()
  let frontier = [root.id]

  while (frontier.length > 0 && byId.size < MAX_CONTEXT_COMMENTS) {
    const next = frontier.filter((id) => !expanded.has(id))
    if (next.length === 0) break
    for (const id of next) expanded.add(id)

    const children = await prisma.comment.findMany({
      // 未审核通过的评论不能进入 AI 上下文。
      where: { parentId: { in: next }, moderationStatus: COMMENT_MODERATION_STATUS.approved },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: MAX_CONTEXT_COMMENTS,
    })
    if (children.length === 0) break

    for (const child of children) {
      const createdAt = new Date(child.createdAt).getTime()
      if (createdAt < triggerTime || (createdAt === triggerTime && child.id <= trigger.id)) {
        byId.set(child.id, child)
      }
    }
    frontier = children.map((child) => child.id)
  }

  return [...byId.values()].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id - b.id,
  )
}

export function toThreadMessages(path: Comment[]): ThreadMessage[] {
  const messages: ThreadMessage[] = []
  let total = 0

  // 从最新一条往前取，保证触发评论一定在上下文里。
  for (let index = path.length - 1; index >= 0; index -= 1) {
    const comment = path[index]
    const content = unescapeHtml(comment.content).trim()
    if (!content) continue
    if (messages.length > 0 && total + content.length > MAX_THREAD_CHARS) break
    messages.unshift({
      role: comment.isAi ? 'assistant' : 'user',
      content,
    })
    total += content.length
  }

  return messages.slice(-MAX_THREAD_MESSAGES)
}

export async function callCommentReplyService(
  article: ArticleContext,
  quote: string,
  thread: ThreadMessage[],
): Promise<string> {
  const baseUrl = (process.env.CHAT_BASE_URL ?? 'http://localhost:9000').replace(/\/$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), aiReplyRules.timeoutMs)

  try {
    const response = await fetch(`${baseUrl}/api/v1/comment/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        article: {
          title: article.title,
          summary: article.summary,
          tags: article.tags,
          excerpt: article.excerpt,
        },
        quote,
        quoteContext: article.quoteContext,
        sectionTitle: article.sectionTitle,
        locale: article.locale,
        thread,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`comment reply upstream returned ${response.status}`)
    }

    const payload = (await response.json()) as { reply?: unknown }
    if (typeof payload.reply !== 'string') {
      throw new Error('comment reply upstream returned an invalid payload')
    }
    return payload.reply
  } finally {
    clearTimeout(timer)
  }
}

export type ReservationFailure = 'DAILY_LIMIT' | 'USER_LIMIT' | 'ARTICLE_LIMIT' | 'DUPLICATE' | 'PENDING'

type Reservation = { ok: true; id: number } | { ok: false; reason: ReservationFailure }

async function reserveAiReply(
  triggerCommentId: number,
  fingerprint: string,
  slug: string,
  locale = 'zh',
): Promise<Reservation> {
  if (aiReplyRules.dailyLimit <= 0 || aiReplyRules.perUserDailyLimit <= 0) {
    return { ok: false, reason: 'DAILY_LIMIT' }
  }
  if (aiReplyRules.perArticleDailyLimit <= 0) {
    return { ok: false, reason: 'ARTICLE_LIMIT' }
  }

  const date = localDateKey()

  return prisma.$transaction(async (tx): Promise<Reservation> => {
    // 超限时不占用额度，但记录 limited 状态，让轮询能区分「超出额度」和「从未排队」。
    const recordLimited = async (reason: ReservationFailure): Promise<Reservation> => {
      const data = {
        fingerprint,
        slug,
        date,
        status: AI_REPLY_LIMITED,
        error: reason,
        locale,
      }
      await tx.aiReply.upsert({
        where: { triggerCommentId },
        create: { triggerCommentId, ...data },
        update: data,
      })
      return { ok: false, reason }
    }

    const existing = await tx.aiReply.findUnique({ where: { triggerCommentId } })
    if (existing) {
      if (existing.status === AI_REPLY_DONE) return { ok: false, reason: 'DUPLICATE' }
      if (existing.status === AI_REPLY_PENDING || existing.status === AI_REPLY_PROCESSING) {
        return { ok: false, reason: 'PENDING' }
      }
      // failed / limited 允许重新尝试；额度足够时下面会把它更新回 pending。
    }

    const perUserCount = await tx.aiReply.count({
      where: {
        fingerprint,
        date,
        status: { in: AI_REPLY_COUNTED_STATUSES },
      },
    })
    if (perUserCount >= aiReplyRules.perUserDailyLimit) {
      return recordLimited('USER_LIMIT')
    }

    // 单篇文章按最近 24 小时滑动计数，而不是按自然日。
    const perArticleCount = await tx.aiReply.count({
      where: {
        slug,
        status: { in: AI_REPLY_COUNTED_STATUSES },
        createdAt: { gte: new Date(Date.now() - SLIDING_WINDOW_MS) },
      },
    })
    if (perArticleCount >= aiReplyRules.perArticleDailyLimit) {
      return recordLimited('ARTICLE_LIMIT')
    }

    await tx.aiReplyQuota.upsert({
      where: { date },
      create: { date, used: 0 },
      update: {},
    })

    const quotaUpdate = await tx.aiReplyQuota.updateMany({
      where: { date, used: { lt: aiReplyRules.dailyLimit } },
      data: { used: { increment: 1 } },
    })
    if (quotaUpdate.count === 0) {
      return recordLimited('DAILY_LIMIT')
    }

    const now = new Date()
    const reservationData = {
      fingerprint,
      slug,
      date,
      locale,
      status: AI_REPLY_PENDING,
      error: null,
      attempts: 0,
      nextAttemptAt: now,
      createdAt: now,
    }
    const reservation = existing
      ? await tx.aiReply.update({ where: { triggerCommentId }, data: reservationData })
      : await tx.aiReply.create({ data: { triggerCommentId, ...reservationData } })

    return { ok: true, id: reservation.id }
  })
}

async function releaseAiReply(reservationId: number, error: string): Promise<boolean> {
  return prisma.$transaction(async (tx): Promise<boolean> => {
    const reservation = await tx.aiReply.findUnique({
      where: { id: reservationId },
      select: { date: true },
    })
    if (!reservation) return false

    const updated = await tx.aiReply.updateMany({
      where: {
        id: reservationId,
        status: { in: [AI_REPLY_PENDING, AI_REPLY_PROCESSING] },
      },
      data: { status: AI_REPLY_FAILED, error: error.slice(0, 300) },
    })
    if (updated.count === 0) return false

    await tx.aiReplyQuota.updateMany({
      where: { date: reservation.date, used: { gt: 0 } },
      data: { used: { decrement: 1 } },
    })
    return true
  })
}

async function completeAiReply(
  reservationId: number,
  triggerCommentId: number,
  slug: string,
  content: string,
): Promise<Comment> {
  return prisma.$transaction(async (tx) => {
    const reservation = await tx.aiReply.findUnique({ where: { id: reservationId } })
    if (!reservation) {
      throw new Error('AI reply reservation not found')
    }

    const updated = await tx.aiReply.updateMany({
      where: { id: reservationId, status: AI_REPLY_PROCESSING },
      data: { status: AI_REPLY_DONE, error: null },
    })

    if (updated.count === 0) {
      const existing = await tx.comment.findFirst({
        where: { parentId: triggerCommentId, isAi: true },
        orderBy: { id: 'asc' },
      })
      if (existing) return existing
      throw new Error('AI reply reservation is not pending')
    }

    return tx.comment.create({
      data: {
        slug,
        fingerprint: AI_FINGERPRINT,
        content: escapeHtml(content),
        isAi: true,
        parentId: triggerCommentId,
        // AI 回复和读者评论一样先审后发，审核通过前对读者隐藏。
        moderationStatus: COMMENT_MODERATION_STATUS.pending,
        // 同一事务写入审核队列，由审核 worker 统一处理。
        moderation: {
          create: { slug, fingerprint: AI_FINGERPRINT },
        },
      },
    })
  })
}

export type AiReplyEnqueueResult =
  | { status: 'queued' }
  | { status: 'existing'; comment: Comment }
  | { status: 'skipped' }
  | { status: 'limited'; reason: ReservationFailure }
  | { status: 'error'; error: string }

/**
 * 把一条评论的 AI 回复排入队列：校验触发评论、引用根和文章上下文后原子预留额度，
 * 实际生成与审核由后台队列 worker 完成。普通评论线程不会进入队列，也不消耗额度。
 */
export async function enqueueAiReply(
  triggerCommentId: number,
  locale: string | undefined,
): Promise<AiReplyEnqueueResult> {
  try {
    const trigger = await prisma.comment.findUnique({ where: { id: triggerCommentId } })
    if (!trigger || trigger.isAi) return { status: 'skipped' }

    if (trigger.parentId === null && !trigger.quote) return { status: 'skipped' }

    const existing = await prisma.comment.findFirst({
      where: { parentId: trigger.id, isAi: true },
      orderBy: { id: 'asc' },
    })
    if (existing) return { status: 'existing', comment: existing }

    const path = await loadThreadPath(trigger)
    const root = path[0]
    if (!root?.quote) return { status: 'skipped' }

    const quote = unescapeHtml(root.quote).trim()
    if (!quote) return { status: 'skipped' }

    const article = await loadArticleContext(trigger.slug, locale ?? 'zh', quote)
    if (!article) return { status: 'skipped' }

    const reservation = await reserveAiReply(trigger.id, trigger.fingerprint, trigger.slug, normalizeLocale(locale))
    if (!reservation.ok) {
      if (reservation.reason === 'DUPLICATE') {
        const replied = await prisma.comment.findFirst({
          where: { parentId: trigger.id, isAi: true },
          orderBy: { id: 'asc' },
        })
        if (replied) return { status: 'existing', comment: replied }
        return { status: 'error', error: reservation.reason }
      }
      if (reservation.reason === 'PENDING') {
        scheduleAiReplyProcessing()
        return { status: 'queued' }
      }
      return { status: 'limited', reason: reservation.reason }
    }

    scheduleAiReplyProcessing()
    return { status: 'queued' }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR'
    return { status: 'error', error: message }
  }
}

/**
 * 查询一条评论的 AI 回复状态。只返回状态枚举，绝不返回回复或评论正文，
 * 供前端轮询使用。
 */
export async function getAiReplyStatusForComment(commentId: number): Promise<{ state: AiReplyStatus }> {
  if (!Number.isInteger(commentId) || commentId <= 0) return { state: 'none' }

  const aiComment = await prisma.comment.findFirst({
    where: { parentId: commentId, isAi: true },
    orderBy: { id: 'asc' },
    select: { id: true, moderationStatus: true },
  })
  if (aiComment) {
    return {
      state: aiComment.moderationStatus === COMMENT_MODERATION_STATUS.approved ? 'ready' : 'moderating',
    }
  }

  const job = await prisma.aiReply.findUnique({ where: { triggerCommentId: commentId } })
  if (!job) return { state: 'none' }
  if (job.status === AI_REPLY_LIMITED) return { state: 'limited' }
  // done 却没有 AI 评论（或已失败）都按超时处理，让前端停止轮询。
  if (job.status === AI_REPLY_DONE || job.status === AI_REPLY_FAILED) return { state: 'timeout' }
  if (job.status === AI_REPLY_PENDING || job.status === AI_REPLY_PROCESSING) {
    if (Date.now() - new Date(job.createdAt).getTime() > aiReplyRules.deadlineMs) {
      return { state: 'timeout' }
    }
    return { state: job.status === AI_REPLY_PENDING ? 'queued' : 'generating' }
  }
  return { state: 'timeout' }
}

export interface AiReplyQueueBatchResult {
  processed: number
  replied: number
  failed: number
  deferred: number
  skipped: boolean
}

interface AiReplyQueueJob {
  id: number
  triggerCommentId: number
  slug: string
  locale: string
  attempts: number
}

type AiReplyJobOutcome = 'replied' | 'failed' | 'deferred'

async function processSingleAiReplyJob(job: AiReplyQueueJob, now: Date): Promise<AiReplyJobOutcome> {
  try {
    const trigger = await prisma.comment.findUnique({ where: { id: job.triggerCommentId } })
    if (!trigger) {
      await releaseAiReply(job.id, 'TRIGGER_DELETED')
      return 'failed'
    }

    if (trigger.moderationStatus !== COMMENT_MODERATION_STATUS.approved) {
      await prisma.aiReply.updateMany({
        where: { id: job.id, status: AI_REPLY_PROCESSING },
        data: {
          status: AI_REPLY_PENDING,
          nextAttemptAt: new Date(now.getTime() + aiReplyRules.deferMs),
        },
      })
      return 'deferred'
    }

    const path = await loadThreadPath(trigger)
    const root = path[0]
    const quote = root?.quote ? unescapeHtml(root.quote).trim() : ''
    if (!quote) {
      await releaseAiReply(job.id, 'MISSING_QUOTE')
      return 'failed'
    }

    const article = await loadArticleContext(job.slug, job.locale ?? 'zh', quote)
    if (!article) {
      await releaseAiReply(job.id, 'MISSING_ARTICLE')
      return 'failed'
    }

    const thread = await loadThreadContext(root, path, trigger)
    const raw = await callCommentReplyService(article, quote, toThreadMessages(thread))
    const content = sanitizeAiReply(raw)
    if (!content) {
      await releaseAiReply(job.id, 'EMPTY_REPLY')
      return 'failed'
    }

    await completeAiReply(job.id, trigger.id, job.slug, content)
    return 'replied'
  } catch (error) {
    const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR'
    console.error('AI reply job failed:', job.id, message)
    try {
      await releaseAiReply(job.id, message)
    } catch (releaseError) {
      console.error(
        'AI reply release failed:',
        job.id,
        releaseError instanceof Error ? releaseError.message : 'UNKNOWN',
      )
    }
    return 'failed'
  }
}

let aiReplyInFlight = false

/**
 * 处理一批到期或超时的 AI 回复任务，仿照审核队列 worker 的 inFlight 防重入。
 * 测试与手动触发直接调用它，不依赖定时器。
 */
export async function processAiReplyQueueOnce(): Promise<AiReplyQueueBatchResult> {
  const empty: AiReplyQueueBatchResult = { processed: 0, replied: 0, failed: 0, deferred: 0, skipped: false }
  if (aiReplyInFlight) return { ...empty, skipped: true }
  aiReplyInFlight = true
  try {
    const now = new Date()
    const staleMs = Math.max(aiReplyRules.timeoutMs * 2 + 30_000, 60_000)
    const result: AiReplyQueueBatchResult = { ...empty }

    // 进程中断留下的 processing 行：超过 stale 阈值后放回 pending 重新领取。
    await prisma.aiReply.updateMany({
      where: { status: AI_REPLY_PROCESSING, updatedAt: { lt: new Date(now.getTime() - staleMs) } },
      data: { status: AI_REPLY_PENDING, nextAttemptAt: now },
    })

    // 超过队列 deadline 仍未完成的任务：标记 failed 并回退额度。
    const expired = await prisma.aiReply.findMany({
      where: {
        status: { in: [AI_REPLY_PENDING, AI_REPLY_PROCESSING] },
        createdAt: { lt: new Date(now.getTime() - aiReplyRules.deadlineMs) },
      },
      select: { id: true, date: true },
    })
    for (const job of expired) {
      const timedOut = await prisma.$transaction(async (tx) => {
        const updated = await tx.aiReply.updateMany({
          where: { id: job.id, status: { in: [AI_REPLY_PENDING, AI_REPLY_PROCESSING] } },
          data: { status: AI_REPLY_FAILED, error: 'TIMEOUT' },
        })
        if (updated.count === 0) return false
        await tx.aiReplyQuota.updateMany({
          where: { date: job.date, used: { gt: 0 } },
          data: { used: { decrement: 1 } },
        })
        return true
      })
      if (timedOut) {
        result.failed += 1
        result.processed += 1
      }
    }

    const due = await prisma.aiReply.findMany({
      where: { status: AI_REPLY_PENDING, nextAttemptAt: { lte: now } },
      orderBy: [{ nextAttemptAt: 'asc' }, { id: 'asc' }],
      take: aiReplyRules.batchSize,
      select: { id: true, triggerCommentId: true, slug: true, locale: true, attempts: true },
    })

    for (const job of due) {
      const claimed = await prisma.aiReply.updateMany({
        where: { id: job.id, status: AI_REPLY_PENDING },
        data: { status: AI_REPLY_PROCESSING, attempts: { increment: 1 } },
      })
      if (claimed.count === 0) continue

      const outcome = await processSingleAiReplyJob(job, now)
      if (outcome === 'replied') {
        result.replied += 1
      } else if (outcome === 'deferred') {
        result.deferred += 1
      } else {
        result.failed += 1
      }
      result.processed += 1
    }

    return result
  } finally {
    aiReplyInFlight = false
  }
}

const globalForAiReply = globalThis as unknown as {
  aiReplyTimer?: ReturnType<typeof setInterval>
  aiReplyKick?: ReturnType<typeof setTimeout> | null
}

function unrefTimer(handle: { unref?: () => void }): void {
  handle.unref?.()
}

function runAiReplyQueueSafely(): void {
  void processAiReplyQueueOnce().catch((error: unknown) => {
    console.error('AI reply queue tick failed:', error instanceof Error ? error.message : 'UNKNOWN')
  })
}

function ensureAiReplyWorkerTimer(): void {
  if (globalForAiReply.aiReplyTimer) return
  const timer = setInterval(runAiReplyQueueSafely, aiReplyRules.tickMs)
  unrefTimer(timer as { unref?: () => void })
  globalForAiReply.aiReplyTimer = timer
}

/**
 * 入队或审核通过后调用：确保后台定时器在跑，并尽快处理一次。测试环境不启动定时器。
 */
export function scheduleAiReplyProcessing(): void {
  if (process.env.VITEST || process.env.NODE_ENV === 'test' || typeof window !== 'undefined') return
  ensureAiReplyWorkerTimer()
  if (globalForAiReply.aiReplyKick) return
  const kick = setTimeout(() => {
    globalForAiReply.aiReplyKick = null
    runAiReplyQueueSafely()
  }, 0)
  unrefTimer(kick as { unref?: () => void })
  globalForAiReply.aiReplyKick = kick
}

export const aiReplyTestUtils = {
  reserveAiReply,
  releaseAiReply,
  localDateKey,
  completeAiReply,
  loadThreadPath,
  loadThreadContext,
  enqueueAiReply,
  getAiReplyStatusForComment,
  processAiReplyQueueOnce,
  scheduleAiReplyProcessing,
  stopWorkerTimerForTest(): void {
    if (globalForAiReply.aiReplyTimer) {
      clearInterval(globalForAiReply.aiReplyTimer)
      globalForAiReply.aiReplyTimer = undefined
    }
    if (globalForAiReply.aiReplyKick) {
      clearTimeout(globalForAiReply.aiReplyKick)
      globalForAiReply.aiReplyKick = null
    }
  },
}
