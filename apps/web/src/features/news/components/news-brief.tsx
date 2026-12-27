import { useState } from 'react'
import type { NewsDigest } from '../model'
import { useTranslations } from '@/src/i18n/client'

export interface NewsBriefProps {
  digests: NewsDigest[]
}

function formatBriefDate(date: string): string {
  return date.replace(/-/g, '.')
}

function formatDateButton(date: string): string {
  return date.slice(5).replace('-', '.')
}

/**
 * 当天日报：顶部切换最近 7 天日期，正文由导语与主题小节组成，底部标注当天引用的数据源。
 * 切换只改本地选中日期，不再请求服务端；最新一篇默认选中。
 */
export function NewsBrief({ digests }: NewsBriefProps) {
  const t = useTranslations('NewsFeed')
  const [selected, setSelected] = useState<string | null>(null)
  const active = digests.find((digest) => digest.date === selected) ?? digests[0]

  return (
    <article className="ni-brief" aria-labelledby="ni-brief-title">
      <header className="ni-brief-head">
        <span className="ni-brief-label ni-mono">{t('digestLabel')}</span>
        <div className="ni-brief-dates" role="group" aria-label={t('digestDatesLabel')}>
          {digests.map((digest) => (
            <button
              key={digest.date}
              type="button"
              className="ni-brief-date ni-mono"
              aria-label={digest.date}
              aria-pressed={digest.date === active.date}
              onClick={() => setSelected(digest.date)}
            >
              {formatDateButton(digest.date)}
            </button>
          ))}
        </div>
      </header>
      <div className="ni-brief-meta ni-mono">
        <time dateTime={active.date}>{formatBriefDate(active.date)}</time>
        <span>{t('digestItems', { count: active.itemCount })}</span>
      </div>
      <h2 className="ni-brief-title" id="ni-brief-title">
        {active.title}
      </h2>
      {active.lead.map((paragraph, index) => (
        <p className="ni-brief-lead" key={index}>
          {paragraph}
        </p>
      ))}
      {active.sections.map((section, sectionIndex) => {
        const headingId = `ni-brief-section-${sectionIndex + 1}`
        return (
          <section className="ni-brief-section" key={sectionIndex} aria-labelledby={headingId}>
            <h3 className="ni-brief-section-title" id={headingId}>
              {section.heading}
            </h3>
            {section.paragraphs.map((paragraph, index) => (
              <p className="ni-brief-p" key={index}>
                {paragraph}
              </p>
            ))}
          </section>
        )
      })}
      <footer className="ni-brief-foot">
        {active.sources.length > 0 ? (
          <p className="ni-brief-sources ni-mono">
            <span>{t('digestSourcesLabel')}</span>{' '}
            {active.sources.map((source, index) => (
              <span key={source.name} className="ni-brief-source">
                {index > 0 ? (
                  <span className="ni-brief-source-sep" aria-hidden="true">
                    {' · '}
                  </span>
                ) : null}
                {source.url ? (
                  <a href={source.url} target="_blank" rel="nofollow noopener noreferrer">
                    {source.name} ↗
                  </a>
                ) : (
                  <span>{source.name}</span>
                )}
              </span>
            ))}
          </p>
        ) : null}
        <p className="ni-brief-note ni-mono">{t('digestNote')}</p>
      </footer>
    </article>
  )
}
