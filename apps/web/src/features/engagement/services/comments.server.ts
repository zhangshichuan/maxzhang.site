import { getRemainingComments } from '@/src/features/engagement/queries'
import { MAX_QUOTE_LENGTH, type Comment } from '@/src/features/engagement/model'
import {
  engagementRules,
  normalizeQuoteAnchor,
  validateCommentInput,
  type QuoteAnchorInput,
} from '@/src/features/engagement/services/comment-validation'
import { generateArticleReply } from '@/src/features/engagement/services/ai-reply.server'
import { escapeHtml } from '@/src/shared/utils'
import { prisma } from '@/src/server/db'

export interface AddCommentResult {
  success: boolean
  error?: string
  remaining?: number
  comment?: Comment
  aiReply?: Comment
  aiError?: string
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
      where: { id: parentId, slug },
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
      error: 'You have reached the maximum of 5 comments per 24 hours. Please try again later.',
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

  // 只有「新的引用根评论」和「直接回复 AI」会触发 AI；回复其他读者不触发。
  const shouldAskAi = (!parentId && safeQuote !== null) || parentComment?.isAi === true
  if (shouldAskAi) {
    try {
      const aiResult = await generateArticleReply(createdComment.id, locale)
      if (aiResult.status === 'replied' || aiResult.status === 'existing') {
        result.aiReply = aiResult.comment
      } else if (aiResult.status === 'limited' || aiResult.status === 'error') {
        result.aiError = aiResult.error
      }
    } catch (error) {
      console.error('Failed to generate AI comment reply:', error)
      result.aiError = 'UPSTREAM_ERROR'
    }
  }

  return result
}
