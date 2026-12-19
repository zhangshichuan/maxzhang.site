import type { Locale } from '@/i18n/routing'
import { getMessage } from '@/src/i18n/messages'
import { matchesIfNoneMatch, weakEtag } from '@/src/shared/utils/http'
import { getAllPostSummaries } from '../queries/posts.server'
import { buildRssXml } from './feed'

const TTL_MS = 60 * 60 * 1000
const feedCache = new Map<Locale, { at: number; xml: string; etag: string }>()

function getFeed(locale: Locale) {
  const now = Date.now()
  const cached = feedCache.get(locale)
  if (cached && now - cached.at < TTL_MS) return cached

  const xml = buildRssXml({
    locale,
    title: getMessage(locale, 'PostsPage.meta.title') ?? 'Max Zhang — Notes',
    description: getMessage(locale, 'PostsPage.meta.description') ?? '',
    items: getAllPostSummaries(locale),
  })
  const entry = { at: now, xml, etag: weakEtag(xml) }
  feedCache.set(locale, entry)
  return entry
}

/** Render the RSS feed for one locale as an HTTP response (cached, ETag-aware). */
export function renderFeed(locale: Locale, request?: Request): Response {
  const entry = getFeed(locale)
  const headers = {
    'Content-Type': 'application/rss+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
    ETag: entry.etag,
  }
  if (matchesIfNoneMatch(request, entry.etag)) return new Response(null, { status: 304, headers })
  return new Response(entry.xml, { headers })
}
