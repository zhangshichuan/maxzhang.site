import { GuestMark } from '@/src/shared/components/night/guest-mark'
import { getGuest, guestName, localizedText } from '@/src/shared/guests'
import { useLocale, useTranslations } from '@/src/i18n/client'
import type { NewsItem } from '../model'

export interface NewsTakeProps {
  item: Pick<NewsItem, 'id' | 'url' | 'takes'>
  expanded: boolean
  onToggle: () => void
}

/** 一条资讯的两位嘉宾视角：收起只露判断句，原位展开看理由与改口条件。 */
export function NewsTake({ item, expanded, onToggle }: NewsTakeProps) {
  const t = useTranslations('NewsFeed')
  const locale = useLocale()
  const toggleId = `news-take-toggle-${item.id}`
  const panelId = `news-take-panel-${item.id}`
  const count = String(item.takes.length).padStart(2, '0')

  return (
    <div className="ni-news-takes">
      <button
        type="button"
        id={toggleId}
        className="ni-news-take-toggle"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="ni-news-take-head ni-mono">
          <span className="ni-news-take-eyebrow">
            {t('takesLabel')} <b>{count}</b>
          </span>
          <span className="ni-news-take-action">
            <span>{expanded ? t('takesCollapse') : t('takesExpand')}</span>
            <svg className="ni-news-take-chevron" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </span>
        </span>
        <span className="ni-news-take-grid ni-news-take-preview">
          {item.takes.map((take) => {
            const guest = getGuest(take.guestId)
            return (
              <span className="ni-news-take-cell" key={take.guestId}>
                <span className="ni-news-take-who">
                  <GuestMark guest={guest} />
                  <span className="ni-news-take-name">{guestName(guest, locale, true)}</span>
                  <span className="ni-news-take-field">{localizedText(guest.field, locale)}</span>
                </span>
                <span className="ni-news-take-thesis">{take.thesis}</span>
              </span>
            )
          })}
        </span>
      </button>
      <div id={panelId} className="ni-news-take-panel" role="region" aria-labelledby={toggleId} hidden={!expanded}>
        <div className="ni-news-take-grid">
          {item.takes.map((take) => (
            <div className="ni-news-take-cell" key={take.guestId}>
              <p className="ni-news-take-body">{take.body}</p>
              <p className="ni-news-take-change">
                <span className="ni-news-take-change-label">{t('takeChangeLabel')}</span>
                {take.change}
              </p>
            </div>
          ))}
        </div>
        <div className="ni-news-take-foot">
          <span>{t('takeDisclaimer')}</span>
          <a className="ni-news-take-origin" href={item.url} target="_blank" rel="nofollow noopener noreferrer">
            {t('takeOriginal')}
          </a>
        </div>
      </div>
    </div>
  )
}
