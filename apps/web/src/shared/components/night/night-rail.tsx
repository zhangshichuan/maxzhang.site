'use client'

import { useRouterState } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { stripLocale } from '@/i18n/routing'
import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { HTML_LANG } from '@/src/i18n/seo'
import { cn } from '@/src/shared/utils/cn'
import { LOCALE_STORAGE_KEY } from './locale'
import { ThemeToggle } from './theme-toggle'

const NAV_ITEMS = [
  { index: '01', key: 'home', href: '/' },
  { index: '02', key: 'posts', href: '/posts' },
  { index: '03', key: 'news', href: '/news' },
  { index: '04', key: 'photos', href: '/photos' },
  { index: '05', key: 'chat', href: '/chat' },
  { index: '06', key: 'about', href: '/about' },
] as const

function activeKey(internalPath: string): string {
  if (internalPath === '/') return 'home'
  if (internalPath.startsWith('/posts')) return 'posts'
  if (internalPath.startsWith('/news')) return 'news'
  if (internalPath.startsWith('/photos')) return 'photos'
  if (internalPath.startsWith('/about')) return 'about'
  if (internalPath.startsWith('/search')) return 'posts'
  if (internalPath.startsWith('/chat')) return 'chat'
  return ''
}

export function NightRail({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void } = {}) {
  const locale = useLocale()
  const tn = useTranslations('Common.nav')
  const t = useTranslations('Common.rail')
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const internalPath = stripLocale(pathname)
  const active = activeKey(internalPath)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [internalPath])

  const nextLocale = locale === 'zh' ? 'en' : 'zh'
  const nextLocaleLabel = tn('switchLanguage')
  const rememberLocale = () => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale)
    } catch {
      // Storage can be unavailable in private contexts; navigation still works.
    }
  }

  return (
    <aside className="ni-rail">
      <div className="ni-rail-top">
        <Link className="ni-brand" href="/" aria-label={tn('brandHome')}>
          MZ<span>®</span>
        </Link>
        <div className="ni-mobile-actions">
          <ThemeToggle />
          <Link
            className="ni-locale"
            href={internalPath}
            locale={nextLocale}
            hrefLang={HTML_LANG[nextLocale]}
            lang={HTML_LANG[nextLocale]}
            aria-label={nextLocaleLabel}
            title={nextLocaleLabel}
            onClick={rememberLocale}
          >
            {tn('switchLanguageShort')}
          </Link>
          <button
            type="button"
            className="ni-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="ni-rail-nav"
            aria-label={menuOpen ? tn('closeMenu') : tn('openMenu')}
          >
            {menuOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
          </button>
        </div>
        <button type="button" className="ni-rail-close" onClick={() => onClose?.()} aria-label={tn('closeNav')}>
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <p className="ni-rail-sub ni-mono">
        {t('subRole')}
        <br />
        {t('subPortfolio')}
      </p>
      <nav id="ni-rail-nav" className={cn('ni-rail-nav', menuOpen && 'is-open')} aria-label={tn('primary')}>
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.key
          return (
            <Link
              href={item.href}
              key={item.href}
              className={isActive ? 'is-active' : undefined}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                setMenuOpen(false)
                onNavigate?.()
              }}
            >
              <span aria-hidden="true">{item.index}</span>
              <span className="ni-rail-label">{tn(item.key)}</span>
            </Link>
          )
        })}
      </nav>
      <div className="ni-rail-status">
        <span className="ni-live">{t('status')}</span>
        <p className="ni-mono">
          <b>{t('location')}</b>
          <br />
          {t('scope')}
          <br />
          {t('updated')}
        </p>
      </div>
      <div className="ni-rail-end">
        <div className="ni-rail-prefs">
          <Link
            className="ni-locale"
            href={internalPath}
            locale={nextLocale}
            hrefLang={HTML_LANG[nextLocale]}
            lang={HTML_LANG[nextLocale]}
            aria-label={nextLocaleLabel}
            title={nextLocaleLabel}
            onClick={rememberLocale}
          >
            {tn('switchLanguageShort')}
          </Link>
          <ThemeToggle />
        </div>
        <span>N°01</span>
      </div>
    </aside>
  )
}
