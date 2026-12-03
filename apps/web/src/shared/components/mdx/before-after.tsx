'use client'

import { useTranslations } from '@/src/i18n/client'
import { GripVertical } from 'lucide-react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'
import { Children, isValidElement, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { clamp } from './motion/geometry'
import { ResetButton } from './motion/playback-controls'
import { cx } from './motion/tones'

interface BeforeAfterProps {
  label: string
  beforeLabel?: ReactNode
  afterLabel?: ReactNode
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  /**
   * `switch` is the text-friendly mode: one full-width panel at a time.
   * `wipe` overlays both sides for image-like content and adds a range input.
   */
  variant?: 'switch' | 'wipe'
  defaultSide?: 'before' | 'after'
  defaultPosition?: number
  children: ReactNode
}

interface SideProps {
  children: ReactNode
}

/** Marker child for `BeforeAfter`. */
export function Before({ children }: SideProps) {
  return <>{children}</>
}

/** Marker child for `BeforeAfter`. */
export function After({ children }: SideProps) {
  return <>{children}</>
}

function collectSide(children: ReactNode, type: typeof Before | typeof After): ReactNode {
  const match = Children.toArray(children).find(
    (child): child is ReactElement<SideProps> => isValidElement<SideProps>(child) && child.type === type,
  )
  return match?.props.children ?? null
}

/**
 * Compare two states.
 *
 * Text should use `variant="switch"` so each side gets the full width; a
 * spatial wipe only reads well for images. Both modes keep both sides in the
 * DOM, and neither autoplays.
 */
export function BeforeAfter({
  label,
  beforeLabel,
  afterLabel,
  caption,
  kicker,
  title,
  variant = 'switch',
  defaultSide = 'before',
  defaultPosition = 50,
  children,
}: BeforeAfterProps) {
  const t = useTranslations('Mdx')
  const [side, setSide] = useState<'before' | 'after'>(defaultSide)
  const [position, setPosition] = useState(clamp(defaultPosition, 0, 100))
  const before = collectSide(children, Before)
  const after = collectSide(children, After)

  if (!before && !after) return null

  if (variant === 'switch') {
    return (
      <AnimatedFigure
        kicker={kicker}
        title={title}
        label={label}
        caption={caption}
        toolbar={
          <div className="mdx-ba-switch" role="group" aria-label={t('beforeAfter')}>
            <button
              type="button"
              className="mdx-ba-switch-button"
              aria-pressed={side === 'before'}
              onClick={() => setSide('before')}
            >
              {beforeLabel ?? t('before')}
            </button>
            <button
              type="button"
              className="mdx-ba-switch-button"
              aria-pressed={side === 'after'}
              onClick={() => setSide('after')}
            >
              {afterLabel ?? t('after')}
            </button>
          </div>
        }
        className="mdx-ba-figure"
      >
        <div className="mdx-ba mdx-ba--switch">
          <div className="mdx-ba-stage mdx-ba-stage--switch">
            <div
              className={cx('mdx-ba-layer mdx-ba-layer--before', side === 'before' && 'is-active')}
              aria-hidden={side !== 'before'}
              inert={side !== 'before'}
            >
              {before}
            </div>
            <div
              className={cx('mdx-ba-layer mdx-ba-layer--after', side === 'after' && 'is-active')}
              aria-hidden={side !== 'after'}
              inert={side !== 'after'}
            >
              {after}
            </div>
          </div>
          <p className="mdx-ba-hint">{t('beforeAfterSwitchHint')}</p>
        </div>
      </AnimatedFigure>
    )
  }

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      toolbar={<ResetButton onClick={() => setPosition(clamp(defaultPosition, 0, 100))} />}
      className="mdx-ba-figure"
    >
      <div className="mdx-ba">
        <div className="mdx-ba-stage" style={{ '--mdx-pos': `${position}%` } as CSSProperties}>
          <div className="mdx-ba-layer mdx-ba-layer--after">{after}</div>
          <div className="mdx-ba-layer mdx-ba-layer--before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
            {before}
          </div>

          <div className="mdx-ba-labels" aria-hidden="true">
            <span>{beforeLabel ?? t('before')}</span>
            <span>{afterLabel ?? t('after')}</span>
          </div>

          <input
            className="mdx-ba-range"
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            aria-label={`${t('beforeAfter')}: ${label}`}
          />

          <div className="mdx-ba-divider" aria-hidden="true">
            <span className="mdx-ba-handle">
              <GripVertical size={14} strokeWidth={1.75} />
            </span>
          </div>
        </div>

        <p className="mdx-ba-hint">{t('beforeAfterHint')}</p>
      </div>
    </AnimatedFigure>
  )
}
