'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'
import { NightFooter } from './night-footer'
import { NightMeta } from './night-meta'
import { NightRail } from './night-rail'

type ShellVariant = 'page' | 'chat' | 'auth'

/**
 * Night Instrument page frame: fixed rail, meta row, content column.
 * Every page renders inside this shell; the old navbar/footer are retired.
 */
export function NightShell({ children, variant = 'page' }: { children: ReactNode; variant?: ShellVariant }) {
  const t = useTranslations('Common.nav')
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const [railOpen, setRailOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  const closeRail = () => {
    setRailOpen(false)
    menuButton.current?.focus()
  }

  useEffect(() => {
    setRailOpen(false)
  }, [pathname])

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 1120px)')
    const closeOnNarrow = () => {
      if (narrow.matches) setRailOpen(false)
    }
    narrow.addEventListener('change', closeOnNarrow)
    window.addEventListener('resize', closeOnNarrow)
    return () => {
      narrow.removeEventListener('change', closeOnNarrow)
      window.removeEventListener('resize', closeOnNarrow)
    }
  }, [])

  useEffect(() => {
    if (!railOpen) return
    document.querySelector<HTMLButtonElement>('.ni-rail-close')?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRail()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [railOpen])

  useEffect(() => {
    const rail = document.querySelector<HTMLElement>('.ni-rail')
    if (!rail) return
    const root = document.documentElement
    const update = () => {
      if (window.matchMedia('(max-width: 1120px)').matches) {
        root.style.setProperty('--ni-rail-height', `${rail.offsetHeight}px`)
      } else {
        root.style.removeProperty('--ni-rail-height')
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(rail)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      root.style.removeProperty('--ni-rail-height')
    }
  }, [])

  return (
    <>
      <a className="ni-skip" href="#ni-content">
        {t('skipToContent')}
      </a>
      <div className={cn('ni-shell', railOpen && 'ni-shell--rail-open')}>
        <button
          ref={menuButton}
          type="button"
          className="ni-reading-menu"
          onClick={() => setRailOpen((open) => !open)}
          aria-expanded={railOpen}
          aria-controls="ni-rail-nav"
          aria-label={railOpen ? t('closeNav') : t('openNav')}
        >
          {railOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="ni-reading-backdrop"
          tabIndex={-1}
          aria-label={t('closeNav')}
          onClick={closeRail}
        />
        <NightRail onNavigate={() => setRailOpen(false)} onClose={closeRail} />
        <main
          className={cn('ni-main', variant === 'chat' && 'ni-main--chat')}
          id="ni-content"
          tabIndex={-1}
          inert={railOpen}
        >
          <div
            className={cn('ni-inner', variant === 'chat' && 'ni-inner--chat', variant === 'auth' && 'ni-inner--auth')}
          >
            <NightMeta />
            {children}
            {variant === 'page' ? <NightFooter /> : null}
          </div>
        </main>
      </div>
    </>
  )
}
