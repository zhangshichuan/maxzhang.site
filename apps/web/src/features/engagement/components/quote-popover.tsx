'use client'

import { addComment, getRemainingComments } from '@/src/features/engagement/server-functions'
import type { CommentWithReplies } from '@/src/features/engagement/model'
import { notifyCommentAdded } from '@/src/features/engagement/model/comment-events'
import { useTranslations } from '@/src/i18n/client'
import { unescapeHtml } from '@/src/shared/utils'
import { cn } from '@/src/shared/utils/cn'
import { getThumbmark } from '@thumbmarkjs/thumbmarkjs'
import { AlertCircle, MessageSquare, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { quotePanelStyle } from './floating-panel-style'

interface QuotePopoverProps {
  slug: string
  locale: string
  root: CommentWithReplies
  anchorRect: DOMRect
  onClose: () => void
  onRefresh: () => Promise<void>
  onPointerEnter: () => void
  onPointerLeave: () => void
}

interface FlatComment {
  comment: CommentWithReplies
  depth: number
}

function flattenThread(root: CommentWithReplies): FlatComment[] {
  const items: FlatComment[] = []
  const walk = (comment: CommentWithReplies, depth: number) => {
    items.push({ comment, depth })
    for (const reply of comment.replies) walk(reply, depth + 1)
  }
  walk(root, 0)
  return items
}

function formatDate(date: Date, locale: string): string {
  const value = new Date(date)
  return value.toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function QuotePopover({
  slug,
  locale,
  root,
  anchorRect,
  onClose,
  onRefresh,
  onPointerEnter,
  onPointerLeave,
}: QuotePopoverProps) {
  const t = useTranslations('Comment')
  const [replyTo, setReplyTo] = useState(root.id)
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [remaining, setRemaining] = useState<number | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const thread = useMemo(() => flattenThread(root), [root])
  const replyTarget = thread.find((item) => item.comment.id === replyTo)
  const replyingToAi = replyTarget?.comment.isAi === true

  useEffect(() => {
    if (!thread.some((item) => item.comment.id === replyTo)) setReplyTo(root.id)
  }, [replyTo, root.id, thread])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const { thumbmark } = await getThumbmark()
        const value = await getRemainingComments({ data: { slug, fingerprint: thumbmark } })
        if (!cancelled) setRemaining(value)
      } catch {
        // 配额查询失败不阻塞阅读，提交时仍由服务端硬校验。
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [slug])

  const startReply = useCallback((commentId: number) => {
    setReplyTo(commentId)
    setError(null)
    textareaRef.current?.focus()
  }, [])

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      if (!content.trim() || isSubmitting || remaining === 0) return

      setIsSubmitting(true)
      setError(null)

      try {
        const { thumbmark } = await getThumbmark()
        const result = await addComment({
          data: {
            slug,
            content,
            fingerprint: thumbmark,
            parentId: replyTo,
            locale,
          },
        })

        if (!result.success) {
          setError(result.error || t('error'))
          return
        }

        setContent('')
        if (typeof result.remaining === 'number') setRemaining(result.remaining)
        if (result.aiError === 'DAILY_LIMIT' || result.aiError === 'USER_LIMIT') {
          setError(t('aiLimit'))
        } else if (result.aiError) {
          setError(t('aiUnavailable'))
        }
        notifyCommentAdded({ slug, remaining: result.remaining })
        await onRefresh()
      } catch {
        setError(t('error'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [content, isSubmitting, locale, onRefresh, remaining, replyTo, slug, t],
  )

  const contentPortal = (
    <div
      className="ni-quote-popover"
      style={quotePanelStyle(anchorRect)}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      role="dialog"
      aria-label={t('annotationTitle')}
    >
      <div className="ni-quote-popover-head">
        <span className="ni-quote-popover-kicker">
          <MessageSquare className="size-3" aria-hidden="true" />
          {t('annotationTitle')}
        </span>
        <button type="button" onClick={onClose} aria-label={t('close')}>
          <X className="size-3" aria-hidden="true" />
        </button>
      </div>

      {root.quote && <blockquote className="ni-quote-popover-quote">{unescapeHtml(root.quote)}</blockquote>}

      <div className="ni-quote-thread">
        {thread.map(({ comment, depth }) => (
          <div
            key={comment.id}
            className={cn('ni-quote-message', comment.isAi && 'is-ai')}
            style={{ marginLeft: `${Math.min(depth, 3) * 12}px` }}
          >
            <div className="ni-quote-message-head">
              <span className="ni-quote-message-author">
                {comment.isAi && <Sparkles className="size-3" aria-hidden="true" />}
                {comment.isAi ? t('aiAuthor') : comment.fingerprint.slice(-10)}
              </span>
              <span className="ni-quote-message-time">{formatDate(comment.createdAt, locale)}</span>
              <button type="button" onClick={() => startReply(comment.id)}>
                {t('reply')}
              </button>
            </div>
            <div className="ni-quote-message-content" dangerouslySetInnerHTML={{ __html: comment.content }} />
          </div>
        ))}
      </div>

      <form className="ni-quote-reply" onSubmit={handleSubmit}>
        {replyTo !== root.id && (
          <div className="ni-quote-reply-target">
            <span>{t('replyingTo', { name: replyTarget?.comment.isAi ? t('aiAuthor') : t('reader') })}</span>
            <button type="button" onClick={() => setReplyTo(root.id)}>
              {t('cancel')}
            </button>
          </div>
        )}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder={t('replyPlaceholder')}
          maxLength={1000}
          disabled={isSubmitting || remaining === 0}
        />
        {error && (
          <div className="ni-quote-error" role="alert">
            <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}
        <div className="ni-quote-reply-foot">
          <span>{remaining !== null && remaining <= 0 ? t('noRemaining') : `${content.length}/1000`}</span>
          <button type="submit" disabled={!content.trim() || isSubmitting || remaining === 0}>
            {isSubmitting ? (replyingToAi ? t('aiReplying') : t('submitting')) : t('submit')}
          </button>
        </div>
      </form>
    </div>
  )

  return typeof document === 'undefined' ? null : createPortal(contentPortal, document.body)
}
