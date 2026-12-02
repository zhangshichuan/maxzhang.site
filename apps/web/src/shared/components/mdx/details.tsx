'use client'

import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'

interface DetailsProps {
  title: ReactNode
  /** Render expanded on first paint. Defaults to false. */
  defaultOpen?: boolean
  children: ReactNode
}

/**
 * Collapsible supplementary content.
 *
 * Use it for optional depth: exact calculations, edge cases, or a FAQ that
 * would interrupt the main argument if expanded by default. Never hide the
 * only explanation of a core claim here.
 */
export function Details({ title, defaultOpen = false, children }: DetailsProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <details className="mdx-details" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="mdx-details-summary">
        <span>{title}</span>
        <ChevronDown className="mdx-details-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
      </summary>
      <div className="mdx-details-body">{children}</div>
    </details>
  )
}
