import type { Locale } from '@/i18n/routing'
import type { PostSummary } from '@/src/features/posts/model'
import { getMessage } from '@/src/i18n/messages'
import { getPostBySlug, getPostSlugs } from '../queries/posts.server'
import { buildRssXml } from './feed'

function listPostSummaries(locale: Locale): PostSummary[] {
  return getPostSlugs(locale).flatMap((file) => {
    try {
      return [getPostBySlug(file, locale, false)]
    } catch (error) {
      console.warn('[feed] failed to read ' + locale + '/' + file, error)
      return []
    }
  })
}

/** Render the RSS feed for one locale as an HTTP response. */
export function renderFeed(locale: Locale): Response {
  const xml = buildRssXml({
    locale,
    title: getMessage(locale, 'PostsPage.meta.title') ?? 'Max Zhang — Notes',
    description: getMessage(locale, 'PostsPage.meta.description') ?? '',
    items: listPostSummaries(locale),
  })

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
