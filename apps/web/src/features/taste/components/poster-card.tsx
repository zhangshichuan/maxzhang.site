import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { localized, tasteHref, type TasteScreenWork } from '../model'

interface PosterCardProps {
  work: TasteScreenWork
  label: string
  commentCount: number
}

/** A film or series poster: hover/focus lifts a caption veil with the first cast names. */
export function PosterCard({ work, label, commentCount }: PosterCardProps) {
  const locale = useLocale()
  const t = useTranslations('TastePage')
  const title = localized(work.title, locale)
  const country = localized(work.country, locale)
  const formatLabel = t(work.format === 'series' ? 'format.series' : 'format.film')
  const castNames = work.cast.slice(0, 3).map((member) => localized(member.name, locale))
  const hasCast = work.cast.length > 0
  const genreNames = work.genres.slice(0, 3).map((genre) => localized(genre, locale))

  return (
    <Link href={tasteHref(work.slug)} className="ni-poster">
      <span className="ni-poster-frame">
        <img src={work.cover} alt={localized(work.coverAlt, locale)} loading="lazy" decoding="async" />
        <span className="ni-poster-chip ni-mono">{formatLabel}</span>
        <span className="ni-poster-index ni-mono" aria-hidden="true">
          {label}
        </span>
        <span className="ni-poster-veil" aria-hidden="true">
          <span className="ni-poster-cast ni-mono">{(hasCast ? castNames : genreNames).join(' / ')}</span>
          <span className="ni-poster-cta ni-mono">{hasCast ? t('castCue') : t('detailCue')} →</span>
        </span>
      </span>
      <span className="ni-poster-title">{title}</span>
      <span className="ni-poster-meta">
        {work.originalTitle !== title ? work.originalTitle + ' · ' : ''}
        {work.year} · {country}
      </span>
      <span className="ni-poster-foot ni-mono">
        <span>{formatLabel}</span>
        <span>{t(commentCount === 1 ? 'commentsCountOne' : 'commentsCount', { count: commentCount })}</span>
      </span>
    </Link>
  )
}
