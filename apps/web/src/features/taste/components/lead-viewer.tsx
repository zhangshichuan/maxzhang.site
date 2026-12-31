import { Comment } from '@/src/features/engagement'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { useMediaQuery } from '@/src/shared/hooks/use-media-query'
import { cn } from '@/src/shared/utils'
import {
  localized,
  padTwo,
  plateSwipeTarget,
  resolvePlateSwipe,
  resolveSheetDismiss,
  tasteLeadCommentSlug,
  type PlateSwipeDirection,
  type TasteLead,
} from '../model'

interface LeadViewerProps {
  lead: TasteLead
  workSlug: string
  initialIndex?: number
  onClose: () => void
}

const SWIPE_SETTLE_MS = 260
const SNAP_BACK_MS = 240
const SHEET_DISMISS_MS = 200
const SWIPE_EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

interface PlateDrag {
  pointerId: number
  startX: number
  startY: number
  lastDx: number
  lastTime: number
  velocityX: number
  width: number
  base: number
  mode: 'pending' | 'horizontal' | 'skip'
}

interface SheetDrag {
  pointerId: number
  startY: number
  lastDy: number
  lastTime: number
  velocityY: number
}

/**
 * Still viewer for one screen lead. Desktop keeps arrows, ←/→ and Esc; touch
 * pointers get a swipeable wrap-around still track, a stage counter, and a
 * bottom sheet that dismisses by dragging its header. Thumbnails remain the
 * single-pointer alternative in both models. Comments stay with the lead; a
 * lead with no stills yet still opens for comments over a placeholder stage.
 */
export function LeadViewer({ lead, workSlug, initialIndex = 0, onClose }: LeadViewerProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const touch = useMediaQuery('(hover: none) and (pointer: coarse)')
  const sheet = useMediaQuery('(max-width: 700px)')
  const [index, setIndex] = useState(() =>
    lead.stills.length > 0 ? Math.min(Math.max(initialIndex, 0), lead.stills.length - 1) : 0,
  )
  const [portalReady, setPortalReady] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLButtonElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const plateDragRef = useRef<PlateDrag | null>(null)
  const sheetDragRef = useRef<SheetDrag | null>(null)
  const pendingDirRef = useRef<PlateSwipeDirection>(0)
  const closingRef = useRef(false)
  const commitTimerRef = useRef<number | null>(null)
  const sheetTimerRef = useRef<number | null>(null)
  const count = lead.stills.length
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0
  const swipe = touch && count > 1
  const sheetDrag = touch && sheet

  // Portal into <body> so the viewer escapes the page stacking context.
  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement | null
    setPortalReady(true)
    return () => {
      previousFocus.current?.focus()
    }
  }, [])

  useEffect(() => {
    setIndex(lead.stills.length > 0 ? Math.min(Math.max(initialIndex, 0), lead.stills.length - 1) : 0)
  }, [lead.id, lead.stills.length, initialIndex])

  // Touch gets focus on the panel itself so the close button never shows a
  // focus ring after a swipe; keyboard users land on close.
  useEffect(() => {
    if (!portalReady) return
    if (touch) panelRef.current?.focus({ preventScroll: true })
    else closeRef.current?.focus({ preventScroll: true })
  }, [portalReady, touch])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  // Warm every still of this lead so the neighbour slides appear instantly.
  useEffect(() => {
    if (!portalReady) return
    for (const item of lead.stills) {
      const image = new window.Image()
      image.src = item.src
    }
  }, [lead.stills, portalReady])

  useEffect(
    () => () => {
      if (commitTimerRef.current !== null) window.clearTimeout(commitTimerRef.current)
      if (sheetTimerRef.current !== null) window.clearTimeout(sheetTimerRef.current)
    },
    [],
  )

  // Centre the wrap-around track whenever the plate changes or the viewport
  // switches between the desktop single image and the touch track.
  useLayoutEffect(() => {
    pendingDirRef.current = 0
    if (commitTimerRef.current !== null) {
      window.clearTimeout(commitTimerRef.current)
      commitTimerRef.current = null
    }
    const track = trackRef.current
    if (!track) return
    track.style.transition = 'none'
    track.style.transform = swipe
      ? `translate3d(${-(safeIndex + 1) * track.clientWidth}px, 0, 0)`
      : 'translate3d(0, 0, 0)'
    track.style.transition = ''
  }, [lead.id, portalReady, safeIndex, swipe, count])

  useEffect(() => {
    if (!swipe) return
    const onResize = () => {
      const track = trackRef.current
      if (!track || plateDragRef.current) return
      track.style.transition = 'none'
      track.style.transform = `translate3d(${-(safeIndex + 1) * track.clientWidth}px, 0, 0)`
      track.style.transition = ''
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [swipe, safeIndex])

  const step = useCallback(
    (delta: number) => {
      setIndex((current) => {
        if (count <= 0) return 0
        return (Math.min(current, count - 1) + delta + count) % count
      })
    },
    [count],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // 输入评论时不抢键：Esc 不关弹窗，← → 不翻图版。
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return
      }
      if (event.key === 'Escape') {
        onClose()
      } else if (event.key === 'ArrowLeft') {
        step(-1)
      } else if (event.key === 'ArrowRight') {
        step(1)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose, step])

  function finishPlateCommit() {
    if (commitTimerRef.current !== null) {
      window.clearTimeout(commitTimerRef.current)
      commitTimerRef.current = null
    }
    const direction = pendingDirRef.current
    if (direction === 0) return
    pendingDirRef.current = 0
    setIndex((current) => (current + direction + count) % count)
  }

  function onTrackTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target !== trackRef.current || event.propertyName !== 'transform') return
    if (pendingDirRef.current !== 0) finishPlateCommit()
  }

  function snapTrackBack(track: HTMLDivElement, base: number) {
    track.style.transition = prefersReducedMotion() ? 'none' : `transform ${SNAP_BACK_MS}ms ${SWIPE_EASE}`
    track.style.transform = `translate3d(${base}px, 0, 0)`
  }

  function onStagePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!swipe || event.pointerType === 'mouse' || closingRef.current) return
    if (pendingDirRef.current !== 0) return
    const track = trackRef.current
    if (!track) return
    const width = track.clientWidth
    plateDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastDx: 0,
      lastTime: performance.now(),
      velocityX: 0,
      width,
      base: -(safeIndex + 1) * width,
      mode: 'pending',
    }
  }

  function onStagePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = plateDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (drag.mode === 'pending') {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
      if (Math.abs(dx) <= Math.abs(dy)) {
        // Vertical intent: let the sheet scroll natively.
        drag.mode = 'skip'
        return
      }
      drag.mode = 'horizontal'
      event.currentTarget.setPointerCapture?.(event.pointerId)
      const track = trackRef.current
      if (track) track.style.transition = 'none'
    }
    if (drag.mode !== 'horizontal') return
    const track = trackRef.current
    if (!track) return
    const clamped = Math.max(-drag.width, Math.min(drag.width, dx))
    const now = performance.now()
    const elapsed = Math.max(1, now - drag.lastTime)
    drag.velocityX = (clamped - drag.lastDx) / elapsed
    drag.lastDx = clamped
    drag.lastTime = now
    track.style.transform = `translate3d(${drag.base + clamped}px, 0, 0)`
  }

  function finishPlateDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = plateDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    plateDragRef.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (drag.mode !== 'horizontal') return
    const track = trackRef.current
    if (!track) return
    if (event.type === 'pointercancel') {
      snapTrackBack(track, drag.base)
      return
    }
    const dx = Math.max(-drag.width, Math.min(drag.width, event.clientX - drag.startX))
    const dy = event.clientY - drag.startY
    const direction = resolvePlateSwipe({ dx, dy, velocityX: drag.velocityX, width: drag.width })
    if (direction === 0) {
      snapTrackBack(track, drag.base)
      return
    }
    if (prefersReducedMotion()) {
      track.style.transition = 'none'
      setIndex((current) => (current + direction + count) % count)
      return
    }
    pendingDirRef.current = direction
    track.style.transition = `transform ${SWIPE_SETTLE_MS}ms ${SWIPE_EASE}`
    track.style.transform = `translate3d(${plateSwipeTarget({ base: drag.base, direction, width: drag.width })}px, 0, 0)`
    commitTimerRef.current = window.setTimeout(finishPlateCommit, SWIPE_SETTLE_MS + 90)
  }

  function onGrabPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!sheetDrag || event.pointerType === 'mouse' || closingRef.current) return
    const panel = panelRef.current
    if (!panel) return
    sheetDragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastDy: 0,
      lastTime: performance.now(),
      velocityY: 0,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    panel.style.transition = 'none'
    if (backdropRef.current) backdropRef.current.style.transition = 'none'
  }

  function onGrabPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = sheetDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const panel = panelRef.current
    if (!panel) return
    const dy = Math.max(0, event.clientY - drag.startY)
    const now = performance.now()
    const elapsed = Math.max(1, now - drag.lastTime)
    drag.velocityY = (dy - drag.lastDy) / elapsed
    drag.lastDy = dy
    drag.lastTime = now
    panel.style.transform = `translate3d(0, ${dy}px, 0)`
    if (backdropRef.current) {
      const height = window.innerHeight || 1
      backdropRef.current.style.opacity = String(Math.max(0, 1 - dy / (height * 0.6)))
    }
  }

  function finishSheetDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = sheetDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    sheetDragRef.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    const panel = panelRef.current
    if (!panel) return
    const backdrop = backdropRef.current
    const height = window.innerHeight || 1
    const dy = event.type === 'pointercancel' ? 0 : Math.max(0, event.clientY - drag.startY)
    const dismiss = event.type !== 'pointercancel' && resolveSheetDismiss({ dy, velocityY: drag.velocityY, height })
    const reduced = prefersReducedMotion()

    if (dismiss) {
      closingRef.current = true
      if (reduced) {
        onClose()
        return
      }
      panel.style.transition = `transform ${SHEET_DISMISS_MS}ms ease-in`
      panel.style.transform = 'translate3d(0, 100%, 0)'
      if (backdrop) {
        backdrop.style.transition = `opacity ${SHEET_DISMISS_MS}ms ease-in`
        backdrop.style.opacity = '0'
      }
      sheetTimerRef.current = window.setTimeout(onClose, SHEET_DISMISS_MS + 20)
      return
    }

    panel.style.transition = reduced ? 'none' : `transform ${SNAP_BACK_MS}ms ${SWIPE_EASE}`
    panel.style.transform = 'translate3d(0, 0, 0)'
    if (backdrop) {
      backdrop.style.transition = reduced ? 'none' : `opacity ${SNAP_BACK_MS}ms ease`
      backdrop.style.opacity = '1'
    }
    if (sheetTimerRef.current !== null) window.clearTimeout(sheetTimerRef.current)
    sheetTimerRef.current = window.setTimeout(
      () => {
        panel.style.transition = ''
        panel.style.transform = ''
        if (backdropRef.current) {
          backdropRef.current.style.transition = ''
          backdropRef.current.style.opacity = ''
        }
      },
      reduced ? 0 : SNAP_BACK_MS + 40,
    )
  }

  if (!portalReady) return null

  const photo = count > 0 ? lead.stills[safeIndex] : undefined
  const name = localized(lead.character, locale)
  const monogram = Array.from(name)[0] ?? '·'
  const slides = swipe
    ? [
        { key: 'clone-start', photo: lead.stills[count - 1] },
        ...lead.stills.map((item, i) => ({ key: `photo-${i}`, photo: item })),
        { key: 'clone-end', photo: lead.stills[0] },
      ]
    : count > 0
      ? [{ key: 'single', photo: lead.stills[safeIndex] }]
      : []
  const touchHints = [count > 1 ? t('viewer.hintSwipe') : null, sheetDrag ? t('viewer.hintPull') : null].filter(Boolean)
  const hint = touch ? touchHints.join(' · ') : count > 1 ? t('viewer.hint') : t('viewer.hintClose')

  const viewer = (
    <div
      className={cn('ni-cv', 'ni-cv--lead', touch && 'is-touch')}
      role="dialog"
      aria-modal="true"
      aria-label={t('viewer.label', { name })}
    >
      <button
        ref={backdropRef}
        type="button"
        className="ni-cv-backdrop"
        aria-label={t('close')}
        onClick={() => {
          if (!closingRef.current) onClose()
        }}
        tabIndex={-1}
      />
      <div ref={panelRef} className="ni-cv-panel" tabIndex={-1}>
        {sheetDrag ? (
          <div
            className="ni-cv-grab"
            onPointerDown={onGrabPointerDown}
            onPointerMove={onGrabPointerMove}
            onPointerUp={finishSheetDrag}
            onPointerCancel={finishSheetDrag}
          >
            <span className="ni-cv-grip" aria-hidden="true" />
            <button
              ref={closeRef}
              type="button"
              className="ni-cv-close"
              onClick={onClose}
              aria-label={t('close')}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button ref={closeRef} type="button" className="ni-cv-close" onClick={onClose} aria-label={t('close')}>
            <X className="size-4" aria-hidden="true" />
          </button>
        )}

        <div
          className={cn('ni-cv-stage', swipe && 'is-swipe')}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={finishPlateDrag}
          onPointerCancel={finishPlateDrag}
        >
          {count > 0 ? (
            <div className="ni-cv-track" ref={trackRef} onTransitionEnd={onTrackTransitionEnd}>
              {slides.map(({ key, photo: item }) => (
                <div className="ni-cv-slide" key={key}>
                  <img className="ni-cv-photo" src={item.src} alt={localized(item.alt, locale)} draggable={false} />
                </div>
              ))}
            </div>
          ) : (
            <span className="ni-cv-monogram" aria-hidden="true">
              {monogram}
            </span>
          )}
          {!touch && count > 1 && (
            <>
              <button
                type="button"
                className="ni-cv-nav ni-cv-nav--prev"
                onClick={() => step(-1)}
                aria-label={t('viewer.prev')}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ni-cv-nav ni-cv-nav--next"
                onClick={() => step(1)}
                aria-label={t('viewer.next')}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </>
          )}
          {swipe && (
            <span className="ni-cv-count ni-mono" aria-hidden="true">
              {padTwo(safeIndex + 1)} / {padTwo(count)}
            </span>
          )}
        </div>

        <aside className="ni-cv-rail">
          {count > 0 && (
            <p className="ni-kicker ni-mono" aria-live="polite">
              {t('viewer.plate', { index: padTwo(safeIndex + 1), total: padTwo(count) })}
            </p>
          )}
          <p className="ni-cv-name">{name}</p>
          {lead.actor && <p className="ni-cv-role">{t('screen.playedBy', { actor: localized(lead.actor, locale) })}</p>}

          {count > 1 && (
            <div className="ni-cv-thumbs">
              {lead.stills.map((item, i) => (
                <button
                  key={item.src}
                  type="button"
                  className={cn(i === safeIndex && 'is-active')}
                  onClick={() => setIndex(i)}
                  aria-label={t('viewer.thumb', { index: padTwo(i + 1) })}
                  aria-pressed={i === safeIndex}
                >
                  <img src={item.src} alt="" />
                </button>
              ))}
            </div>
          )}

          {photo && <p className="ni-cv-credit ni-mono">{t('photoCredit', { credit: photo.credit })}</p>}
          {hint && <p className="ni-cv-hint ni-mono">{hint}</p>}

          <div className="ni-comments ni-cv-comments">
            <Comment slug={tasteLeadCommentSlug(workSlug, lead.id)} locale={locale} />
          </div>
        </aside>
      </div>
    </div>
  )

  return createPortal(viewer, document.body)
}
