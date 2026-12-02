'use client'

import { Maximize2, X } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useTranslations } from '@/src/i18n/client'

interface FigureProps {
  src: string
  alt: string
  /** Caption shown under the image. Can also be passed as children. */
  caption?: ReactNode
  /** Attribution or source line. Kept visually separate from the caption. */
  credit?: ReactNode
  width?: number
  height?: number
  /** Load immediately for the first image above the fold. */
  priority?: boolean
  /** Open the image in a full-viewport dialog. Defaults to true. */
  zoomable?: boolean
  children?: ReactNode
}

/**
 * An article image with a caption, optional credit, and a native dialog
 * lightbox. `width` and `height` are passed through to reserve layout space.
 */
export function Figure({
  src,
  alt,
  caption,
  credit,
  width,
  height,
  priority = false,
  zoomable = true,
  children,
}: FigureProps) {
  const t = useTranslations('Mdx')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const description = caption ?? children

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  function openDialog() {
    setOpen(true)
    dialogRef.current?.showModal()
  }

  function closeDialog() {
    dialogRef.current?.close()
  }

  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) closeDialog()
  }

  function handleDialogStageClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) closeDialog()
  }

  const image = (
    <img src={src} alt={alt} width={width} height={height} loading={priority ? 'eager' : 'lazy'} decoding="async" />
  )

  return (
    <figure className="mdx-figure">
      {zoomable ? (
        <button
          type="button"
          className="mdx-figure-open"
          onClick={openDialog}
          aria-label={`${t('zoomFigure')}: ${alt}`}
        >
          {image}
          <span className="mdx-figure-zoom" aria-hidden="true">
            <Maximize2 size={13} strokeWidth={1.75} />
          </span>
        </button>
      ) : (
        image
      )}

      {description || credit ? (
        <figcaption className="mdx-figure-caption">
          {description ? <div className="mdx-figure-description">{description}</div> : null}
          {credit ? <span className="mdx-figure-credit">{credit}</span> : null}
        </figcaption>
      ) : null}

      {zoomable ? (
        <dialog
          ref={dialogRef}
          className="mdx-figure-dialog"
          aria-label={alt}
          onClick={handleDialogClick}
          onClose={() => setOpen(false)}
        >
          <div className="mdx-figure-dialog-inner" onClick={handleDialogStageClick}>
            <button type="button" className="mdx-figure-close" onClick={closeDialog} aria-label={t('closeFigure')}>
              <X size={18} strokeWidth={1.75} />
            </button>
            <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
            {description || credit ? (
              <div className="mdx-figure-dialog-caption">
                {description ? <div className="mdx-figure-dialog-copy">{description}</div> : null}
                {credit ? <span>{credit}</span> : null}
              </div>
            ) : null}
          </div>
        </dialog>
      ) : null}
    </figure>
  )
}
