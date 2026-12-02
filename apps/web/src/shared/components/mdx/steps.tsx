'use client'

import type { ReactNode } from 'react'

interface StepsProps {
  children: ReactNode
}

/**
 * A numbered procedure with a vertical rail.
 *
 * Wrap a standard ordered list; keep one action per list item. Nested lists
 * stay inside the step and are not re-numbered.
 */
export function Steps({ children }: StepsProps) {
  return <div className="mdx-steps">{children}</div>
}
