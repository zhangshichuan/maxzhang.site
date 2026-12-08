export const MAX_QUOTE_LENGTH = 500
export const MAX_AI_REPLY_LENGTH = 300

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
