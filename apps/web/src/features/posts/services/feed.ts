import type { Locale } from '@/i18n/routing'
import { HTML_LANG, absoluteUrl, feedUrl } from '@/src/i18n/seo'
import { escapeXml } from '@/src/shared/utils/xml'

export interface FeedItem {
  slug: string
  title: string
  summary: string
  date: string
  updated?: string
  tags: string[]
  category: string
}

export interface FeedOptions {
  locale: Locale
  title: string
  description: string
  items: FeedItem[]
}

function toRfc822(date: string): string | undefined {
  if (!date) return undefined
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return undefined
  return parsed.toUTCString()
}

/**
 * Build a per-locale RSS 2.0 feed from article summaries, newest first.
 */
export function buildRssXml(options: FeedOptions): string {
  const { locale, title, description } = options
  const sorted = [...options.items].sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug),
  )
  const latest = sorted[0]
  const lastBuildDate = latest ? toRfc822(latest.updated ?? latest.date) : undefined

  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>' + escapeXml(title) + '</title>',
    '    <link>' + escapeXml(absoluteUrl(locale, '/posts')) + '</link>',
    '    <description>' + escapeXml(description) + '</description>',
    '    <language>' + HTML_LANG[locale] + '</language>',
    '    <atom:link href="' + escapeXml(feedUrl(locale)) + '" rel="self" type="application/rss+xml"/>',
  ]

  if (lastBuildDate) lines.push('    <lastBuildDate>' + lastBuildDate + '</lastBuildDate>')

  for (const item of sorted) {
    const url = absoluteUrl(locale, '/posts/' + item.slug)
    const pubDate = toRfc822(item.date)
    lines.push('    <item>')
    lines.push('      <title>' + escapeXml(item.title) + '</title>')
    lines.push('      <link>' + escapeXml(url) + '</link>')
    lines.push('      <guid isPermaLink="true">' + escapeXml(url) + '</guid>')
    if (pubDate) lines.push('      <pubDate>' + pubDate + '</pubDate>')
    lines.push('      <description>' + escapeXml(item.summary) + '</description>')
    lines.push('      <category>' + escapeXml(item.category) + '</category>')
    for (const tag of item.tags) lines.push('      <category>' + escapeXml(tag) + '</category>')
    lines.push('    </item>')
  }

  lines.push('  </channel>', '</rss>')
  return lines.join('\n') + '\n'
}
