'use client'

import type { ReactNode } from 'react'
import { useId } from 'react'
import { useTranslations } from '@/src/i18n/client'

interface TakeawaysProps {
  title?: ReactNode
  children: ReactNode
}

/**
 * The few conclusions a reader should keep after closing the article.
 *
 * The body is normal MDX, usually an unordered list. List items are numbered
 * by CSS so authors can keep using Markdown instead of a bespoke items prop.
 */
export function Takeaways({ title, children }: TakeawaysProps) {
  const t = useTranslations('Mdx')
  const titleId = useId()

  return (
    <section className="mdx-takeaways" aria-labelledby={titleId}>
      <div className="mdx-block-head">
        <span className="mdx-block-rule" aria-hidden="true" />
        <p className="mdx-block-title" id={titleId}>
          {title ?? t('takeaways')}
        </p>
      </div>
      <div className="mdx-takeaways-body">{children}</div>
    </section>
  )
}
