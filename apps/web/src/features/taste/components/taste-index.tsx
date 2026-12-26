import { useTranslations } from '@/src/i18n/client'
import { archiveSpan, countCastPhotos, padTwo, splitTasteWorks, tasteWingLabel, type TasteWork } from '../model'
import { BookCard } from './book-card'
import { PosterCard } from './poster-card'
import { SleeveCard } from './sleeve-card'

interface TasteIndexProps {
  works: TasteWork[]
  commentCounts: Record<string, number>
}

/**
 * Taste archive index: records hold albums (sleeves on a shelf), screen holds
 * films and series (posters), and books hold covers. The artwork is the only
 * saturated color on the page.
 */
export function TasteIndex({ works, commentCounts }: TasteIndexProps) {
  const t = useTranslations('TastePage')
  const { records, screens, books } = splitTasteWorks(works)
  const metrics = [
    { key: 'records', value: padTwo(records.length), text: false },
    { key: 'screens', value: padTwo(screens.length), text: false },
    { key: 'books', value: padTwo(books.length), text: false },
    { key: 'plates', value: padTwo(countCastPhotos(works)), text: false },
    { key: 'span', value: archiveSpan(works), text: true },
  ] as const

  return (
    <div className="ni-page ni-page--compact ni-taste">
      <header className="ni-page-head ni-page-head--compact">
        <div className="ni-page-head-lead">
          <span className="ni-kicker">{t('kicker')}</span>
          <h1 className="ni-compact-title">{t('title')}</h1>
        </div>
      </header>

      <section className="ni-metrics ni-metrics--compact" aria-label={t('title')}>
        {metrics.map((metric) => (
          <div className="ni-metric" key={metric.key}>
            <div className="ni-metric-label ni-mono">
              <span>{t('metrics.' + metric.key)}</span>
            </div>
            <span className={metric.text ? 'ni-metric-value ni-metric-value--date' : 'ni-metric-value'}>
              {metric.value}
            </span>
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

          {books.length > 0 && (
            <section className="ni-section ni-taste-wing" aria-labelledby="taste-books">
              <header className="ni-section-head">
                <span className="ni-index ni-mono" aria-hidden="true">
                  C
                </span>
                <h2 id="taste-books">{t('booksTitle')}</h2>
                <span className="ni-taste-wing-label ni-mono">{t('booksLabel', { count: books.length })}</span>
              </header>
              <div className="ni-book-grid">
                {books.map((work) => (
                  <BookCard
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
