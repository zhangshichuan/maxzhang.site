'use client'

import { addComment } from '@/src/features/engagement/server-functions'
import { MAX_QUOTE_LENGTH } from '../model/comment'
import { anchorFromSelection, indexProse } from '../model/quote-anchor'
import { quotePanelStyle } from './floating-panel-style'
import { notifyCommentAdded } from '../model/comment-events'
import { useTranslations } from '@/src/i18n/client'
import { useBodyScrollLock } from '@/src/shared/hooks/use-body-scroll-lock'
import { useMediaQuery } from '@/src/shared/hooks/use-media-query'
import { getThumbmark } from '@thumbmarkjs/thumbmarkjs'
import { AlertCircle, MessageSquarePlus, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

interface SelectionCommentProps {
  slug: string
  locale: string
  /** Container whose text can be selected for quotes; defaults to article prose. */
  rootSelector?: string
  /** Whether posted quotes trigger an AI reply (off for the taste archive). */
  aiReplies?: boolean
}

interface SelectionAnchor {
  text: string
  quoteStart: number | null
  quoteEnd: number | null
  quotePrefix: string | null
  quoteSuffix: string | null
  triggerX: number
  triggerY: number
  triggerAbove: boolean
  panelStyle: CSSProperties
}

const MIN_SELECTION_LENGTH = 2

function boundQuote(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.length > MAX_QUOTE_LENGTH ? `${trimmed.slice(0, MAX_QUOTE_LENGTH - 1)}…` : trimmed
}

export function SelectionComment({
  slug,
  locale,
  rootSelector = '.ni-prose',
  aiReplies = true,
}: SelectionCommentProps) {
  const t = useTranslations('Comment')
  const [selected, setSelected] = useState<SelectionAnchor | null>(null)
  const [isComposing, setIsComposing] = useState(false)
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mobile = useMediaQuery('(max-width: 700px)')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useBodyScrollLock(isComposing && mobile)

  const readSelection = useCallback(() => {
    if (isComposing) return

    requestAnimationFrame(() => {
      const selection = window.getSelection()
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelected(null)
        return
      }

      const range = selection.getRangeAt(0)
      const prose = document.querySelector<HTMLElement>(rootSelector)
      if (!prose || !prose.contains(range.commonAncestorContainer)) {
        setSelected(null)
        return
      }

      const anchor = anchorFromSelection(indexProse(prose), range)
      const text = anchor?.quote ?? boundQuote(selection.toString())
      if (!text || text.length < MIN_SELECTION_LENGTH) {
        setSelected(null)
        return
      }

      const rects = Array.from(range.getClientRects())
      const firstRect = rects[0] ?? range.getBoundingClientRect()
      const rect = rects[rects.length - 1] ?? firstRect
      if (rect.width === 0 && rect.height === 0) {
        setSelected(null)
        return
      }

      const triggerX = (firstRect.left + rect.right) / 2
      const triggerAbove = firstRect.top >= 84
      const triggerY = triggerAbove ? firstRect.top - 10 : Math.min(rect.bottom + 10, window.innerHeight - 58)

      setSelected({
        text,
        quoteStart: anchor?.quoteStart ?? null,
        quoteEnd: anchor?.quoteEnd ?? null,
        quotePrefix: anchor?.quotePrefix ?? null,
        quoteSuffix: anchor?.quoteSuffix ?? null,
        triggerX,
        triggerY,
        triggerAbove,
        panelStyle: quotePanelStyle(rect, true),
      })
    })
  }, [isComposing, rootSelector])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const hide = () => {
      // 正在撰写时不要让页面滚动、窗口缩放把引用框收掉。
      if (isComposing) return
      setSelected(null)
    }
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(readSelection, 180)
    }

    document.addEventListener('pointerup', schedule)
    document.addEventListener('keyup', schedule)
    document.addEventListener('selectionchange', schedule)
    window.addEventListener('scroll', hide, { passive: true })
    window.addEventListener('resize', hide)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointerup', schedule)
      document.removeEventListener('keyup', schedule)
      document.removeEventListener('selectionchange', schedule)
      window.removeEventListener('scroll', hide)
      window.removeEventListener('resize', hide)
    }
  }, [isComposing, readSelection])

  useEffect(() => {
    if (isComposing) textareaRef.current?.focus()
  }, [isComposing])

  const cancel = useCallback(() => {
    setIsComposing(false)
    setContent('')
    setError(null)
    setSelected(null)
    window.getSelection()?.removeAllRanges()
  }, [])

  // 点击面板以外的空白区域直接关闭引用框，避免它一直挂在页面上。
  useEffect(() => {
    if (!isComposing) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('.selection-comment-panel')) return
      cancel()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [cancel, isComposing])

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      if (!selected || !content.trim() || isSubmitting) return

      setIsSubmitting(true)
      setError(null)

      try {
        const { thumbmark } = await getThumbmark()
        const result = await addComment({
          data: {
            slug,
            content,
            fingerprint: thumbmark,
            quote: selected.text,
            quoteStart: selected.quoteStart ?? undefined,
            quoteEnd: selected.quoteEnd ?? undefined,
            quotePrefix: selected.quotePrefix ?? undefined,
            quoteSuffix: selected.quoteSuffix ?? undefined,
            locale,
          },
        })

        if (result.success) {
          notifyCommentAdded({
            slug,
            remaining: result.remaining,
            aiCommentId: result.aiQueued ? result.comment?.id : undefined,
            aiQueued: result.aiQueued,
            aiError: result.aiError,
          })
          setIsComposing(false)
          setContent('')
          setSelected(null)
          window.getSelection()?.removeAllRanges()
        } else {
          setError(result.error === 'RATE_LIMITED' ? t('rateLimited') : result.error || t('error'))
        }
      } catch (err) {
        console.error('Failed to post selection comment:', err)
        setError(t('error'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [content, isSubmitting, locale, selected, slug, t],
  )

  if (!selected) return null

  if (!isComposing) {
    return (
      <button
        type="button"
        className={selected.triggerAbove ? 'selection-comment-trigger is-above' : 'selection-comment-trigger is-below'}
        style={{
          left: 'clamp(112px, ' + selected.triggerX + 'px, calc(100vw - 112px))',
          top: selected.triggerY,
        }}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          setIsComposing(true)
          setContent('')
          setError(null)
        }}
      >
        <span className="selection-comment-trigger-icon">
          <MessageSquarePlus className="size-4" aria-hidden="true" />
        </span>
        <span className="selection-comment-trigger-label">{t('quoteTrigger')}</span>
      </button>
    )
  }

  return (
    <>
      {mobile && <div className="selection-comment-scrim" onClick={cancel} aria-hidden="true" />}
      <form
        className={mobile ? 'selection-comment-panel is-sheet' : 'selection-comment-panel'}
        style={selected.panelStyle}
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal={mobile ? true : undefined}
        aria-label={t('quoteSelection')}
        onKeyDown={(event) => {
          if (event.key === 'Escape') cancel()
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault()
            event.currentTarget.requestSubmit()
          }
        }}
      >
        <div className="selection-comment-head">
          <span className="selection-comment-title">
            <MessageSquarePlus className="size-3" aria-hidden="true" />
            {t('quoteSelection')}
          </span>
          <button type="button" onClick={cancel} aria-label={t('removeQuote')}>
            <X className="size-3" aria-hidden="true" />
          </button>
        </div>

        <div className="selection-comment-body">
          <div className="selection-comment-context">
            <span className="selection-comment-label">{t('quoteLabel')}</span>
            <blockquote className="selection-comment-quote">
              <span className="selection-comment-quote-text">{selected.text.replace(/\s*\n+\s*/g, ' ')}</span>
            </blockquote>
            {aiReplies && <p className="selection-comment-hint">{t('aiHint')}</p>}
          </div>

          <div className="selection-comment-editor">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={t('placeholder')}
              maxLength={1000}
              disabled={isSubmitting}
            />

            {error && (
              <div className="selection-comment-error" role="alert">
                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}
          </div>
        </div>

        <div className="selection-comment-foot">
          <span>{content.length}/1000</span>
          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="btn btn-primary selection-comment-submit"
          >
            {isSubmitting ? t('submitting') : t('submit')}
          </button>
        </div>
      </form>
    </>
  )
}
