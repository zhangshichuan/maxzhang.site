import { useEffect, useMemo, useState } from 'react'
import type { NewsCategory, NewsFeed as NewsFeedData } from '../model'
import { formatNewsTimestamp, NEWS_CATEGORIES } from '../model'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { NewsTake } from './news-take'

type FilterCategory = NewsCategory | 'all'

const FILTERS: FilterCategory[] = ['all', ...NEWS_CATEGORIES]

const TAG_CLASS: Record<NewsCategory, string> = {
  models: 'ni-news-tag ni-news-tag--models',
  tools: 'ni-news-tag ni-news-tag--tools',
  embodied: 'ni-news-tag ni-news-tag--embodied',
  industry: 'ni-news-tag ni-news-tag--industry',
}

export interface NewsFeedProps {
  feed: NewsFeedData
  /** Accessible name for the feed region (the page head carries the visible title). */
  label: string
}

export function NewsFeed({ feed, label }: NewsFeedProps) {
  const t = useTranslations('NewsFeed')
  const locale = useLocale()
  const [active, setActive] = useState<FilterCategory>('all')
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash
      if (!hash.startsWith('#news-')) return
      const rawId = hash.slice('#news-'.length)
      let id = rawId
      try {
        id = decodeURIComponent(rawId)
      } catch {
        id = rawId
      }
      if (!feed.items.some((item) => item.id === id)) return
      setExpanded((current) => {
        if (current.has(id)) return current
        const next = new Set(current)
        next.add(id)
        return next
      })
      document.getElementById('news-' + id)?.scrollIntoView({ block: 'start' })
    }
    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [feed.items])

  const toggleExpanded = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const counts = useMemo(() => {
    const result: Record<FilterCategory, number> = {
      all: feed.items.length,
      models: 0,
      tools: 0,
      embodied: 0,
      industry: 0,
    }
    for (const item of feed.items) result[item.category] += 1
    return result
  }, [feed.items])

  const items = useMemo(
    () => (active === 'all' ? feed.items : feed.items.filter((item) => item.category === active)),
    [active, feed.items],
  )

  return (
    <section className="ni-news" id="news" aria-label={label}>
      {feed.items.length > 0 ? (
        <div className="ni-news-filters" role="group" aria-label={t('filtersLabel')}>
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className="ni-news-filter ni-mono"
              aria-pressed={active === filter}
              onClick={() => setActive(filter)}
            >
              <span>{t('filters.' + filter)}</span>
              <b>{counts[filter]}</b>
            </button>
          ))}
        </div>
      ) : null}

      {items.length > 0 ? (
        <ol className="ni-news-list">
          {items.map((item) => (
            <li className="ni-news-item" id={'news-' + item.id} key={item.id}>
              <div className="ni-news-body">
                <div className="ni-news-meta ni-mono">
                  <span className={TAG_CLASS[item.category]}>{t('categories.' + item.category)}</span>
                  <span className="ni-news-source">{item.source}</span>
                  <time dateTime={item.publishedAt}>{formatNewsTimestamp(item.publishedAt, locale)}</time>
                </div>
                <a className="ni-news-title" href={item.url} target="_blank" rel="nofollow noopener noreferrer">
                  <span>{item.title}</span>
                  <span className="ni-news-go" aria-hidden="true">
                    ↗
                  </span>
                </a>
                {item.summary ? <p className="ni-news-summary">{item.summary}</p> : null}
              </div>
              {item.takes.length === 2 ? (
                <NewsTake item={item} expanded={expanded.has(item.id)} onToggle={() => toggleExpanded(item.id)} />
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="ni-news-empty">
          {feed.items.length === 0 ? (feed.available ? t('empty') : t('unavailable')) : t('emptyFilter')}
        </p>
      )}
    </section>
  )
}
