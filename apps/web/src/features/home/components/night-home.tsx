import type { PostSummaryWithViews } from '@/src/features/posts/model'
import { Link, useTranslations } from '@/src/i18n/client'
import Avatar from '@/src/features/about/avatar.jpg'
import type { CSSProperties } from 'react'

interface NightHomeProps {
  posts: PostSummaryWithViews[]
}

type Tone = 'mint' | 'amber'

interface HeroCopy {
  kicker: string
  titleLead: string
  titleAccent: string
  cnLine: string
  lede: string
  workCta: string
  contactCta: string
}

interface PersonnelCopy {
  live: string
  fig: string
  name: string
  role: string
  location: string
  tag: string
}

interface MetricCopy {
  label: string
  value: string
  unit: string
  note: string
}

interface WorkCopy {
  index: string
  title: string
  link: string
  caseLead: string
  caseAccent: string
  lede: string
  facts: { label: string; body: string }[]
  panelNumber: string
  panelName: string
  panelYear: string
  bars: { label: string; value: string }[]
  flowLabel: string
  flow: string[]
}

interface PrinciplesCopy {
  index: string
  title: string
  link: string
  items: { title: string; body: string }[]
}

interface MethodCopy {
  index: string
  title: string
  link: string
  steps: { title: string; body: string }[]
}

interface WritingCopy {
  index: string
  title: string
  link: string
  empty: string
}

/**
 * Presentation stays in code; the message catalog only owns words and numbers.
 * Metrics and bars are merged by position so translators never edit CSS widths.
 */
const METRIC_LAYOUT: { width: string; tone: Tone }[] = [
  { width: '86%', tone: 'mint' },
  { width: '62%', tone: 'mint' },
  { width: '80%', tone: 'amber' },
  { width: '74%', tone: 'mint' },
]

const BAR_LAYOUT: { width: string; tone: Tone; accent: boolean }[] = [
  { width: '80%', tone: 'mint', accent: true },
  { width: '100%', tone: 'amber', accent: false },
  { width: '30%', tone: 'mint', accent: true },
]

export function NightHome({ posts }: NightHomeProps) {
  const t = useTranslations('HomePage')
  const hero = t.raw<HeroCopy>('hero')
  const personnel = t.raw<PersonnelCopy>('personnel')
  const metrics = t.raw<MetricCopy[]>('metrics') ?? []
  const work = t.raw<WorkCopy>('work')
  const principles = t.raw<PrinciplesCopy>('principles')
  const method = t.raw<MethodCopy>('method')
  const writing = t.raw<WritingCopy>('writing')
  const featured = posts.slice(0, 3)

  return (
    <>
      <section className="ni-hero" aria-labelledby="ni-hero-title">
        <div>
          <p className="ni-kicker ni-mono">{hero.kicker}</p>
          <h1 id="ni-hero-title">
            {hero.titleLead}
            <span className="ni-mint-text">{hero.titleAccent}</span>
          </h1>
          <p className="ni-cn-line">{hero.cnLine}</p>
          <p className="ni-lede">{hero.lede}</p>
          <div className="ni-actions">
            <a className="ni-btn" href="#work">
              {hero.workCta} <span aria-hidden="true">↗</span>
            </a>
            <a className="ni-btn ni-btn--ghost" href="mailto:zsc.guru@qq.com">
              {hero.contactCta}
            </a>
          </div>
        </div>

        <aside className="ni-personnel" aria-label={personnel.name}>
          <div className="ni-personnel-top ni-mono">
            <span>
              <b aria-hidden="true">●</b> {personnel.live}
            </span>
            <span>{personnel.fig}</span>
          </div>
          <div className="ni-personnel-photo">
            <img src={Avatar} alt={personnel.name} width={952} height={952} />
          </div>
          <div className="ni-personnel-cap">
            <div>
              <h2>{personnel.name}</h2>
              <p>
                {personnel.role}
                <br />
                {personnel.location}
              </p>
            </div>
            <span className="ni-tag ni-mono">{personnel.tag}</span>
          </div>
        </aside>
      </section>

      <section className="ni-metrics" aria-label={t('metricsLabel')}>
        {metrics.map((metric, index) => {
          const layout = METRIC_LAYOUT[index] ?? { width: '0%', tone: 'mint' as const }
          return (
            <div className="ni-metric" data-tone={layout.tone === 'amber' ? 'amber' : undefined} key={metric.label}>
              <div className="ni-metric-label ni-mono">
                <span>{metric.label}</span>
                <i aria-hidden="true">{String(index + 1).padStart(2, '0')}</i>
              </div>
              <span className="ni-metric-value">
                {metric.value}
                {metric.unit ? <small>{metric.unit}</small> : null}
              </span>
              <div className="ni-bar">
                <span style={{ '--w': layout.width } as CSSProperties} />
              </div>
              <span className="ni-metric-note">{metric.note}</span>
            </div>
          )
        })}
      </section>

      <section className="ni-section" id="work" aria-labelledby="ni-work-title">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">{work.index}</span>
          <h2 id="ni-work-title">{work.title}</h2>
          <Link className="ni-section-link" href="/about#contact">
            {work.link} ↗
          </Link>
        </header>

        <div className="ni-case">
          <div>
            <h3>
              {work.caseLead}
              <em>{work.caseAccent}</em>
            </h3>
            <p className="ni-lede">{work.lede}</p>
            <div className="ni-case-facts">
              {work.facts.map((fact) => (
                <div className="ni-fact" key={fact.label}>
                  <span className="ni-mono">{fact.label}</span>
                  <p>{fact.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ni-panel">
            <div className="ni-panel-head ni-mono">
              <span>
                <b>{work.panelNumber}</b> {work.panelName}
              </span>
              <span>{work.panelYear}</span>
            </div>
            {work.bars.map((bar, index) => {
              const layout = BAR_LAYOUT[index] ?? { width: '0%', tone: 'mint' as const, accent: false }
              return (
                <div className="ni-bar-row" key={bar.label}>
                  <div className="ni-bar-label">
                    <span>{bar.label}</span>
                    <b className={layout.accent ? 'ni-mint-text' : undefined}>{bar.value}</b>
                  </div>
                  <div className="ni-track" data-tone={layout.tone === 'amber' ? 'amber' : undefined}>
                    <span style={{ '--w': layout.width } as CSSProperties} />
                  </div>
                </div>
              )
            })}
            <div className="ni-flow" aria-label={work.flowLabel}>
              {work.flow.map((step, index) => (
                <div className="ni-flow-step" key={step}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <b>{step}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ni-section" id="principles" aria-labelledby="ni-principles-title">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">{principles.index}</span>
          <h2 id="ni-principles-title">{principles.title}</h2>
          <a className="ni-section-link" href="#method">
            {principles.link} ↗
          </a>
        </header>
        <div className="ni-principles">
          {principles.items.map((item, index) => (
            <div className="ni-principle" key={item.title}>
              <span className="ni-index ni-mono">{String(index + 1).padStart(2, '0')}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="ni-section" id="method" aria-labelledby="ni-method-title">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">{method.index}</span>
          <h2 id="ni-method-title">{method.title}</h2>
          <Link className="ni-section-link" href="/about#contact">
            {method.link} ↗
          </Link>
        </header>
        <div className="ni-method">
          {method.steps.map((step, index) => (
            <div className="ni-method-step" key={step.title}>
              <span className="ni-index ni-mono" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="ni-section" id="writing" aria-labelledby="ni-writing-title">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">{writing.index}</span>
          <h2 id="ni-writing-title">{writing.title}</h2>
          <Link className="ni-section-link" href="/posts">
            {writing.link} ↗
          </Link>
        </header>
        <div className="ni-writing">
          {featured.length ? (
            featured.map((post, index) => (
              <Link className="ni-post" href={`/posts/${post.slug}`} key={post.slug}>
                <span className="ni-index ni-mono" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{post.title}</h3>
                <span className="ni-post-date ni-mono">{post.date}</span>
                <span className="ni-post-go" aria-hidden="true">
                  ↗
                </span>
              </Link>
            ))
          ) : (
            <p className="ni-lede">{writing.empty}</p>
          )}
        </div>
      </section>
    </>
  )
}
