'use client'

import { addComment, getRemainingComments } from '@/src/features/engagement/server-functions'
import type { CommentWithReplies } from '@/src/features/engagement/model'
import { notifyCommentAdded } from '@/src/features/engagement/model/comment-events'
import { useTranslations } from '@/src/i18n/client'
import { useBodyScrollLock } from '@/src/shared/hooks/use-body-scroll-lock'
import { useMediaQuery } from '@/src/shared/hooks/use-media-query'
import { unescapeHtml } from '@/src/shared/utils'
import { cn } from '@/src/shared/utils/cn'
import { getThumbmark } from '@thumbmarkjs/thumbmarkjs'
import { AlertCircle, GripHorizontal, MessageSquare, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AiReplyStatusHint, useAiReplyStatus } from './ai-reply-status'
import { quotePanelStyle } from './floating-panel-style'

interface QuotePopoverProps {
  slug: string
  locale: string
  root: CommentWithReplies
  anchorRect: DOMRect
  onClose: () => void
  onRefresh: () => Promise<void>
  onInteract: () => void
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

interface PanelFrame {
  left: number
  top: number
  width: number
  height: number
}

type PanelStyle = ReturnType<typeof quotePanelStyle>

const KEEP_VISIBLE_X = 120
const KEEP_VISIBLE_Y = 64
const SHEET_DISMISS_DISTANCE = 120

function numberValue(value: string | number | undefined): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

function frameFromStyle(style: PanelStyle): PanelFrame {
  return {
    left: numberValue(style.left),
    top: numberValue(style.top),
    width: numberValue(style.width),
    height: numberValue(style.height),
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** 允许把大面板拖开，但始终保留一部分标题栏在视口内。 */
function clampOffset(left: number, top: number, width: number): Pick<PanelFrame, 'left' | 'top'> {
  const minLeft = Math.min(0, KEEP_VISIBLE_X - width)
  const maxLeft = Math.max(0, window.innerWidth - KEEP_VISIBLE_X)
  const maxTop = Math.max(0, window.innerHeight - KEEP_VISIBLE_Y)
  return { left: clamp(left, minLeft, maxLeft), top: clamp(top, 0, maxTop) }
}

export function QuotePopover({
  slug,
  locale,
  root,
  anchorRect,
  onClose,
  onRefresh,
  onInteract,
  onPointerEnter,
  onPointerLeave,
}: QuotePopoverProps) {
  const t = useTranslations('Comment')
  const [replyTo, setReplyTo] = useState(root.id)
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [remaining, setRemaining] = useState<number | null>(null)
  const [frame, setFrame] = useState<PanelFrame>(() => frameFromStyle(quotePanelStyle(anchorRect)))
  const [isDragging, setIsDragging] = useState(false)
  const [pendingReply, setPendingReply] = useState<string | null>(null)
  const [aiCommentId, setAiCommentId] = useState<number | null>(null)
  const [quoteExpanded, setQuoteExpanded] = useState(false)
  const mobile = useMediaQuery('(max-width: 700px)')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const movedRef = useRef(false)
  const frameRef = useRef(frame)
  frameRef.current = frame
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    originLeft: number
    originTop: number
  } | null>(null)

  const thread = useMemo(() => flattenThread(root), [root])
  const replyTarget = thread.find((item) => item.comment.id === replyTo)
  const quoteText = useMemo(() => (root.quote ? unescapeHtml(root.quote).replace(/\s*\n+\s*/g, ' ') : ''), [root.quote])
  const canExpandQuote = quoteText.length > 120

  useBodyScrollLock(mobile)
  const aiStatus = useAiReplyStatus(aiCommentId, {
    onReady: () => {
      void onRefresh()
    },
  })

  useEffect(() => {
    if (!thread.some((item) => item.comment.id === replyTo)) setReplyTo(root.id)
  }, [replyTo, root.id, thread])

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 220)}px`
  }, [content])

  useEffect(() => {
    const sync = () => {
      const next = quotePanelStyle(anchorRect)
      const width = numberValue(next.width)
      const height = numberValue(next.height)
      if (mobile) {
        movedRef.current = false
        setFrame({ left: 0, top: numberValue(next.top), width, height })
        return
      }
      setFrame((current) => {
        if (!movedRef.current) {
          return { left: numberValue(next.left), top: numberValue(next.top), width, height }
        }
        return { ...clampOffset(current.left, current.top, width), width, height }
      })
    }

    window.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('resize', sync)
      window.visualViewport?.removeEventListener('resize', sync)
    }
  }, [anchorRect, mobile])

  const startDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return
      if (event.target instanceof Element && event.target.closest('button')) return

      onInteract()
      event.preventDefault()
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originLeft: frame.left,
        originTop: frame.top,
      }
      event.currentTarget.setPointerCapture(event.pointerId)
      setIsDragging(true)
    },
    [frame.left, frame.top, onInteract],
  )

  const moveDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return

      movedRef.current = true
      setFrame((current) => {
        if (mobile) {
          const sheetTop = window.innerHeight - current.height
          const top = clamp(
            drag.originTop + event.clientY - drag.startY,
            sheetTop,
            Math.max(sheetTop, window.innerHeight - KEEP_VISIBLE_Y),
          )
          return { ...current, left: 0, top }
        }

        return {
          ...current,
          ...clampOffset(
            drag.originLeft + event.clientX - drag.startX,
            drag.originTop + event.clientY - drag.startY,
            current.width,
          ),
        }
      })
    },
    [mobile],
  )

  const endDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return

      dragRef.current = null
      setIsDragging(false)
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }

      if (!mobile) return

      const sheetTop = window.innerHeight - frameRef.current.height
      const top = event.type === 'pointercancel' ? frameRef.current.top : drag.originTop + event.clientY - drag.startY
      if (top > sheetTop + SHEET_DISMISS_DISTANCE) {
        onClose()
        return
      }
      setFrame((current) => ({ ...current, left: 0, top: sheetTop }))
    },
    [mobile, onClose],
  )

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

      const submitted = content
      setContent('')
      setPendingReply(submitted)
      setIsSubmitting(true)
      setError(null)
      setAiCommentId(null)

      try {
        const { thumbmark } = await getThumbmark()
        const result = await addComment({
          data: {
            slug,
            content: submitted,
            fingerprint: thumbmark,
            parentId: replyTo,
            locale,
          },
        })

        if (!result.success) {
          setContent(submitted)
          setPendingReply(null)
          setError(result.error === 'RATE_LIMITED' ? t('rateLimited') : result.error || t('error'))
          return
        }

        if (result.aiQueued && result.comment?.id) setAiCommentId(result.comment.id)

        if (typeof result.remaining === 'number') setRemaining(result.remaining)
        if (result.aiError === 'ARTICLE_LIMIT') {
          setError(t('aiArticleLimit'))
        } else if (result.aiError === 'DAILY_LIMIT' || result.aiError === 'USER_LIMIT') {
          setError(t('aiLimit'))
        } else if (result.aiError) {
          setError(t('aiUnavailable'))
        }
        notifyCommentAdded({
          slug,
          remaining: result.remaining,
          aiCommentId: result.aiQueued ? result.comment?.id : undefined,
          aiQueued: result.aiQueued,
          aiError: result.aiError,
        })
        await onRefresh()
      } catch {
        setContent(submitted)
        setError(t('error'))
      } finally {
        setIsSubmitting(false)
        setPendingReply(null)
      }
    },
    [content, isSubmitting, locale, onRefresh, remaining, replyTo, slug, t],
  )

  useEffect(() => {
    if (!pendingReply && !isSubmitting) return
    const threadElement = threadRef.current
    if (!threadElement) return

    const frameId = window.requestAnimationFrame(() => {
      threadElement.scrollTop = threadElement.scrollHeight
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [pendingReply, isSubmitting])

  const contentPortal = (
    <>
      {mobile && <div className="ni-quote-scrim" onClick={onClose} aria-hidden="true" />}
      <div
        className={cn('ni-quote-popover', isDragging && 'is-dragging', mobile && 'is-sheet')}
        style={{ left: frame.left, top: frame.top, width: frame.width, height: frame.height }}
        onPointerDownCapture={onInteract}
        onFocusCapture={onInteract}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        role="dialog"
        aria-modal={mobile ? true : undefined}
        aria-label={t('annotationTitle')}
      >
        <div
          className="ni-quote-popover-head"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="ni-quote-popover-grip" aria-hidden="true">
            <GripHorizontal className="size-4" />
          </span>
          <div className="ni-quote-popover-heading">
            <span className="ni-quote-popover-kicker">
              <MessageSquare className="size-3" aria-hidden="true" />
              {t('annotationTitle')}
            </span>
            <span className="ni-quote-popover-count">{t('annotationCount', { count: thread.length })}</span>
          </div>
          <button type="button" onClick={onClose} aria-label={t('close')}>
            <X className="size-3" aria-hidden="true" />
          </button>
        </div>

        {root.quote && (
          <div className="ni-quote-context">
            <blockquote className={cn('ni-quote-popover-quote', quoteExpanded && 'is-expanded')}>
              <span className={cn('ni-quote-popover-quote-text', quoteExpanded && 'is-expanded')}>{quoteText}</span>
            </blockquote>
            {canExpandQuote && (
              <button
                type="button"
                className="ni-quote-quote-toggle"
                aria-expanded={quoteExpanded}
                onClick={() => setQuoteExpanded((value) => !value)}
              >
                {quoteExpanded ? t('collapseQuote') : t('expandQuote')}
              </button>
            )}
          </div>
        )}

        <div className="ni-quote-thread" ref={threadRef}>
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

          {pendingReply && (
            <div className="ni-quote-message is-pending">
              <div className="ni-quote-message-head">
                <span className="ni-quote-message-author">{t('you')}</span>
                <span className="ni-quote-message-time">{t('sending')}</span>
              </div>
              <div className="ni-quote-message-content">{pendingReply}</div>
            </div>
          )}

          {aiCommentId && (
            <AiReplyStatusHint state={aiStatus ?? 'queued'} className="ni-quote-message is-ai is-pending" />
          )}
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
          <div className="ni-quote-ai-hint">
            <Sparkles className="size-3" aria-hidden="true" />
            {t('aiThreadHint')}
          </div>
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
              {isSubmitting ? t('submitting') : t('submit')}
            </button>
          </div>
        </form>
      </div>
    </>
  )

  return typeof document === 'undefined' ? null : createPortal(contentPortal, document.body)
}
