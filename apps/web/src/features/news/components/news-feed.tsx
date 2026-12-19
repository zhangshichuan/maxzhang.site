import { useMemo, useState } from 'react'
import type { NewsCategory, NewsFeed as NewsFeedData } from '../model'
import { NEWS_CATEGORIES } from '../model'
import { useLocale, useTranslations } from '@/src/i18n/client'

type FilterCategory = NewsCategory | 'all'

const FILTERS: FilterCategory[] = ['all', ...NEWS_CATEGORIES]

const TAG_CLASS: Record<NewsCategory, string> = {
  models: 'ni-news-tag ni-news-tag--models',
  tools: 'ni-news-tag ni-news-tag--tools',
  embodied: 'ni-news-tag ni-news-tag--embodied',
  industry: 'ni-news-tag ni-news-tag--industry',
}

function formatTimestamp(value: string, locale: 'en' | 'zh'): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  // 服务端与浏览器统一按固定时区格式化，避免水合时产生时区差异。
  const offsetHours = locale === 'zh' ? 8 : 0
  const shifted = new Date(date.getTime() + offsetHours * 60 * 60 * 1000).toISOString()
  const stamp = `${shifted.slice(0, 10)} ${shifted.slice(11, 16)}`
  return locale === 'zh' ? `${stamp} 北京时间` : `${stamp} UTC`
}

export interface NewsFeedProps {
  feed: NewsFeedData
  /** 覆盖默认的区块编号（资讯独立页与导航编号一致，为 03）。 */
  index?: string
  /** 覆盖默认的区块标题，避免与独立页面的 h1 重复。 */
  heading?: string
}

export function NewsFeed({ feed, index, heading }: NewsFeedProps) {
  const t = useTranslations('NewsFeed')
  const locale = useLocale()
  const [active, setActive] = useState<FilterCategory>('all')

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
  const updatedLabel = feed.lastUpdated ? formatTimestamp(feed.lastUpdated, locale) : ''

  return (
    <section className="ni-section ni-news" id="news" aria-labelledby="ni-news-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{index ?? t('index')}</span>
        <h2 id="ni-news-title">{heading ?? t('title')}</h2>
        <span className="ni-news-status ni-mono">
          {updatedLabel ? t('updated', { date: updatedLabel }) : t('cadence')}
        </span>
      </header>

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
              <span>{t(`filters.${filter}`)}</span>
              <b>{counts[filter]}</b>
            </button>
          ))}
        </div>
      ) : null}

      {items.length > 0 ? (
        <ol className="ni-news-list">
          {items.map((item) => (
            <li className="ni-news-item" key={item.id}>
              <div className="ni-news-meta ni-mono">
                <span className={TAG_CLASS[item.category]}>{t(`categories.${item.category}`)}</span>
                <span className="ni-news-source">{item.source}</span>
                <time dateTime={item.publishedAt}>{formatTimestamp(item.publishedAt, locale)}</time>
              </div>
              <a className="ni-news-title" href={item.url} target="_blank" rel="nofollow noopener noreferrer">
                <span>{item.title}</span>
                <span className="ni-news-go" aria-hidden="true">
                  ↗
                </span>
              </a>
              {item.summary ? <p className="ni-news-summary">{item.summary}</p> : null}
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
