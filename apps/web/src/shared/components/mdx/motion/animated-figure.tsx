'use client'

import type { ReactNode } from 'react'
import { forwardRef } from 'react'
import { cx } from './tones'

interface AnimatedFigureProps {
  kicker?: ReactNode
  title?: ReactNode
  /** Accessible description of the relationship the figure explains. */
  label: string
  caption?: ReactNode
  toolbar?: ReactNode
  motion?: boolean
  state?: 'hidden' | 'visible'
  replayKey?: number
  className?: string
  children: ReactNode
}

/**
 * Shared frame for the animated MDX figures.
 *
 * The frame is deliberately quiet: a hairline panel, a mono header and a
 * caption. It adds no shadow, radius, gradient or ambient animation.
 */
export const AnimatedFigure = forwardRef<HTMLElement, AnimatedFigureProps>(function AnimatedFigure(
  { kicker, title, label, caption, toolbar, motion = false, state = 'visible', replayKey = 0, className, children },
  ref,
) {
  return (
    <figure
      ref={ref}
      className={cx('mdx-anim', className)}
      aria-label={label}
      data-motion={motion ? 'on' : 'off'}
      data-state={state}
    >
      {kicker || title || toolbar ? (
        <div className="mdx-anim-head">
          <span className="mdx-anim-kicker">{kicker}</span>
          <div className="mdx-anim-head-end">
            {title ? <span className="mdx-anim-title">{title}</span> : null}
            {toolbar ? <div className="mdx-anim-toolbar">{toolbar}</div> : null}
          </div>
        </div>
      ) : null}

      <div className="mdx-anim-body" key={replayKey}>
        {children}
      </div>

      {caption ? <figcaption className="mdx-anim-caption">{caption}</figcaption> : null}
    </figure>
  )
})
