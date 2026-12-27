import type { NewsCategory, NewsItem } from '@/src/features/news/model'
import { formatNewsTimestamp } from '@/src/features/news/model'
import { Link, useLocale, useTranslations } from '@/src/i18n/client'

const TAG_CLASS: Record<NewsCategory, string> = {
  models: 'ni-news-tag ni-news-tag--models',
  tools: 'ni-news-tag ni-news-tag--tools',
  embodied: 'ni-news-tag ni-news-tag--embodied',
  industry: 'ni-news-tag ni-news-tag--industry',
}

const padIndex = (index: number) => String(index).padStart(2, '0')

/** 首页最新资讯：取最新 5 条，按编号台账排列；资讯服务无条目时整块隐藏。 */
export function HomeNews({ items }: { items: NewsItem[] }) {
  const t = useTranslations('HomePage')
  const tFeed = useTranslations('NewsFeed')
  const locale = useLocale()
  if (items.length === 0) return null
  const latest = items.slice(0, 5)

  return (
    <section className="ni-section ni-home-news" id="dispatches" aria-labelledby="ni-home-news-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{t('sections.newsIndex')}</span>
        <h2 id="ni-home-news-title">{t('sections.newsTitle')}</h2>
        <span className="ni-section-count ni-mono">{t('sections.newsCount', { count: latest.length })}</span>
        <Link className="ni-section-link" href="/news">
          {t('sections.newsAll')} ↗
        </Link>
      </header>
      <ol className="ni-home-ledger">
        {latest.map((item, idx) => (
          <li className="ni-home-dispatch" key={item.id}>
            <span className="ni-home-dispatch-index ni-mono">{padIndex(idx + 1)}</span>
            <div className="ni-home-dispatch-main">
              <div className="ni-home-dispatch-meta ni-mono">
                <span className={TAG_CLASS[item.category]}>{tFeed('categories.' + item.category)}</span>
                <span className="ni-home-dispatch-source">{item.source}</span>
                <time dateTime={item.publishedAt}>{formatNewsTimestamp(item.publishedAt, locale)}</time>
              </div>
              <a className="ni-home-dispatch-title" href={item.url} target="_blank" rel="nofollow noopener noreferrer">
                <span className="ni-home-dispatch-title-text">{item.title}</span>
                <span className="ni-home-dispatch-go" aria-hidden="true">
                  ↗
                </span>
              </a>
              {item.summary ? <p className="ni-home-dispatch-summary">{item.summary}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
