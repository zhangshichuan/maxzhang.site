import type { ReactNode } from 'react'

interface TermProps {
  children: ReactNode
  note: ReactNode
}

/**
 * An inline glossary term. The note is always available to screen readers;
 * pointer and keyboard users get the same note in a quiet popover. No client
 * state is needed, so the term works without JavaScript.
 */
export function Term({ children, note }: TermProps) {
  return (
    <span className="mdx-term" tabIndex={0}>
      {children}
      <span className="mdx-term-popover" aria-hidden="true">
        {note}
      </span>
      <span className="mdx-sr-only">{note}</span>
    </span>
  )
}
