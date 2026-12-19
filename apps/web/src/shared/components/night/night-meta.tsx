'use client'

import { useRouterState } from '@tanstack/react-router'
import { stripLocale } from '@/i18n/routing'
import { useTranslations } from '@/src/i18n/client'

type Section =
  | 'home'
  | 'posts'
  | 'article'
  | 'news'
  | 'about'
  | 'photos'
  | 'chat'
  | 'admin'
  | 'login'
  | 'demo'
  | 'motion'
  | 'instruments'

function getSection(internalPath: string): Section {
  if (internalPath === '/') return 'home'
  if (internalPath === '/posts') return 'posts'
  if (internalPath.startsWith('/posts/')) return 'article'
  if (internalPath === '/news') return 'news'
  if (internalPath === '/about') return 'about'
  if (internalPath === '/photos') return 'photos'
  if (internalPath === '/search') return 'posts'
  if (internalPath === '/chat') return 'chat'
  if (internalPath === '/admin') return 'admin'
  if (internalPath === '/login') return 'login'
  if (internalPath === '/mdx-demo') return 'demo'
  if (internalPath === '/mdx-animations') return 'motion'
  if (internalPath === '/mdx-instruments') return 'instruments'
  return 'home'
}

export function NightMeta() {
  const t = useTranslations('Common.meta')
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const section = getSection(stripLocale(pathname))

  return (
    <div className="ni-meta ni-mono">
      <span className="ni-meta-path">
        <b aria-hidden="true">●</b>
        {t(`labels.${section}`)}
      </span>
      <div className="ni-meta-actions">
        <span className="ni-system">{t('status')}</span>
      </div>
    </div>
  )
}
