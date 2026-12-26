/// <reference types="vite/client" />
import { HeadContent, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import * as React from 'react'
import { getLocaleFromPathname } from '@/i18n/routing'
import { HTML_LANG } from '@/src/i18n/seo'
import { LOCALE_BOOT_SCRIPT, NightShell, THEME_BOOT_SCRIPT } from '@/src/shared/components/night'
import { NotFoundPage } from '@/src/shared/components/not-found'
import '@/src/styles/design-system.css'
import '@/src/styles/instrument.css'
import '@/src/styles/instrument-pages.css'
import '@/src/styles/mdx.css'
import '@/src/styles/article-figures.css'
import '@/src/styles/seo-hubs.css'

const GA_MEASUREMENT_ID = 'G-9N7CP87XXG'
const GA_INIT_SCRIPT = `(function () {
  if (window.location.hostname !== 'maxzhang.site' && window.location.hostname !== 'www.maxzhang.site') return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', '${GA_MEASUREMENT_ID}');
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
  document.head.appendChild(s);
})();`

/**
 * 根路由
 *
 * 只负责 HTML 骨架 + 全局 Query 容器。
 * 所有页面都渲染 Night Instrument shell；语言由 URL 决定：
 * en 为默认语言（无前缀），zh 走 `/zh`，不做浏览器语言自动跳转。
 * 默认 robots 设为 noindex，公开页面通过 buildSeoHead 覆盖为 index。
 */
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: 'Max Zhang — Product-minded AI builder' },
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content',
      },
      { name: 'theme-color', content: '#000000' },
      { name: 'color-scheme', content: 'dark light' },
      { name: 'application-name', content: 'Max Zhang' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { name: 'apple-mobile-web-app-title', content: 'MZ' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'icon', href: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: RootNotFound,
})

function RootNotFound() {
  return (
    <NightShell>
      <NotFoundPage />
    </NightShell>
  )
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const locale = getLocaleFromPathname(pathname)

  React.useEffect(() => {
    const theme = document.documentElement.dataset.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000')
    const statusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
    statusBar?.setAttribute('content', theme === 'light' ? 'default' : 'black-translucent')
  }, [locale])

  return (
    <html lang={HTML_LANG[locale]} className="js ni-active" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Preferences are resolved before first paint: stored choice, then device. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: GA_INIT_SCRIPT }} />
      </head>
      <body className="ni-body">
        <QueryClientProvider client={queryClient}>
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  )
}
