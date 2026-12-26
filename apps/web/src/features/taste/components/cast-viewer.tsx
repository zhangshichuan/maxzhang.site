import { Comment } from '@/src/features/engagement'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils'
import { localized, padTwo, tasteCastCommentSlug, type TasteCastMember } from '../model'

interface CastViewerProps {
  member: TasteCastMember
  workSlug: string
  onClose: () => void
}

/** Plate viewer for one cast member: arrow keys flip plates, Esc closes, comments stay with the member. */
export function CastViewer({ member, workSlug, onClose }: CastViewerProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const [index, setIndex] = useState(0)
  const [portalReady, setPortalReady] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const count = member.photos.length
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0

  // Portal into <body> so the viewer escapes the page stacking context.
  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement | null
    setPortalReady(true)
    return () => {
      previousFocus.current?.focus()
    }
  }, [])

  useEffect(() => {
    setIndex(0)
  }, [member.id])

  useEffect(() => {
    if (portalReady) closeRef.current?.focus()
  }, [portalReady])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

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

  if (!portalReady || count === 0) return null

  const photo = member.photos[safeIndex]
  const name = localized(member.name, locale)

  const viewer = (
    <div className="ni-cv" role="dialog" aria-modal="true" aria-label={t('viewer.label', { name })}>
      <button type="button" className="ni-cv-backdrop" aria-label={t('close')} onClick={onClose} tabIndex={-1} />
      <div className="ni-cv-panel">
        <button ref={closeRef} type="button" className="ni-cv-close" onClick={onClose} aria-label={t('close')}>
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="ni-cv-stage">
          <img className="ni-cv-photo" src={photo.src} alt={localized(photo.alt, locale)} />
          {count > 1 && (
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
        </div>

        <aside className="ni-cv-rail">
          <p className="ni-kicker ni-mono">
            {t('viewer.plate', { index: padTwo(safeIndex + 1), total: padTwo(count) })}
          </p>
          <p className="ni-cv-name">{name}</p>
          {member.latinName !== name && <p className="ni-cv-latin ni-mono">{member.latinName}</p>}
          <p className="ni-cv-role">{t('asRole', { role: member.role })}</p>
          {photo.note && <p className="ni-cv-note">{localized(photo.note, locale)}</p>}

          <div className="ni-cv-thumbs">
            {member.photos.map((item, i) => (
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

          <p className="ni-cv-credit ni-mono">{t('photoCredit', { credit: photo.credit })}</p>
          <p className="ni-cv-hint ni-mono">{t('viewer.hint')}</p>

          <div className="ni-comments ni-cv-comments">
            <Comment slug={tasteCastCommentSlug(workSlug, member.id)} locale={locale} />
          </div>
        </aside>
      </div>
    </div>
  )

  return createPortal(viewer, document.body)
}
