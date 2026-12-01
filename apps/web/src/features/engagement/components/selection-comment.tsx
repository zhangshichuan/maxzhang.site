'use client'

import { addComment } from '@/src/features/engagement/server-functions'
import { MAX_QUOTE_LENGTH } from '../model/comment'
import { notifyCommentAdded } from '../model/comment-events'
import { useTranslations } from '@/src/i18n/client'
import { getThumbmark } from '@thumbmarkjs/thumbmarkjs'
import { AlertCircle, MessageSquarePlus, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

interface SelectionCommentProps {
  slug: string
}

interface SelectionAnchor {
  text: string
  triggerX: number
  triggerY: number
  panelX: number
  panelY: number
}

const MIN_SELECTION_LENGTH = 2
const PANEL_WIDTH = 360
const PANEL_HEIGHT = 280

function boundQuote(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.length > MAX_QUOTE_LENGTH ? `${trimmed.slice(0, MAX_QUOTE_LENGTH - 1)}…` : trimmed
}

export function SelectionComment({ slug }: SelectionCommentProps) {
  const t = useTranslations('Comment')
  const [selected, setSelected] = useState<SelectionAnchor | null>(null)
  const [isComposing, setIsComposing] = useState(false)
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const readSelection = useCallback(() => {
    if (isComposing) return

    requestAnimationFrame(() => {
      const selection = window.getSelection()
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelected(null)
        return
      }

      const text = boundQuote(selection.toString())
      if (!text || text.length < MIN_SELECTION_LENGTH) {
        setSelected(null)
        return
      }

      const range = selection.getRangeAt(0)
      const prose = document.querySelector('.ni-prose')
      if (!prose || !prose.contains(range.commonAncestorContainer)) {
        setSelected(null)
        return
      }

      const rects = Array.from(range.getClientRects())
      const rect = rects[rects.length - 1] ?? range.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) {
        setSelected(null)
        return
      }

      const triggerX = Math.min(Math.max(rect.right, 110), window.innerWidth - 12)
      const triggerY = Math.min(rect.bottom + 8, window.innerHeight - 52)
      const panelX = Math.min(Math.max(rect.left, 12), Math.max(12, window.innerWidth - PANEL_WIDTH - 12))
      const below = rect.bottom + 8
      const panelY = below + PANEL_HEIGHT > window.innerHeight ? Math.max(12, rect.top - PANEL_HEIGHT - 8) : below

      setSelected({ text, triggerX, triggerY, panelX, panelY })
    })
  }, [isComposing])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const hide = () => {
      if (!isComposing) setSelected(null)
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

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      if (!selected || !content.trim() || isSubmitting) return

      setIsSubmitting(true)
      setError(null)

      try {
        const { thumbmark } = await getThumbmark()
        const result = await addComment({
          data: { slug, content, fingerprint: thumbmark, quote: selected.text },
        })

        if (result.success) {
          notifyCommentAdded({ slug, remaining: result.remaining })
          setIsComposing(false)
          setContent('')
          setSelected(null)
          window.getSelection()?.removeAllRanges()
        } else {
          setError(result.error || t('error'))
        }
      } catch (err) {
        console.error('Failed to post selection comment:', err)
        setError(t('error'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [content, isSubmitting, selected, slug, t],
  )

  if (!selected) return null

  if (!isComposing) {
    return (
      <button
        type="button"
        className="selection-comment-trigger"
        style={{ left: selected.triggerX, top: selected.triggerY }}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          setIsComposing(true)
          setContent('')
          setError(null)
        }}
      >
        <MessageSquarePlus className="size-3" aria-hidden="true" />
        {t('quoteSelection')}
      </button>
    )
  }

  return (
    <form
      className="selection-comment-panel"
      style={{ left: selected.panelX, top: selected.panelY }}
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') cancel()
      }}
    >
      <div className="selection-comment-head">
        <span>{t('quoteSelection')}</span>
        <button type="button" onClick={cancel} aria-label={t('removeQuote')}>
          <X className="size-3" aria-hidden="true" />
        </button>
      </div>

      <blockquote className="selection-comment-quote">{selected.text}</blockquote>

      <textarea
        ref={textareaRef}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder={t('placeholder')}
        maxLength={1000}
        disabled={isSubmitting}
        className="ios-textarea"
      />

      {error && (
        <div className="selection-comment-error" role="alert">
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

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
  )
}
