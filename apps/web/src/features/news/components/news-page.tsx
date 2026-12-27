import type { NewsFeed as NewsFeedData } from '../model'
import { formatNewsTimestamp } from '../model'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { NewsBrief } from './news-brief'

/** /news 独立日报页：紧凑页头右侧给更新状态，正文直接展示当天日报，可切换最近 7 天。 */
export function NewsPage({ feed }: { feed: NewsFeedData }) {
  const t = useTranslations('NewsPage')
  const tFeed = useTranslations('NewsFeed')
  const locale = useLocale()
  const updatedLabel = feed.lastUpdated ? formatNewsTimestamp(feed.lastUpdated, locale) : ''
  const statusLabel = updatedLabel ? tFeed('updated', { date: updatedLabel }) : tFeed('cadence')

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
      {feed.digests.length > 0 ? (
        <NewsBrief digests={feed.digests} />
      ) : (
        <p className="ni-news-empty">{feed.available ? tFeed('empty') : tFeed('unavailable')}</p>
      )}
    </div>
  )
}
