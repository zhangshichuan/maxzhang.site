'use client'

import { useRouterState } from '@tanstack/react-router'
import { stripLocale } from '@/i18n/routing'
import { useTranslations } from '@/src/i18n/client'

type Section = 'home' | 'posts' | 'article' | 'news' | 'about' | 'taste' | 'chat' | 'demo'

function getSection(internalPath: string): Section {
  if (internalPath === '/') return 'home'
  if (internalPath === '/posts') return 'posts'
  if (internalPath.startsWith('/posts/')) return 'article'
  if (internalPath === '/news') return 'news'
  if (internalPath === '/about') return 'about'
  if (internalPath === '/taste' || internalPath.startsWith('/taste/')) return 'taste'
  if (internalPath.startsWith('/photos')) return 'taste'
  if (internalPath === '/search') return 'posts'
  if (internalPath === '/chat') return 'chat'
  if (internalPath === '/mdx-demo') return 'demo'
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
    </div>
  )
}
