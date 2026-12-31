import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { localized, primaryStill, tasteHref, type TasteScreenWork } from '../model'

interface LeadCardProps {
  work: TasteScreenWork
  label: string
  commentCount: number
}

/**
 * A screen work tile: the primary lead's in-scene still carries the card.
 * Works without a still yet show a quiet monogram placeholder instead of
 * falling back to the old poster.
 */
export function LeadCard({ work, label, commentCount }: LeadCardProps) {
  const locale = useLocale()
  const t = useTranslations('TastePage')
  const title = localized(work.title, locale)
  const country = localized(work.country, locale)
  const formatLabel = t(work.format === 'series' ? 'format.series' : 'format.film')
  const still = primaryStill(work)
  const leadNames = work.leads.map((lead) => localized(lead.character, locale))
  const monogram = Array.from(title)[0] ?? '·'

  return (
    <Link href={tasteHref(work.slug)} className="ni-lead-card">
      <span className={still ? 'ni-lead-frame' : 'ni-lead-frame is-empty'}>
        {still ? (
          <img src={still.src} alt={localized(still.alt, locale)} loading="lazy" decoding="async" />
        ) : (
          <span className="ni-lead-monogram" aria-hidden="true">
            {monogram}
          </span>
        )}
        <span className="ni-lead-chip ni-mono">{formatLabel}</span>
        <span className="ni-lead-index ni-mono" aria-hidden="true">
          {label}
        </span>
        {leadNames.length > 0 && (
          <span className="ni-lead-veil" aria-hidden="true">
            <span className="ni-lead-cast ni-mono">{leadNames.join(' / ')}</span>
            <span className="ni-lead-cta ni-mono">{t('stillsCue')} →</span>
          </span>
        )}
      </span>
      <span className="ni-lead-title">{title}</span>
      <span className="ni-lead-meta">
        {work.originalTitle !== title ? work.originalTitle + ' · ' : ''}
        {work.year} · {country}
      </span>
      <span className="ni-lead-foot ni-mono">
        <span>{formatLabel}</span>
        <span>{t(commentCount === 1 ? 'commentsCountOne' : 'commentsCount', { count: commentCount })}</span>
      </span>
    </Link>
  )
}
