'use client'

import { List, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslations } from '@/src/i18n/client'

type TocItem = {
  id: string
  text: string
  level: 2 | 3
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function cleanInline(value: string) {
  return value
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Keep the TOC in sync with `remark-toc-links.mjs`: same slug rules and the
 * same duplicate suffix behaviour. The generated ids are stable in static HTML.
 */
function parseToc(content: string): TocItem[] {
  const items: TocItem[] = []
  const used = new Set<string>()
  let inFence = false

  for (const line of content.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const match = /^(##|###)\s+(.+?)\s*$/.exec(line)
    if (!match) continue

    const text = cleanInline(match[2])
    if (!text) continue

    const base = slugify(text) || `section-${items.length + 1}`
    let id = base
    let suffix = 1
    while (used.has(id)) id = `${base}-${suffix++}`
    used.add(id)

    items.push({ id, text, level: match[1].length === 2 ? 2 : 3 })
  }

  return items
}

function TocLinks({
  items,
  activeId,
  navLabel,
  onNavigate,
}: {
  items: TocItem[]
  activeId: string
  navLabel: string
  onNavigate?: () => void
}) {
  return (
    <nav className="ni-toc-nav" aria-label={navLabel}>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          data-level={item.level}
          className={item.id === activeId ? 'is-active' : undefined}
          aria-current={item.id === activeId ? 'location' : undefined}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            const target = document.getElementById(item.id)
            if (!target) return
            event.preventDefault()
            target.scrollIntoView({ behavior: 'smooth', block: 'start' })
            window.history.replaceState(null, '', `#${item.id}`)
            onNavigate?.()
          }}
        >
          {item.text}
        </a>
      ))}
    </nav>
  )
}

export function ArticleToc({ content }: { content: string }) {
  const t = useTranslations('PostPage.toc')
  const items = useMemo(() => parseToc(content), [content])
  const [activeId, setActiveId] = useState(items[0]?.id ?? '')
  const [open, setOpen] = useState(false)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!items.length) return

    let frame = 0
    const update = () => {
      frame = 0
      const offset = 140
      let current = items[0].id
      for (const item of items) {
        const el = document.getElementById(item.id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= offset) current = item.id
        else break
      }
      setActiveId(current)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [items])

  useEffect(() => {
    if (!open) return
    closeButton.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!items.length) return null

  return (
    <>
      <aside className="ni-toc" aria-label={t('title')}>
        <p className="ni-toc-title ni-mono">{t('title')}</p>
        <TocLinks items={items} activeId={activeId} navLabel={t('navLabel')} />
      </aside>

      <button
        type="button"
        className="ni-toc-trigger"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="ni-toc-sheet"
        aria-label={t('open')}
      >
        <List size={16} aria-hidden="true" />
        <span>{t('trigger')}</span>
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="ni-toc-sheet-backdrop"
            tabIndex={-1}
            aria-label={t('close')}
            onClick={() => setOpen(false)}
          />
          <section id="ni-toc-sheet" className="ni-toc-sheet" role="dialog" aria-modal="true" aria-label={t('title')}>
            <div className="ni-toc-sheet-head">
              <p className="ni-toc-title ni-mono">{t('title')}</p>
              <button
                ref={closeButton}
                type="button"
                className="ni-toc-sheet-close"
                onClick={() => setOpen(false)}
                aria-label={t('close')}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <TocLinks items={items} activeId={activeId} navLabel={t('navLabel')} onNavigate={() => setOpen(false)} />
          </section>
        </>
      ) : null}
    </>
  )
}
