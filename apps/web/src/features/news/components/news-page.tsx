import type { NewsFeed as NewsFeedData } from '../model'
import { formatNewsTimestamp } from '../model'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { NewsFeed } from './news-feed'

/** /news 独立资讯页：紧凑页头右侧给更新状态，信息流直接按分类筛选展示。 */
export function NewsPage({ feed }: { feed: NewsFeedData }) {
  const t = useTranslations('NewsPage')
  const tFeed = useTranslations('NewsFeed')
  const locale = useLocale()
  const updatedLabel = feed.lastUpdated ? formatNewsTimestamp(feed.lastUpdated, locale) : ''
  const baseStatus = updatedLabel ? tFeed('updated', { date: updatedLabel }) : tFeed('cadence')
  const withPerspectives = feed.items.filter((item) => item.takes.length === 2).length
  const statusLabel =
    withPerspectives > 0 ? `${baseStatus} · ${t('withPerspectives', { count: withPerspectives })}` : baseStatus

  return (
    <div className="ni-page ni-page--compact">
      <header className="ni-page-head ni-page-head--compact">
        <div className="ni-page-head-lead">
          <span className="ni-kicker">{t('kicker')}</span>
          <h1 className="ni-compact-title">{t('title')}</h1>
        </div>
        <div className="ni-page-head-meta">
          <span className="ni-news-status ni-mono">{statusLabel}</span>
        </div>
      </header>
      <NewsFeed feed={feed} label={t('title')} />
    </div>
  )
}
