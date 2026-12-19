import { createFileRoute } from '@tanstack/react-router'
import { renderFeed } from '@/src/features/posts/services/feed.server'

/** /rss.xml — 英文文章 RSS 订阅源。 */
export const Route = createFileRoute('/rss.xml')({
  server: {
    handlers: {
      GET: ({ request }) => renderFeed('en', request),
    },
  },
})
