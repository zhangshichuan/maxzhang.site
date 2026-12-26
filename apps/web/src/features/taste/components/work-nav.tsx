import type { Translator } from '@/src/i18n/client'
import { Link, useTranslations } from '@/src/i18n/client'
import { tasteHref, type TasteNeighbor } from '../model'

interface WorkNavProps {
  prev: TasteNeighbor | null
  next: TasteNeighbor | null
}

function kindLabel(neighbor: TasteNeighbor, t: Translator): string {
  if (neighbor.kind === 'music') return t('kind.music')
  if (neighbor.kind === 'book') return t('kind.book')
  return t(neighbor.format === 'film' ? 'kind.film' : 'kind.series')
}

/** Prev/next rows at the foot of a work page; cycles through the whole archive. */
export function WorkNav({ prev, next }: WorkNavProps) {
  const t = useTranslations('TasteDetail')
  if (!prev && !next) return null

  return (
    <nav className="ni-taste-nav" aria-label={t('navLabel')}>
      {prev && (
        <Link href={tasteHref(prev.slug)} className="ni-taste-nav-item ni-taste-nav-item--prev">
          <span className="ni-mono">
            ← {t('prev')} · {prev.label} · {kindLabel(prev, t)}
          </span>
          <strong>{prev.title}</strong>
        </Link>
      )}
      {next && (
        <Link href={tasteHref(next.slug)} className="ni-taste-nav-item ni-taste-nav-item--next">
          <span className="ni-mono">
            {t('next')} · {next.label} · {kindLabel(next, t)} →
          </span>
          <strong>{next.title}</strong>
        </Link>
      )}
    </nav>
  )
}
