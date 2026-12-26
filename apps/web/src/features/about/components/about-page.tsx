import { Link, useTranslations } from '@/src/i18n/client'
import Avatar from '../avatar.jpg'

interface Fact {
  key: string
  label: string
  value: string
}

interface TimelineItem {
  period: string
  role: string
  company: string
  note: string
}

interface EvalCell {
  label: string
  title: string
  body: string
}

interface EvalStat {
  label: string
  value: string
  note: string
}

export function AboutPage() {
  const t = useTranslations('AboutPage')
  const intro = t.raw<string[]>('intro') ?? []
  const evalCells = t.raw<EvalCell[]>('evalCells') ?? []
  const evalStats = t.raw<EvalStat[]>('evalStats') ?? []
  const facts = t.raw<Fact[]>('facts') ?? []
  const timeline = t.raw<TimelineItem[]>('timeline') ?? []

  return (
    <div className="ni-page ni-page--compact">
      <header className="ni-page-head ni-page-head--compact">
        <div className="ni-page-head-lead">
          <span className="ni-kicker">{t('kicker')}</span>
          <h1 className="ni-compact-title">{t('heading')}</h1>
        </div>
      </header>

      <section className="ni-about-intro" aria-labelledby="ni-about-intro-label">
        <div className="ni-about-copy">
          <p className="ni-kicker ni-mono" id="ni-about-intro-label">
            <span className="ni-index">01</span> / {t('introLabel')}
          </p>
          {intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <figure className="ni-portrait">
          <img src={Avatar} alt="Max Zhang" width={800} height={800} />
          <figcaption>
            <span>Max Zhang</span>
            <span>{t('portraitPlate')}</span>
          </figcaption>
        </figure>
      </section>

      <section className="ni-eval" aria-labelledby="ni-about-eval-label">
        <p className="ni-kicker ni-mono" id="ni-about-eval-label">
          <span className="ni-index">02</span> / {t('evalLabel')}
        </p>
        <p className="ni-eval-lede">{t('evalLede')}</p>

        <div className="ni-eval-grid">
          {evalCells.map((cell) => (
            <div className="ni-eval-cell" key={cell.label}>
              <span className="ni-eval-label">{cell.label}</span>
              <h3>{cell.title}</h3>
              <p>{cell.body}</p>
            </div>
          ))}
        </div>

        <div className="ni-eval-strip">
          {evalStats.map((stat) => (
            <div className="ni-eval-stat" key={stat.label}>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.note}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="ni-section" aria-labelledby="ni-about-facts-title">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">03</span>
          <h2 id="ni-about-facts-title">{t('factsTitle')}</h2>
          <span className="ni-section-link" aria-hidden="true">
            {t('factsCount', { facts: facts.length, entries: timeline.length })}
          </span>
        </header>

        <div className="ni-record">
          <dl className="ni-facts">
            {facts.map((fact) => (
              <div className="ni-fact-row" key={fact.key}>
                <dt>{fact.label}</dt>
                <dd className={fact.key === 'status' ? 'is-status' : undefined}>
                  {fact.key === 'email' ? <a href={'mailto:' + fact.value}>{fact.value}</a> : fact.value}
                </dd>
              </div>
            ))}
          </dl>

          <ol className="ni-timeline">
            {timeline.map((item, index) => (
              <li className="ni-timeline-row" key={item.period + '-' + item.company}>
                <span className="ni-timeline-index ni-mono" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="ni-timeline-main">
                  <p className="ni-timeline-period">{item.period}</p>
                  <h3 className="ni-timeline-role">{item.role}</h3>
                  <p className="ni-timeline-company">{item.company}</p>
                  <p className="ni-timeline-note">{item.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ni-section" id="contact" aria-labelledby="ni-about-contact-title">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">04</span>
          <h2 id="ni-about-contact-title">{t('contactLabel')}</h2>
          <span className="ni-section-link" aria-hidden="true">
            {t('contactEmail')}
          </span>
        </header>

        <div className="ni-contact" style={{ marginTop: 24 }}>
          <div>
            <h2>{t('contactTitle')}</h2>
            <a className="ni-email" href="mailto:zsc.guru@qq.com">
              zsc.guru@qq.com
            </a>
          </div>
          <div className="ni-contact-side">
            <p>{t('contactText')}</p>
            <Link className="ni-section-link" href="https://github.com/zhangshichuan" target="_blank" rel="noreferrer">
              {t('contactGithub')} ↗
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
