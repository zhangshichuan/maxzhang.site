'use client'

import type { ReactNode } from 'react'

type StatTone = 'mint' | 'amber' | 'neutral'

const statToneClassNames: Record<StatTone, string> = {
  mint: 'mdx-stat mdx-stat--mint',
  amber: 'mdx-stat mdx-stat--amber',
  neutral: 'mdx-stat mdx-stat--neutral',
}

interface StatsProps {
  children: ReactNode
  /** Optional note under the grid, e.g. the source of the numbers. */
  caption?: ReactNode
}

interface StatProps {
  value: ReactNode
  label: ReactNode
  /** Unit rendered next to the value, e.g. `USD` or `ms`. */
  unit?: ReactNode
  note?: ReactNode
  tone?: StatTone
}

/**
 * A small set of numbers that support the argument.
 *
 * For more than six values, or values that need row-level comparison, use a
 * Markdown table. Numbers should include a source in `caption` or `note`.
 */
export function Stats({ children, caption }: StatsProps) {
  return (
    <div className="mdx-stats-wrap">
      <div className="mdx-stats" role="list">
        {children}
      </div>
      {caption ? <p className="mdx-stats-caption">{caption}</p> : null}
    </div>
  )
}

/** One metric in a `Stats` grid. */
export function Stat({ value, label, unit, note, tone = 'mint' }: StatProps) {
  return (
    <div className={statToneClassNames[tone]} role="listitem">
      <span className="mdx-stat-label">{label}</span>
      <span className="mdx-stat-value">
        {value}
        {unit ? <span className="mdx-stat-unit">{unit}</span> : null}
      </span>
      {note ? <span className="mdx-stat-note">{note}</span> : null}
    </div>
  )
}
