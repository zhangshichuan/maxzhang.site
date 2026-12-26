'use client'

import { useRouterState } from '@tanstack/react-router'
import { FileText, Film, House, MessagesSquare, Newspaper } from 'lucide-react'
import { stripLocale } from '@/i18n/routing'
import { Link, useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'
import { TAB_ITEMS, activeKey, type TabKey } from './nav'

const TAB_ICONS: Record<TabKey, typeof House> = {
  home: House,
  posts: FileText,
  news: Newspaper,
  taste: Film,
  chat: MessagesSquare,
}

export function NightTabBar() {
  const tn = useTranslations('Common.nav')
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const active = activeKey(stripLocale(pathname))

  return (
    <nav className="ni-tabbar" aria-label={tn('primary')}>
      {TAB_ITEMS.map((item) => {
        const isActive = active === item.key
        const Icon = TAB_ICONS[item.key]
        return (
          <Link
            key={item.href}
            href={item.href}
            activeOptions={{ exact: true }}
            className={cn('ni-tabbar-item', isActive && 'is-active')}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className="ni-tabbar-icon" size={19} strokeWidth={1.5} aria-hidden="true" />
            <span className="ni-tabbar-label">{tn(item.key)}</span>
          </Link>
        )
      })}
    </nav>
  )
}
