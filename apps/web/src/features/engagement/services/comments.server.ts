import { getRemainingComments, getRemainingCommentsForFingerprint } from '@/src/features/engagement/queries'
import { MAX_QUOTE_LENGTH, commentAllowsAiReplies, type Comment } from '@/src/features/engagement/model'
import { COMMENT_MODERATION_STATUS, VISIBLE_COMMENT_MODERATION_STATUS } from '@/src/features/engagement/model/comment'
import {
  engagementRules,
  normalizeQuoteAnchor,
  validateCommentInput,
  type QuoteAnchorInput,
} from '@/src/features/engagement/services/comment-validation'
import { enqueueAiReply } from '@/src/features/engagement/services/ai-reply.server'
import { scheduleModerationProcessing } from '@/src/features/engagement/services/moderation.server'
import { escapeHtml } from '@/src/shared/utils'
import { prisma } from '@/src/server/db'

export interface AddCommentResult {
  success: boolean
  error?: string
  remaining?: number
  comment?: Comment
  aiReply?: Comment
  aiError?: string
  aiQueued?: boolean
}

function normalizeQuote(quote?: string): string | null {
  const trimmed = quote?.trim()
  if (!trimmed) return null

  const bounded = trimmed.length > MAX_QUOTE_LENGTH ? `${trimmed.slice(0, MAX_QUOTE_LENGTH - 1)}…` : trimmed
  return escapeHtml(bounded)
}

/**
 * 评论写入服务
 *
 * 负责评论提交前的校验、父评论校验、内容转义、
 * 配额检查，以及评论与评论日志的原子写入。
 */
export async function addComment(
  slug: string,
  content: string,
  fingerprint: string,
  parentId?: number,
  quote?: string,
  quoteAnchorInput?: QuoteAnchorInput,
  locale?: string,
): Promise<AddCommentResult> {
  const validation = validateCommentInput(content, fingerprint)
  if (!validation.ok) {
    return { success: false, error: validation.error }
  }

  // 回复评论时，需要确保父评论属于同一篇文章，避免跨文章串联。
  let parentComment: Comment | null = null
  if (parentId !== undefined) {
    parentComment = await prisma.comment.findFirst({
      where: { id: parentId, slug, moderationStatus: VISIBLE_COMMENT_MODERATION_STATUS },
    })
    if (!parentComment) {
      return { success: false, error: 'Parent comment not found' }
    }
  }

  // 入库前先转义 HTML，避免评论内容被当成可执行标记渲染。
  const safeContent = escapeHtml(validation.trimmedContent)
  const safeQuote = normalizeQuote(quote)
  const quoteAnchor = normalizeQuoteAnchor(quoteAnchorInput)
  const remainingBeforeSubmit = await getRemainingComments(slug, fingerprint, engagementRules.maxCommentsPerDay)

  if (remainingBeforeSubmit <= 0) {
    return {
      success: false,
      error: `You have reached the maximum of ${engagementRules.maxCommentsPerDay} comments per article in 24 hours. Please try again later.`,
    }
  }

  const remainingForFingerprint = await getRemainingCommentsForFingerprint(
    fingerprint,
    engagementRules.maxCommentsPerFingerprintPerDay,
  )
  if (remainingForFingerprint <= 0) {
    return {
      success: false,
      error: `You have reached the maximum of ${engagementRules.maxCommentsPerFingerprintPerDay} comments in 24 hours. Please try again later.`,
    }
  }

  // 评论表与评论日志表一起提交，保证内容和配额统计记录保持一致。
  const [createdComment] = await prisma.$transaction([
    prisma.comment.create({
      data: {
        slug,
        fingerprint,
        content: safeContent,
        quote: safeQuote,
        quoteStart: quoteAnchor?.quoteStart ?? null,
        quoteEnd: quoteAnchor?.quoteEnd ?? null,
        quotePrefix: quoteAnchor?.quotePrefix || null,
        quoteSuffix: quoteAnchor?.quoteSuffix || null,
        parentId: parentId ?? null,
        // 读者评论先隐藏，审核通过后才对外可见。
        moderationStatus: COMMENT_MODERATION_STATUS.pending,
        // 同一事务写入异步审核队列，评论接口不等模型返回。
        moderation: {
          create: { slug, fingerprint },
        },
      },
    }),
    prisma.commentLog.create({
      data: {
        fingerprint,
        slug,
      },
    }),
  ])

  const result: AddCommentResult = {
    success: true,
    remaining: remainingBeforeSubmit - 1,
    comment: createdComment as Comment,
  }

  // 引用讨论里的根评论和任何回复都交给 AI；普通评论线程没有引用根，服务层会跳过。
  // 书影音档案（taste:<slug>）是纯读者线程：回复和引用都不触发 AI。
  const shouldAskAi = commentAllowsAiReplies(slug) && (parentId !== undefined || safeQuote !== null)
  if (shouldAskAi) {
    try {
      const aiResult = await enqueueAiReply(createdComment.id, locale)
      if (aiResult.status === 'queued') {
        result.aiQueued = true
      } else if (aiResult.status === 'existing') {
        result.aiReply = aiResult.comment
      } else if (aiResult.status === 'limited') {
        result.aiError = aiResult.reason
      } else if (aiResult.status === 'error') {
        result.aiError = aiResult.error
      }
    } catch (error) {
      console.error('Failed to generate AI comment reply:', error)
      result.aiError = 'UPSTREAM_ERROR'
    }
  }

  // 评论已经落库，后台审核在下一个事件循环处理；测试环境不会启动定时器。
  scheduleModerationProcessing()

  return result
}
