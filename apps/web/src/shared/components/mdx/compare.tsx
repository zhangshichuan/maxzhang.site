'use client'

import type { ReactNode } from 'react'

type CompareTone = 'neutral' | 'mint' | 'amber'

const compareToneClassNames: Record<CompareTone, string> = {
  neutral: 'mdx-compare-item mdx-compare-item--neutral',
  mint: 'mdx-compare-item mdx-compare-item--mint',
  amber: 'mdx-compare-item mdx-compare-item--amber',
}

interface CompareProps {
  children: ReactNode
  /** Optional note under the comparison, e.g. the basis for the comparison. */
  caption?: ReactNode
  /** Accessible name for the comparison group. */
  label?: string
}

interface CompareItemProps {
  title?: ReactNode
  /** Small mono label above the title, e.g. `Before` or `Traditional AI`. */
  label?: ReactNode
  tone?: CompareTone
  children: ReactNode
}

/**
 * Two or more alternatives shown side by side.
 *
 * Use it when the contrast itself is the point. If readers only need one
 * option at a time, use `Tabs`; for numeric rows, use `Stats` or a table.
 */
export function Compare({ children, caption, label }: CompareProps) {
  return (
    <div className="mdx-compare-wrap">
      <div className="mdx-compare" role={label ? 'group' : undefined} aria-label={label}>
        {children}
      </div>
      {caption ? <p className="mdx-compare-caption">{caption}</p> : null}
    </div>
  )
}

/** One side of a `Compare` block. */
export function CompareItem({ title, label, tone = 'neutral', children }: CompareItemProps) {
  return (
    <div className={compareToneClassNames[tone]}>
      {title || label ? (
        <div className="mdx-compare-head">
          {label ? <span className="mdx-compare-label">{label}</span> : null}
          {title ? <p className="mdx-compare-title">{title}</p> : null}
        </div>
      ) : null}
      <div className="mdx-compare-body">{children}</div>
    </div>
  )
}
