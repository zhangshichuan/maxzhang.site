import { createFileRoute } from '@tanstack/react-router'
import { collectSitemapEntries } from '@/src/features/posts/queries/sitemap.server'
import { buildSitemapXml } from '@/src/i18n/sitemap'
import { matchesIfNoneMatch, weakEtag } from '@/src/shared/utils/http'

const TTL_MS = 60 * 60 * 1000
let cache: { at: number; xml: string; etag: string } | null = null

function getSitemap() {
  const now = Date.now()
  if (!cache || now - cache.at >= TTL_MS) {
    const xml = buildSitemapXml(collectSitemapEntries())
    cache = { at: now, xml, etag: weakEtag(xml) }
  }
  return cache
}

/**
 * /sitemap.xml — 双语 sitemap，每条 URL 带 en / zh-CN / x-default alternate。
 * 结果按小时缓存并带 ETag，避免每次抓取都重新解析全部 MDX。
 */
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const entry = getSitemap()
        const headers = {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
          ETag: entry.etag,
        }
        if (matchesIfNoneMatch(request, entry.etag)) return new Response(null, { status: 304, headers })
        return new Response(entry.xml, { headers })
      },
    },
  },
})
