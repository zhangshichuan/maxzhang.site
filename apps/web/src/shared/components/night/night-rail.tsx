'use client'

import { useRouterState } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { stripLocale } from '@/i18n/routing'
import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { HTML_LANG } from '@/src/i18n/seo'
import { LOCALE_STORAGE_KEY } from './locale'
import { NAV_ITEMS, activeKey } from './nav'
import { ThemeToggle } from './theme-toggle'

/**
 * Desktop rail and mobile/tablet top app bar share this element. On the app
 * shell the CSS turns it into a sticky bar with brand, theme, locale, and the
 * About avatar link; primary destinations live in NightTabBar.
 */
export function NightRail({ onClose }: { onClose?: () => void } = {}) {
  const locale = useLocale()
  const tn = useTranslations('Common.nav')
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const internalPath = stripLocale(pathname)
  const active = activeKey(internalPath)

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
        <Link className="ni-brand" href="/" activeOptions={{ exact: true }} aria-label={tn('brandHome')}>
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
          <Link
            className={active === 'about' ? 'ni-profile-link is-active' : 'ni-profile-link'}
            href="/about"
            activeOptions={{ exact: true }}
            aria-label={tn('profile')}
            title={tn('about')}
            aria-current={active === 'about' ? 'page' : undefined}
          >
            <img src="/media/avatar-nav.jpg" alt="" width={30} height={30} />
          </Link>
        </div>
        <button type="button" className="ni-rail-close" onClick={() => onClose?.()} aria-label={tn('closeNav')}>
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <nav id="ni-rail-nav" className="ni-rail-nav" aria-label={tn('primary')}>
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.key
          return (
            <Link
              href={item.href}
              activeOptions={{ exact: true }}
              key={item.href}
              className={isActive ? 'is-active' : undefined}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onClose?.()}
            >
              <span aria-hidden="true">{item.index}</span>
              <span className="ni-rail-label">{tn(item.key)}</span>
            </Link>
          )
        })}
      </nav>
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
