'use client'

import type { ReactNode } from 'react'

interface TimelineProps {
  children: ReactNode
  /** Optional note under the timeline, e.g. the scope of the dates. */
  caption?: ReactNode
}

interface TimelineItemProps {
  /** Date or period shown in mono, e.g. `2017` or `2024–2026`. */
  date: ReactNode
  title?: ReactNode
  children?: ReactNode
}

/**
 * A chronological sequence where the order itself carries meaning.
 *
 * For a procedure the reader should follow, use `Steps`; for a causal
 * chain, write a bespoke article figure (see `docs/article-figures.md`).
 */
export function Timeline({ children, caption }: TimelineProps) {
  return (
    <div className="mdx-timeline-wrap">
      <ol className="mdx-timeline">{children}</ol>
      {caption ? <p className="mdx-timeline-caption">{caption}</p> : null}
    </div>
  )
}

/** One dated entry in a `Timeline`. */
export function TimelineItem({ date, title, children }: TimelineItemProps) {
  return (
    <li className="mdx-timeline-item">
      <span className="mdx-timeline-marker" aria-hidden="true" />
      <div className="mdx-timeline-content">
        <span className="mdx-timeline-date">{date}</span>
        {title ? <p className="mdx-timeline-title">{title}</p> : null}
        {children ? <div className="mdx-timeline-body">{children}</div> : null}
      </div>
    </li>
  )
}
