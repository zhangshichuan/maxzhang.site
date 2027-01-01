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
import { COMMENT_MODERATION_STATUS } from '@/src/features/engagement/model/comment'
import { escapeHtml, unescapeHtml } from '@/src/shared/utils'
import { prisma } from '@/src/server/db'

const AI_FINGERPRINT = 'night-instrument-ai'
const AI_REPLY_PENDING = 'pending'
const AI_REPLY_DONE = 'done'
const AI_REPLY_FAILED = 'failed'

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
}

const AI_REPLY_PENDING_TTL_MS = aiReplyRules.timeoutMs * 2 + 30_000
const AI_REPLY_CLEANUP_INTERVAL_MS = 60_000
let lastAiReplyCleanupAt = 0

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

function toThreadMessages(path: Comment[]): ThreadMessage[] {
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

async function callCommentReplyService(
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

type ReservationFailure = 'DAILY_LIMIT' | 'USER_LIMIT' | 'ARTICLE_LIMIT' | 'DUPLICATE' | 'PENDING'

type Reservation = { ok: true; id: number } | { ok: false; reason: ReservationFailure }

async function reserveAiReply(triggerCommentId: number, fingerprint: string, slug: string): Promise<Reservation> {
  if (aiReplyRules.dailyLimit <= 0 || aiReplyRules.perUserDailyLimit <= 0) {
    return { ok: false, reason: 'DAILY_LIMIT' }
  }
  if (aiReplyRules.perArticleDailyLimit <= 0) {
    return { ok: false, reason: 'ARTICLE_LIMIT' }
  }

  const date = localDateKey()

  return prisma.$transaction(async (tx) => {
    const existing = await tx.aiReply.findUnique({ where: { triggerCommentId } })
    if (existing) {
      if (existing.status === AI_REPLY_DONE) return { ok: false, reason: 'DUPLICATE' }
      if (existing.status === AI_REPLY_PENDING) return { ok: false, reason: 'PENDING' }
    }

    const perUserCount = await tx.aiReply.count({
      where: {
        fingerprint,
        date,
        status: { in: [AI_REPLY_PENDING, AI_REPLY_DONE] },
      },
    })
    if (perUserCount >= aiReplyRules.perUserDailyLimit) {
      return { ok: false, reason: 'USER_LIMIT' }
    }

    // 单篇文章按最近 24 小时滑动计数，而不是按自然日。
    const perArticleCount = await tx.aiReply.count({
      where: {
        slug,
        status: { in: [AI_REPLY_PENDING, AI_REPLY_DONE] },
        createdAt: { gte: new Date(Date.now() - SLIDING_WINDOW_MS) },
      },
    })
    if (perArticleCount >= aiReplyRules.perArticleDailyLimit) {
      return { ok: false, reason: 'ARTICLE_LIMIT' }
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
      return { ok: false, reason: 'DAILY_LIMIT' }
    }

    const reservation = existing
      ? await tx.aiReply.update({
          where: { triggerCommentId },
          data: {
            fingerprint,
            slug,
            date,
            status: AI_REPLY_PENDING,
            error: null,
            createdAt: new Date(),
          },
        })
      : await tx.aiReply.create({
          data: { triggerCommentId, fingerprint, slug, date },
        })

    return { ok: true, id: reservation.id }
  })
}

async function releaseAiReply(reservationId: number, error: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.aiReply.findUnique({ where: { id: reservationId } })
    if (!reservation || reservation.status !== AI_REPLY_PENDING) return

    const updated = await tx.aiReply.updateMany({
      where: { id: reservationId, status: AI_REPLY_PENDING },
      data: { status: AI_REPLY_FAILED, error: error.slice(0, 300) },
    })
    if (updated.count === 0) return

    await tx.aiReplyQuota.updateMany({
      where: { date: reservation.date, used: { gt: 0 } },
      data: { used: { decrement: 1 } },
    })
  })
}

/**
 * 进程在 reserve 之后、complete/release 之前被杀掉时，会留下永远 pending
 * 的占坑记录。定期把超过两倍超时时间的 pending 标记为 failed 并释放额度。
 */
async function cleanupStaleAiReplies(): Promise<void> {
  const now = Date.now()
  if (now - lastAiReplyCleanupAt < AI_REPLY_CLEANUP_INTERVAL_MS) return
  lastAiReplyCleanupAt = now

  try {
    const cutoff = new Date(now - AI_REPLY_PENDING_TTL_MS)
    const stale = await prisma.aiReply.findMany({
      where: { status: AI_REPLY_PENDING, createdAt: { lt: cutoff } },
      select: { id: true },
    })
    for (const reservation of stale) {
      try {
        await releaseAiReply(reservation.id, 'STALE_TIMEOUT')
      } catch (error) {
        console.error('Failed to release stale AI reply reservation:', error)
      }
    }
  } catch (error) {
    console.error('Failed to clean stale AI reply reservations:', error)
  }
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
      where: { id: reservationId, status: AI_REPLY_PENDING },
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

export type AiReplyResult =
  | { status: 'replied'; comment: Comment }
  | { status: 'existing'; comment: Comment }
  | { status: 'skipped' }
  | { status: 'limited'; error: ReservationFailure }
  | { status: 'error'; error: string }

/**
 * 为一条评论生成 AI 回复。调用方必须传入文章语言；照片等其他 slug 会因为
 * 找不到文章而直接跳过，不会触发模型。
 */
export async function generateArticleReply(
  triggerCommentId: number,
  locale: string | undefined,
): Promise<AiReplyResult> {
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

  await cleanupStaleAiReplies()
  const reservation = await reserveAiReply(trigger.id, trigger.fingerprint, trigger.slug)
  if (!reservation.ok) {
    if (reservation.reason === 'DUPLICATE') {
      const replied = await prisma.comment.findFirst({
        where: { parentId: trigger.id, isAi: true },
        orderBy: { id: 'asc' },
      })
      if (replied) return { status: 'existing', comment: replied }
    }
    if (reservation.reason === 'PENDING') return { status: 'skipped' }
    return { status: 'limited', error: reservation.reason }
  }

  try {
    const threadContext = await loadThreadContext(root, path, trigger)
    const raw = await callCommentReplyService(article, quote, toThreadMessages(threadContext))
    const content = sanitizeAiReply(raw)
    if (!content) {
      await releaseAiReply(reservation.id, 'EMPTY_REPLY')
      return { status: 'error', error: 'EMPTY_REPLY' }
    }

    const comment = await completeAiReply(reservation.id, trigger.id, trigger.slug, content)
    return { status: 'replied', comment }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR'
    await releaseAiReply(reservation.id, message)
    return { status: 'error', error: 'UPSTREAM_ERROR' }
  }
}

export const aiReplyTestUtils = {
  reserveAiReply,
  releaseAiReply,
  localDateKey,
  completeAiReply,
  loadThreadPath,
  loadThreadContext,
}
