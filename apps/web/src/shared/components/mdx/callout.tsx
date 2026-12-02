'use client'

import { Info, Lightbulb, OctagonAlert, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslations } from '@/src/i18n/client'

const calloutIcons = {
  note: Info,
  tip: Lightbulb,
  warning: TriangleAlert,
  danger: OctagonAlert,
} as const

type CalloutType = keyof typeof calloutIcons

const calloutClassNames: Record<CalloutType, string> = {
  note: 'mdx-callout mdx-callout--note',
  tip: 'mdx-callout mdx-callout--tip',
  warning: 'mdx-callout mdx-callout--warning',
  danger: 'mdx-callout mdx-callout--danger',
}

interface CalloutProps {
  /**
   * Visual and semantic tone. Unsupported values fall back to `note`
   * so a typo in MDX never breaks the whole article.
   */
  type?: CalloutType | (string & {})
  title?: ReactNode
  children: ReactNode
}

function resolveType(type: string | undefined): CalloutType {
  return type && Object.prototype.hasOwnProperty.call(calloutIcons, type) ? (type as CalloutType) : 'note'
}

/**
 * A short, self-contained note that supplements the main argument.
 *
 * Use it for caveats, product judgment, and failure modes. Long explanations
 * belong in normal prose; a page full of callouts loses its hierarchy.
 */
export function Callout({ type, title, children }: CalloutProps) {
  const t = useTranslations('Mdx')
  const kind = resolveType(type)
  const Icon = calloutIcons[kind]

  return (
    <div className={calloutClassNames[kind]} role="note" aria-label={t(kind)}>
      <div className="mdx-callout-head">
        <span className="mdx-callout-icon" aria-hidden="true">
          <Icon size={14} strokeWidth={1.75} />
        </span>
        <span className="mdx-callout-label">{t(kind)}</span>
        {title ? <span className="mdx-callout-title">{title}</span> : null}
      </div>
      <div className="mdx-callout-body">{children}</div>
    </div>
  )
}
