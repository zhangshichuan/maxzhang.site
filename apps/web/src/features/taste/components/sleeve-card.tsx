import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { localized, tasteHref, type TasteAlbum } from '../model'

interface SleeveCardProps {
  work: TasteAlbum
  label: string
  commentCount: number
}

/** An album on the shelf: sleeve with a vinyl disc that slides out on hover/focus. */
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
        {localized(work.artist, locale)} · {work.year}
      </span>
      <span className="ni-sleeve-foot ni-mono">
        <span>{t(work.tracks.length === 1 ? 'albumTracksOne' : 'albumTracks', { count: work.tracks.length })}</span>
        <span>{t(commentCount === 1 ? 'commentsCountOne' : 'commentsCount', { count: commentCount })}</span>
      </span>
    </Link>
  )
}
