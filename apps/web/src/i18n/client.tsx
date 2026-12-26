import { Link as RouterLink, useRouterState } from '@tanstack/react-router'
import * as React from 'react'
import type { Locale } from '@/i18n/routing'
import { getLocaleFromPathname, isExternalHref, localizePath, routing, stripLocale } from '@/i18n/routing'
import type { Translator } from './messages'
import { createTranslator } from './messages'

export type { Translator }

/**
 * 当前语言：语言由 URL 决定，`/zh/...` → zh，其余 → en。
 * SSR 与客户端都从路由状态读取，保证水合一致。
 */
export function useLocale(): Locale {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return getLocaleFromPathname(pathname)
}

/**
 * 轻量 useTranslations：支持命名空间、{var} 插值、t.raw 取数组/对象。
 * 消息解析在 `messages.ts` 里完成，组件与路由 head 共用同一套保证。
 */
export function useTranslations(namespace: string): Translator {
  const locale = useLocale()
  return React.useMemo(() => createTranslator(locale, namespace), [locale, namespace])
}

/**
 * 语言感知的 Link：
 * - 内部路径自动加 /zh 前缀（en 为默认语言，不加前缀）
 * - 外部链接 / mailto / 锚点原样渲染
 * - href 可以是完整路径（含 query），交给 TanStack Router 的 href 导航
 */
export interface I18nLinkProps extends Omit<React.ComponentProps<'a'>, 'href'> {
  href: string
  locale?: Locale
  /** 兼容旧代码的 prefetch 语义，映射为 TanStack 的 preload */
  prefetch?: boolean
  /** Limit router-driven active matching; callers may still pass `aria-current` explicitly. */
  activeOptions?: React.ComponentProps<typeof RouterLink>['activeOptions']
}

export function Link({ href, locale, prefetch = true, activeOptions, ...props }: I18nLinkProps) {
  const activeLocale = useLocale()
  const currentLocale = locale ?? activeLocale

  if (isExternalHref(href)) {
    return <a href={href} {...props} />
  }

  // TanStack Router 的 Link 渲染用 to/search/hash，不认 href 选项，
  // 这里把完整 href（含 query）拆开再交给 RouterLink。
  const localized = localizePath(href, currentLocale)
  const [path, queryAndHash = ''] = localized.split('?')
  const [query = '', hash = ''] = queryAndHash.split('#')
  const search = query ? Object.fromEntries(new URLSearchParams(query)) : undefined

  return (
    <RouterLink
      to={path || '/'}
      search={search}
      hash={hash || undefined}
      preload={prefetch ? 'intent' : false}
      activeOptions={activeOptions}
      activeProps={{ className: undefined }}
      {...props}
    />
  )
}

export { routing, stripLocale }
