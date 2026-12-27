import { useEffect, useRef, useState } from 'react'
import { GuestMark } from '@/src/shared/components/night/guest-mark'
import { getGuest, guestName, localizedText } from '@/src/shared/guests'
import { useLocale, useTranslations } from '@/src/i18n/client'
import type { NewsItem, NewsTake as NewsTakeData, NewsTakesFailure } from '../model'
import { generateNewsTakesFn } from '../server-functions'

export interface NewsTakeProps {
  item: Pick<NewsItem, 'id' | 'takes'>
}

type TakeStatus = 'idle' | 'loading' | 'error'

/**
 * 一条资讯的一键点评：默认只露按钮，点击后才请服务端读原文并让两位嘉宾各写一句。
 * 已缓存的条目点击立即展示；结果展示后原位替换按钮，块内不可点击。
 */
export function NewsTake({ item }: NewsTakeProps) {
  const t = useTranslations('NewsFeed')
  const locale = useLocale()
  const hasCached = item.takes.length === 2
  const [takes, setTakes] = useState<NewsTakeData[]>(() => (hasCached ? item.takes : []))
  const [visible, setVisible] = useState(false)
  const [status, setStatus] = useState<TakeStatus>('idle')
  const [failure, setFailure] = useState<NewsTakesFailure | null>(null)
  const requestRef = useRef(0)
  const resultId = `news-take-result-${item.id}`
  const labelId = `news-take-label-${item.id}`

  useEffect(
    () => () => {
      requestRef.current += 1
    },
    [],
  )

  const handleClick = async () => {
    if (status === 'loading') return
    if (takes.length === 2) {
      setVisible(true)
      return
    }
    setStatus('loading')
    const requestId = requestRef.current + 1
    requestRef.current = requestId
    try {
      const result = await generateNewsTakesFn({ data: { id: item.id, locale } })
      if (requestRef.current !== requestId) return
      if (result.takes.length === 2) {
        setTakes(result.takes)
        setVisible(true)
        setStatus('idle')
        setFailure(null)
        return
      }
      setFailure(result.failure ?? 'failed')
      setStatus('error')
    } catch {
      if (requestRef.current !== requestId) return
      setFailure('failed')
      setStatus('error')
    }
  }

  const showBlock = visible && takes.length === 2
  const loading = status === 'loading'
  const error = status === 'error'

  return (
    <>
      {showBlock ? null : (
        <div className="ni-news-take-cta">
          <button
            type="button"
            className="ni-news-take-trigger"
            aria-busy={loading || undefined}
            aria-controls={resultId}
            disabled={loading}
            onClick={handleClick}
          >
            {error ? t('takesRetry') : hasCached ? t('takesView') : t('takesAction')}
          </button>
          {loading || error ? (
            <p
              className={error ? 'ni-news-take-status ni-news-take-status--error' : 'ni-news-take-status'}
              role="status"
              aria-live="polite"
            >
              {error ? (failure === 'article' ? t('takesArticleError') : t('takesError')) : t('takesLoading')}
            </p>
          ) : null}
        </div>
      )}
      <div id={resultId} className="ni-news-takes" role="region" aria-labelledby={labelId} hidden={!showBlock}>
        {showBlock ? (
          <>
            <span className="ni-news-take-label ni-mono" id={labelId}>
              {t('takesLabel')}
            </span>
            <div className="ni-news-take-grid">
              {takes.map((take) => {
                const guest = getGuest(take.guestId)
                return (
                  <div className="ni-news-take-cell" key={take.guestId}>
                    <div className="ni-news-take-who">
                      <GuestMark guest={guest} />
                      <span className="ni-news-take-name">{guestName(guest, locale, true)}</span>
                      <span className="ni-news-take-field">{localizedText(guest.field, locale)}</span>
                    </div>
                    <p className="ni-news-take-line">{take.thesis}</p>
                  </div>
                )
              })}
            </div>
          </>
        ) : null}
      </div>
    </>
  )
}
