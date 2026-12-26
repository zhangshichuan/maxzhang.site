import type { NewsCategory, NewsItem } from '@/src/features/news/model'
import { formatNewsTimestamp } from '@/src/features/news/model'
import { Link, useLocale, useTranslations } from '@/src/i18n/client'

const TAG_CLASS: Record<NewsCategory, string> = {
  models: 'ni-news-tag ni-news-tag--models',
  tools: 'ni-news-tag ni-news-tag--tools',
  embodied: 'ni-news-tag ni-news-tag--embodied',
  industry: 'ni-news-tag ni-news-tag--industry',
}

/** 首页最新资讯：取最新 5 条，资讯服务无条目时整块隐藏。 */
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
        <Link className="ni-section-link" href="/news">
          {t('sections.newsAll')} ↗
        </Link>
      </header>
      <ol className="ni-news-list">
        {latest.map((item) => (
          <li className="ni-news-item" key={item.id}>
            <div className="ni-news-body">
              <div className="ni-news-meta ni-mono">
                <span className={TAG_CLASS[item.category]}>{tFeed('categories.' + item.category)}</span>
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
          </li>
        ))}
      </ol>
    </section>
  )
}
