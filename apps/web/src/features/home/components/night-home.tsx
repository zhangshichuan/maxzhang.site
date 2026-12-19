import { useTranslations } from '@/src/i18n/client'
import Avatar from '@/src/features/about/avatar.jpg'
import { HeroSignalField } from './hero-signal-field'

interface HeroCopy {
  titleLead: string
  titleAccent: string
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
 * 首页 Hero 与人员卡片：左侧「信号舞台」承载口号与联系入口，右侧是人物卡；下方承接精选笔记。
 * 粒子场与 glitch 切片只出现在首页口号背后，其余页面保持 Night Instrument 的安静版式。
 */
export function NightHome() {
  const t = useTranslations('HomePage')
  const hero = t.raw<HeroCopy>('hero')
  const personnel = t.raw<PersonnelCopy>('personnel')
  const lead = hero.titleLead.trim()
  const accent = hero.titleAccent.trim()

  return (
    <section className="ni-hero ni-hero--solo" aria-labelledby="ni-hero-title">
      <div className="ni-hero-main">
        <HeroSignalField />
        <div className="ni-hero-copy">
          <h1 id="ni-hero-title" className="ni-glitch" lang="en" aria-label={`${lead} ${accent}`}>
            <span className="ni-glitch-line" data-text={lead}>
              {lead}
            </span>
            <span className="ni-glitch-line ni-glitch-line--accent" data-text={accent}>
              {accent}
            </span>
          </h1>
          <div className="ni-actions">
            <a className="ni-btn" href="mailto:zsc.guru@qq.com">
              {hero.contactCta}
            </a>
          </div>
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
