import { createFileRoute } from '@tanstack/react-router'
import { renderFeed } from '@/src/features/posts/services/feed.server'

/** /zh/rss.xml — 中文文章 RSS 订阅源。 */
export const Route = createFileRoute('/zh/rss.xml')({
  server: {
    handlers: {
      GET: ({ request }) => renderFeed('zh', request),
    },
  },
})
