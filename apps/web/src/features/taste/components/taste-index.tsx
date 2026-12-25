import { useTranslations } from '@/src/i18n/client'
import { archiveSpan, countCastPhotos, padTwo, splitTasteWorks, tasteWingLabel, type TasteWork } from '../model'
import { PosterCard } from './poster-card'
import { SleeveCard } from './sleeve-card'

interface TasteIndexProps {
  works: TasteWork[]
  commentCounts: Record<string, number>
}

/**
 * Taste archive index: Side A holds records (sleeves on a shelf), Side B holds
 * screen works (posters). The artwork is the only saturated color on the page.
 */
export function TasteIndex({ works, commentCounts }: TasteIndexProps) {
  const t = useTranslations('TastePage')
  const { records, screens } = splitTasteWorks(works)
  const metrics = [
    { key: 'records', index: '01', value: padTwo(records.length), text: false },
    { key: 'screens', index: '02', value: padTwo(screens.length), text: false },
    { key: 'plates', index: '03', value: padTwo(countCastPhotos(works)), text: false },
    { key: 'span', index: '04', value: archiveSpan(works), text: true },
  ] as const

  return (
    <div className="ni-page ni-taste">
      <header className="ni-page-head">
        <p className="ni-kicker ni-mono ni-page-kicker">{t('kicker')}</p>
        <div className="ni-page-head-grid ni-page-head-grid--solo">
          <h1 className="ni-page-title">{t('title')}</h1>
          <p className="ni-taste-lede">{t('lede')}</p>
        </div>
      </header>

      <section className="ni-metrics" aria-label={t('title')}>
        {metrics.map((metric) => (
          <div className="ni-metric" key={metric.key}>
            <div className="ni-metric-label ni-mono">
              <span>{t('metrics.' + metric.key)}</span>
              <i aria-hidden="true">{metric.index}</i>
            </div>
            <span className={metric.text ? 'ni-metric-value ni-metric-value--date' : 'ni-metric-value'}>
              {metric.value}
            </span>
            <span className="ni-metric-note">{t('metrics.' + metric.key + 'Note')}</span>
          </div>
        ))}
      </section>

      {works.length === 0 ? (
        <section className="ni-section" aria-label={t('title')}>
          <div className="ni-empty">
            <span className="ni-empty-code ni-mono">{t('emptyCode')}</span>
            <p className="ni-empty-title">{t('empty')}</p>
            <p className="ni-empty-text">{t('emptyText')}</p>
          </div>
        </section>
      ) : (
        <>
          {records.length > 0 && (
            <section className="ni-section ni-taste-wing" aria-labelledby="taste-records">
              <header className="ni-section-head">
                <span className="ni-index ni-mono" aria-hidden="true">
                  A
                </span>
                <h2 id="taste-records">{t('recordsTitle')}</h2>
                <span className="ni-taste-wing-label ni-mono">{t('recordsLabel', { count: records.length })}</span>
              </header>
              <div className="ni-shelf">
                {records.map((work) => (
                  <SleeveCard
                    key={work.slug}
                    work={work}
                    label={tasteWingLabel(work, works)}
                    commentCount={commentCounts[work.slug] ?? 0}
                  />
                ))}
              </div>
            </section>
          )}

          {screens.length > 0 && (
            <section className="ni-section ni-taste-wing" aria-labelledby="taste-screen">
              <header className="ni-section-head">
                <span className="ni-index ni-mono" aria-hidden="true">
                  B
                </span>
                <h2 id="taste-screen">{t('screenTitle')}</h2>
                <span className="ni-taste-wing-label ni-mono">{t('screenLabel', { count: screens.length })}</span>
              </header>
              <div className="ni-poster-grid">
                {screens.map((work) => (
                  <PosterCard
                    key={work.slug}
                    work={work}
                    label={tasteWingLabel(work, works)}
                    commentCount={commentCounts[work.slug] ?? 0}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <footer className="ni-taste-foot ni-mono">
        <span>{t('curator')}</span>
        <span>{t('artworkCredit')}</span>
      </footer>
    </div>
  )
}
