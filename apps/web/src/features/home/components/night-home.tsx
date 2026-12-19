import { Link, useTranslations } from '@/src/i18n/client'
import Avatar from '@/src/features/about/avatar.jpg'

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

/**
 * 首页只保留 Hero 与人员卡片；下方承接精选笔记，AI 资讯已迁至独立 /news 页面。
 * 版面文字仍由消息目录维护，组件只负责结构与跳转。
 */
export function NightHome() {
  const t = useTranslations('HomePage')
  const hero = t.raw<HeroCopy>('hero')
  const personnel = t.raw<PersonnelCopy>('personnel')

  return (
    <section className="ni-hero ni-hero--solo" aria-labelledby="ni-hero-title">
      <div>
        <p className="ni-kicker ni-mono">{hero.kicker}</p>
        <h1 id="ni-hero-title" lang="en">
          {hero.titleLead}
          <span className="ni-mint-text">{hero.titleAccent}</span>
        </h1>
        <p className="ni-cn-line">{hero.cnLine}</p>
        <p className="ni-lede">{hero.lede}</p>
        <div className="ni-actions">
          <Link className="ni-btn" href="/news">
            {hero.workCta} <span aria-hidden="true">↗</span>
          </Link>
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
  )
}
