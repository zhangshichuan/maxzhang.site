export const MAX_QUOTE_LENGTH = 500

export interface Comment {
  id: number
  slug: string
  fingerprint: string
  content: string
  quote: string | null
  createdAt: Date
  parentId: number | null
}

export interface CommentWithReplies extends Comment {
  replies: CommentWithReplies[]
}
