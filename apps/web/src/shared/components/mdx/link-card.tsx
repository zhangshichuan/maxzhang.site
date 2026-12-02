'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslations } from '@/src/i18n/client'

interface LinkCardProps {
  href: string
  title: ReactNode
  description?: ReactNode
  /** Small mono label above the title, e.g. `Related` or `Reference`. */
  meta?: ReactNode
  /** Override link classification. External http(s) links are detected by default. */
  external?: boolean
  children?: ReactNode
}

/**
 * A single reading recommendation or reference.
 *
 * Use it at the end of an article or section for substantial follow-up
 * reading. Ordinary inline links should stay inline.
 */
export function LinkCard({ href, title, description, meta, external, children }: LinkCardProps) {
  const t = useTranslations('Mdx')
  const isExternal = external ?? /^https?:\/\//i.test(href)
  const body = description ?? children

  return (
    <a className="mdx-link-card" href={href} {...(isExternal ? { target: '_blank', rel: 'noreferrer noopener' } : {})}>
      <div className="mdx-link-card-main">
        {meta ? <span className="mdx-link-card-meta">{meta}</span> : null}
        <span className="mdx-link-card-title">{title}</span>
        {body ? <div className="mdx-link-card-description">{body}</div> : null}
      </div>
      <span className="mdx-link-card-icon" aria-hidden="true">
        {isExternal ? <ArrowUpRight size={16} strokeWidth={1.75} /> : <ArrowRight size={16} strokeWidth={1.75} />}
      </span>
      {isExternal ? <span className="mdx-sr-only">{t('externalLink')}</span> : null}
    </a>
  )
}
