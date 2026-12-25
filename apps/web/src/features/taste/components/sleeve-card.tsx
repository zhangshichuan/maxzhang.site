import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { formatClock, localized, padTwo, tasteHref, type TasteMusicWork } from '../model'

interface SleeveCardProps {
  work: TasteMusicWork
  label: string
  commentCount: number
}

/** A record on the shelf: album sleeve with a vinyl disc that slides out on hover/focus. */
export function SleeveCard({ work, label, commentCount }: SleeveCardProps) {
  const locale = useLocale()
  const t = useTranslations('TastePage')
  const title = localized(work.title, locale)

  return (
    <Link href={tasteHref(work.slug)} className="ni-sleeve">
      <span className="ni-sleeve-stage">
        <span className="ni-sleeve-disc" aria-hidden="true" />
        <span className="ni-sleeve-frame">
          <img src={work.cover} alt={localized(work.coverAlt, locale)} loading="lazy" decoding="async" />
        </span>
        <span className="ni-sleeve-index ni-mono" aria-hidden="true">
          {label}
        </span>
      </span>
      <span className="ni-sleeve-title">{title}</span>
      <span className="ni-sleeve-meta">
        {localized(work.artist, locale)} · {localized(work.album, locale)} · {work.albumYear}
      </span>
      <span className="ni-sleeve-foot ni-mono">
        <span>{t('trackMeta', { track: padTwo(work.trackNo), duration: formatClock(work.durationSeconds) })}</span>
        <span>{t('commentsCount', { count: commentCount })}</span>
      </span>
    </Link>
  )
}
