import type { NewsFeed as NewsFeedData } from '../model'
import { useTranslations } from '@/src/i18n/client'
import { NewsFeed } from './news-feed'

/** /news 独立资讯页：页面头部给出主题，信息流由 NewsFeed 按分类筛选展示。 */
export function NewsPage({ feed }: { feed: NewsFeedData }) {
  const t = useTranslations('NewsPage')

  return (
    <div className="ni-page">
      <header className="ni-page-head">
        <p className="ni-kicker ni-mono ni-page-kicker">{t('kicker')}</p>
        <div className="ni-page-head-grid">
          <h1 className="ni-page-title">{t('title')}</h1>
          <div className="ni-page-aside">
            <p className="ni-page-desc">{t('description')}</p>
            <p className="ni-page-note">{t('note')}</p>
          </div>
        </div>
      </header>
      <NewsFeed feed={feed} index="03" heading={t('latest')} />
    </div>
  )
}
