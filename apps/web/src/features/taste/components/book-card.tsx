import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { localized, tasteHref, type TasteBook } from '../model'

interface BookCardProps {
  work: TasteBook
  label: string
  commentCount: number
}

/** A book on the shelf: cover centred in a 2 / 3 mat, author and year below. */
export function BookCard({ work, label, commentCount }: BookCardProps) {
  const locale = useLocale()
  const t = useTranslations('TastePage')
  const title = localized(work.title, locale)

  return (
    <Link href={tasteHref(work.slug)} className="ni-book">
      <span className="ni-book-frame">
        <img src={work.cover} alt={localized(work.coverAlt, locale)} loading="lazy" decoding="async" />
        <span className="ni-book-index ni-mono" aria-hidden="true">
          {label}
        </span>
      </span>
      <span className="ni-book-title">{title}</span>
      <span className="ni-book-meta">
        {localized(work.author, locale)} · {work.year}
      </span>
      <span className="ni-book-foot ni-mono">
        <span>{t('bookPages', { count: work.pages })}</span>
        <span>{t(commentCount === 1 ? 'commentsCountOne' : 'commentsCount', { count: commentCount })}</span>
      </span>
    </Link>
  )
}
