'use client'

import { useEffect, useRef } from 'react'
import { useTranslations } from '@/src/i18n/client'
import Avatar from '@/src/features/about/avatar.jpg'

interface HeroCopy {
  titleLead: string
  titleAccent: string
  contactCta: string
}

interface PersonnelCopy {
  live: string
  fig: string
  name: string
  role?: string
  location: string
  tag?: string
}

export interface NightHomeIndex {
  notes: number
  news: number
  works: number
}

interface NightHomeProps {
  index?: NightHomeIndex
}

/**
 * 首页 Hero：左侧是超大口号与联系入口，右侧是人物影像卡，底部是首页目录。
 * 动效只保留：入场模糊揭示、光标经过时点亮网格、口号局部色散回声、肖像视差与随光高光。
 */
export function NightHome({ index }: NightHomeProps) {
  const t = useTranslations('HomePage')
  const hero = t.raw<HeroCopy>('hero')
  const personnel = t.raw<PersonnelCopy>('personnel')
  const lead = hero.titleLead.trim()
  const accent = hero.titleAccent.trim()
  const kicker = personnel.role ? `${personnel.role} · ${personnel.location}` : personnel.location
  const indexCells = [
    {
      key: 'notes',
      href: '#notes',
      count: index?.notes,
      num: t('sections.notesIndex'),
      title: t('sections.notesTitle'),
      countKey: 'sections.notesCount',
    },
    {
      key: 'news',
      href: '#dispatches',
      count: index?.news,
      num: t('sections.newsIndex'),
      title: t('sections.newsTitle'),
      countKey: 'sections.newsCount',
    },
    {
      key: 'works',
      href: '#collection',
      count: index?.works,
      num: t('sections.collectionIndex'),
      title: t('sections.collectionTitle'),
      countKey: 'sections.collectionCount',
    },
  ].flatMap((cell) => {
    const count = cell.count
    if (typeof count !== 'number' || count <= 0) return []
    return [
      {
        key: cell.key,
        href: cell.href,
        num: cell.num,
        title: cell.title,
        countLabel: t(cell.countKey, { count }),
      },
    ]
  })
  const heroRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const heroEl = heroRef.current
    const titleEl = titleRef.current
    if (!heroEl || !titleEl) return

    const photoEl = heroEl.querySelector<HTMLElement>('.ni-personnel-photo')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let pending: { x: number; y: number } | null = null

    const alignGrid = () => {
      const rect = heroEl.getBoundingClientRect()
      const left = rect.left + window.scrollX
      const top = rect.top + window.scrollY
      const bx = ((-left % 72) + 72) % 72
      const by = ((-top % 72) + 72) % 72
      heroEl.style.setProperty('--grid-bx', bx.toFixed(1) + 'px')
      heroEl.style.setProperty('--grid-by', by.toFixed(1) + 'px')
    }

    const applyPointer = () => {
      frame = 0
      if (!pending) return
      const { x, y } = pending
      const heroRect = heroEl.getBoundingClientRect()
      const titleRect = titleEl.getBoundingClientRect()
      const nx = Math.max(-1, Math.min(1, ((x - heroRect.left) / heroRect.width) * 2 - 1))
      const ny = Math.max(-1, Math.min(1, ((y - heroRect.top) / heroRect.height) * 2 - 1))
      heroEl.style.setProperty('--hero-px', nx.toFixed(3))
      heroEl.style.setProperty('--hero-py', ny.toFixed(3))
      heroEl.style.setProperty('--grid-x', Math.round(x - heroRect.left) + 'px')
      heroEl.style.setProperty('--grid-y', Math.round(y - heroRect.top) + 'px')
      heroEl.classList.add('is-pointing')

      if (photoEl) {
        const photoRect = photoEl.getBoundingClientRect()
        const inPhoto = x >= photoRect.left && x <= photoRect.right && y >= photoRect.top && y <= photoRect.bottom
        if (inPhoto) {
          const sx = ((x - photoRect.left) / photoRect.width) * 100
          const sy = ((y - photoRect.top) / photoRect.height) * 100
          heroEl.style.setProperty('--shot-x', sx.toFixed(1) + '%')
          heroEl.style.setProperty('--shot-y', sy.toFixed(1) + '%')
        }
        heroEl.classList.toggle('is-photo-lit', inPhoto)
      }

      const nearTitle =
        x >= titleRect.left - 24 && x <= titleRect.right + 24 && y >= titleRect.top - 24 && y <= titleRect.bottom + 24
      if (nearTitle) {
        titleEl.style.setProperty('--hero-x', Math.round(x - titleRect.left) + 'px')
        titleEl.style.setProperty('--hero-y', Math.round(y - titleRect.top) + 'px')
        heroEl.classList.add('is-lit')
      } else {
        heroEl.classList.remove('is-lit')
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || motionQuery.matches) return
      pending = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(applyPointer)
    }

    const reset = () => {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
      pending = null
      heroEl.style.setProperty('--hero-px', '0')
      heroEl.style.setProperty('--hero-py', '0')
      heroEl.classList.remove('is-lit', 'is-pointing', 'is-photo-lit')
    }

    alignGrid()
    heroEl.addEventListener('pointermove', onPointerMove, { passive: true })
    heroEl.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    window.addEventListener('resize', alignGrid)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      heroEl.removeEventListener('pointermove', onPointerMove)
      heroEl.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      window.removeEventListener('resize', alignGrid)
    }
  }, [])

  return (
    <section ref={heroRef} className="ni-hero" aria-labelledby="ni-hero-title">
      <div className="ni-hero-copy">
        <p className="ni-kicker ni-mono">{kicker}</p>
        <h1 ref={titleRef} id="ni-hero-title" className="ni-hero-title" lang="en" aria-label={lead + ' ' + accent}>
          <span className="ni-hero-line">{lead}</span>
          <span className="ni-hero-line ni-hero-line--accent">{accent}</span>
          <span className="ni-hero-echo" aria-hidden="true">
            <span>{lead}</span>
            <span>{accent}</span>
          </span>
        </h1>

        <div className="ni-hero-lead">
          <a className="ni-hero-cta" href="mailto:zsc.guru@qq.com">
            <span>{hero.contactCta}</span>
            <span className="ni-hero-cta-icon" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>
      </div>

      <div className="ni-personnel-wrap">
        <aside className="ni-personnel" aria-label={personnel.name}>
          <div className="ni-personnel-photo">
            <img src={Avatar} alt={personnel.name} width={800} height={800} />
            <div className="ni-personnel-top ni-mono">
              <span>
                <b aria-hidden="true">●</b> {personnel.live}
              </span>
              <span>{personnel.fig}</span>
            </div>
            <div className="ni-personnel-cap">
              <div>
                <h2>{personnel.name}</h2>
                <p>
                  {personnel.role ? (
                    <>
                      {personnel.role}
                      <br />
                    </>
                  ) : null}
                  {personnel.location}
                </p>
              </div>
              {personnel.tag ? <span className="ni-tag ni-mono">{personnel.tag}</span> : null}
            </div>
          </div>
        </aside>
      </div>

      <nav className="ni-hero-index" aria-label={t('hero.indexLabel')}>
        {indexCells.map((cell) => (
          <a key={cell.key} className="ni-hero-index-cell" href={cell.href}>
            <span className="ni-hero-index-num">{cell.num}</span>
            <span className="ni-hero-index-title">{cell.title}</span>
            <span className="ni-hero-index-count">{cell.countLabel}</span>
            <span className="ni-hero-index-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        ))}
      </nav>
    </section>
  )
}
