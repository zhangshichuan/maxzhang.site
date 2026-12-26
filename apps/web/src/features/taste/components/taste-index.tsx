import { useRef, useState, type KeyboardEvent } from 'react'
import { useTranslations } from '@/src/i18n/client'
import {
  archiveSpan,
  countCastPhotos,
  padTwo,
  splitTasteWorks,
  tasteTabTarget,
  tasteWingLabel,
  type TasteWork,
} from '../model'
import { BookCard } from './book-card'
import { PosterCard } from './poster-card'
import { SleeveCard } from './sleeve-card'

interface TasteIndexProps {
  works: TasteWork[]
  commentCounts: Record<string, number>
}

type TasteTabKey = 'records' | 'screen' | 'books'

/**
 * Taste archive index: records, screen and books are three tab panels behind a
 * hairline selector. Only the active category is visible; the artwork is the
 * only saturated colour on the page.
 */
export function TasteIndex({ works, commentCounts }: TasteIndexProps) {
  const t = useTranslations('TastePage')
  const { records, screens, books } = splitTasteWorks(works)
  const [activeKey, setActiveKey] = useState<TasteTabKey>('records')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const metrics = [
    { key: 'records', value: padTwo(records.length), text: false },
    { key: 'screens', value: padTwo(screens.length), text: false },
    { key: 'books', value: padTwo(books.length), text: false },
    { key: 'plates', value: padTwo(countCastPhotos(works)), text: false },
    { key: 'span', value: archiveSpan(works), text: true },
  ] as const

  const tabs = [
    {
      key: 'records' as const,
      letter: 'A',
      title: t('recordsTitle'),
      countLabel: t('recordsLabel', { count: records.length }),
    },
    {
      key: 'screen' as const,
      letter: 'B',
      title: t('screenTitle'),
      countLabel: t('screenLabel', { count: screens.length }),
    },
    {
      key: 'books' as const,
      letter: 'C',
      title: t('booksTitle'),
      countLabel: t('booksLabel', { count: books.length }),
    },
  ]

  function selectTab(index: number, focus = false) {
    const next = tabs[index]
    if (!next) return
    setActiveKey(next.key)
    if (focus) tabRefs.current[index]?.focus()
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const target = tasteTabTarget(index, event.key, tabs.length)
    if (target === null) return
    event.preventDefault()
    selectTab(target, true)
  }

  function renderPanel(key: TasteTabKey) {
    if (key === 'records') {
      if (records.length === 0) return <p className="ni-taste-tab-empty">{t('tabEmpty')}</p>
      return (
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
      )
    }
    if (key === 'screen') {
      if (screens.length === 0) return <p className="ni-taste-tab-empty">{t('tabEmpty')}</p>
      return (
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
      )
    }
    if (books.length === 0) return <p className="ni-taste-tab-empty">{t('tabEmpty')}</p>
    return (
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
    )
  }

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
          <div className="ni-taste-tabs" role="tablist" aria-label={t('tablistLabel')}>
            {tabs.map((tab, index) => {
              const selected = tab.key === activeKey
              return (
                <button
                  key={tab.key}
                  ref={(node) => {
                    tabRefs.current[index] = node
                  }}
                  type="button"
                  role="tab"
                  id={'taste-tab-' + tab.key}
                  aria-selected={selected}
                  aria-controls={'taste-panel-' + tab.key}
                  tabIndex={selected ? 0 : -1}
                  className={selected ? 'ni-taste-tab is-active' : 'ni-taste-tab'}
                  onClick={() => setActiveKey(tab.key)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <span className="ni-taste-tab-index ni-mono" aria-hidden="true">
                    {tab.letter}
                  </span>
                  <span className="ni-taste-tab-copy">
                    <span className="ni-taste-tab-title">{tab.title}</span>
                    <span className="ni-taste-tab-count ni-mono">{tab.countLabel}</span>
                  </span>
                </button>
              )
            })}
          </div>

          {tabs.map((tab) => (
            <section
              key={tab.key}
              className="ni-taste-panel"
              role="tabpanel"
              id={'taste-panel-' + tab.key}
              aria-labelledby={'taste-tab-' + tab.key}
              tabIndex={0}
              hidden={tab.key !== activeKey}
            >
              {renderPanel(tab.key)}
            </section>
          ))}
        </>
      )}

      <footer className="ni-taste-foot ni-mono">
        <span>{t('curator')}</span>
        <span>{t('artworkCredit')}</span>
      </footer>
    </div>
  )
}
