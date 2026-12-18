import { createFileRoute } from '@tanstack/react-router'
import { collectSitemapEntries } from '@/src/features/posts/queries/sitemap.server'
import { buildSitemapXml } from '@/src/i18n/sitemap'

/**
 * /sitemap.xml — 双语 sitemap，每条 URL 带 en / zh-CN / x-default alternate。
 */
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(buildSitemapXml(collectSitemapEntries()), {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        }),
    },
  },
})
