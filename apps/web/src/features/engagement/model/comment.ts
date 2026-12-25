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
  createdAt: Date
  parentId: number | null
}

export interface CommentWithReplies extends Comment {
  replies: CommentWithReplies[]
}
