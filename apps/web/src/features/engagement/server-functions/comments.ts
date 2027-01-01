import { createServerFn } from '@tanstack/react-start'
import type { CommentWithReplies } from '@/src/features/engagement/model'
import {
  getCommentCount as getCommentCountQuery,
  getComments as getCommentsQuery,
  getRemainingComments as getRemainingCommentsQuery,
} from '@/src/features/engagement/queries/comments.server'
import { engagementRules, type QuoteAnchorInput } from '@/src/features/engagement/services/comment-validation'
import { getAiReplyStatusForComment } from '@/src/features/engagement/services/ai-reply.server'
import { addComment as addCommentService } from '@/src/features/engagement/services/comments.server'
import type { AddCommentResult } from '@/src/features/engagement/services/comments.server'
import { scheduleModerationProcessing } from '@/src/features/engagement/services/moderation.server'
import { consumeRateLimit } from '@/src/server/rate-limit.server'
import { getClientIp } from '@/src/server/request-ip.server'

/**
 * 评论相关 Server Actions
 *
 * 这一层只负责给客户端暴露稳定的服务端入口，
 * 具体的查询和写入逻辑仍下沉到 queries / services 中。
 * 已迁移为 TanStack Server Function。
 */

export const getCommentCount = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => getCommentCountQuery(data.slug))

export const getComments = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<CommentWithReplies[]> => {
    const comments = await getCommentsQuery(data.slug)
    // 打开评论区时顺手唤醒审核队列，进程重启后遗留的任务也能继续处理。
    scheduleModerationProcessing()
    return comments
  })

/**
 * 返回当前用户针对某篇文章剩余的评论配额。
 */
export const getRemainingComments = createServerFn({ method: 'GET' })
  .validator((data: { slug: string; fingerprint: string }) => data)
  .handler(async ({ data }) =>
    getRemainingCommentsQuery(data.slug, data.fingerprint, engagementRules.maxCommentsPerDay),
  )

/**
 * 查询某条评论的 AI 回复状态（仅返回状态，不包含回复正文）。
 */
export const getAiReplyStatus = createServerFn({ method: 'GET' })
  .validator((data: { commentId: number }) => {
    const commentId =
      data && typeof data.commentId === 'number' && Number.isInteger(data.commentId) && data.commentId > 0
        ? data.commentId
        : 0
    return { commentId }
  })
  .handler(async ({ data }) => getAiReplyStatusForComment(data.commentId))

/**
 * 新增评论或回复。
 */
export const addComment = createServerFn({ method: 'POST' })
  .validator(
    (
      data: {
        slug: string
        content: string
        fingerprint: string
        parentId?: number
        quote?: string
        locale?: string
      } & QuoteAnchorInput,
    ) => data,
  )
  .handler(async ({ data }): Promise<AddCommentResult> => {
    const ip = getClientIp()
    if (!consumeRateLimit('addComment', ip)) {
      return { success: false, error: 'RATE_LIMITED' }
    }

    return addCommentService(
      data.slug,
      data.content,
      data.fingerprint,
      data.parentId,
      data.quote,
      {
        quoteStart: data.quoteStart,
        quoteEnd: data.quoteEnd,
        quotePrefix: data.quotePrefix,
        quoteSuffix: data.quoteSuffix,
      },
      data.locale,
    )
  })
