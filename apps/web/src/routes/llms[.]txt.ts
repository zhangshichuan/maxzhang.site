import { createFileRoute } from '@tanstack/react-router'
import { buildLlmsTxt } from '@/src/features/posts/services/llms'
import { matchesIfNoneMatch, weakEtag } from '@/src/shared/utils/http'

const TTL_MS = 60 * 60 * 1000
let cache: { at: number; text: string; etag: string } | null = null

function getLlmsTxt() {
  const now = Date.now()
  if (!cache || now - cache.at >= TTL_MS) {
    const text = buildLlmsTxt()
    cache = { at: now, text, etag: weakEtag(text) }
  }
  return cache
}

/** /llms.txt — compact Markdown index for AI agents (Google Search ignores it; harmless for others). */
export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const entry = getLlmsTxt()
        const headers = {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
          ETag: entry.etag,
        }
        if (matchesIfNoneMatch(request, entry.etag)) return new Response(null, { status: 304, headers })
        return new Response(entry.text, { headers })
      },
    },
  },
})
