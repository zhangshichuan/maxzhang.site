'use client'

import type { ReactNode } from 'react'
import { useTranslations } from '@/src/i18n/client'

interface HeadingAnchorProps extends React.ComponentPropsWithoutRef<'h2'> {
  children?: ReactNode
}

/**
 * An H2 with a hover/focus link to its own section.
 *
 * IDs are assigned at build time by `scripts/remark-toc-links.mjs`, so the
 * anchor exists in static HTML, works without JS, and can be copied from the
 * address bar. Headings without an id render unchanged.
 */
export function HeadingAnchor({ id, children, ...props }: HeadingAnchorProps) {
  const t = useTranslations('Mdx')

  if (!id) {
    return <h2 {...props}>{children}</h2>
  }

  return (
    <h2 id={id} {...props}>
      {children}
      <a className="ni-heading-anchor" href={`#${id}`} aria-label={t('headingLink')}>
        <span aria-hidden="true">#</span>
      </a>
    </h2>
  )
}
