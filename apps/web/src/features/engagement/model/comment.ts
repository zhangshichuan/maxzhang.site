export const MAX_QUOTE_LENGTH = 500
export const MAX_AI_REPLY_LENGTH = 300

/**
 * Comment namespaces kept human-only. The taste archive stores its threads in
 * the shared Comment table as `taste:<slug>`: readers and the owner reply to
 * each other, and the AI never joins.
 */
const HUMAN_ONLY_COMMENT_PREFIXES = ['taste:']

/** Whether a comment slug may trigger an AI reply (quotes and replies included). */
export function commentAllowsAiReplies(slug: string): boolean {
  return !HUMAN_ONLY_COMMENT_PREFIXES.some((prefix) => slug.startsWith(prefix))
}

/** Moderation lifecycle for a comment; only `approved` is reader-visible. */
export const COMMENT_MODERATION_STATUS = {
  pending: 'pending',
  approved: 'approved',
  blocked: 'blocked',
} as const
export type CommentModerationStatus = (typeof COMMENT_MODERATION_STATUS)[keyof typeof COMMENT_MODERATION_STATUS]
/** The single status that makes a comment visible to readers and public counts. */
export const VISIBLE_COMMENT_MODERATION_STATUS: CommentModerationStatus = COMMENT_MODERATION_STATUS.approved

export interface Comment {
  id: number
  slug: string
  fingerprint: string
  content: string
  quote: string | null
  quoteStart: number | null
  quoteEnd: number | null
  quotePrefix: string | null
  quoteSuffix: string | null
  isAi: boolean
  /** Optional so older callers/tests that build Comment literals keep compiling. */
  moderationStatus?: string
  createdAt: Date
  parentId: number | null
}

export interface CommentWithReplies extends Comment {
  replies: CommentWithReplies[]
}

/** Polling state of an AI reply for a comment; never carries reply or comment text. */
export type AiReplyStatus = 'queued' | 'generating' | 'moderating' | 'ready' | 'limited' | 'timeout' | 'none'
