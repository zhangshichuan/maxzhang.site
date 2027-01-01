export interface CommentAddedEvent {
  slug: string
  remaining?: number
  aiCommentId?: number
  aiQueued?: boolean
  aiError?: string
}

type Listener = (event: CommentAddedEvent) => void

const listeners = new Set<Listener>()

export function notifyCommentAdded(event: CommentAddedEvent) {
  for (const listener of listeners) listener(event)
}

export function subscribeCommentAdded(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
