import type { Locale } from '@/i18n/routing'
import { escapeXml } from '@/src/shared/utils/xml'
import { HREFLANG, ORDERED_LOCALES, absoluteUrl, normalizePath } from './seo'

export type SitemapChangeFreq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'

export interface SitemapEntry {
  /** Locale-neutral internal path. */
  path: string
  /** Locales where this path exists; one <url> is emitted per locale. */
  locales: Locale[]
  lastmod?: string
  changefreq?: SitemapChangeFreq
  priority?: number
}

/**
 * Build a sitemap.xml document with bilingual hreflang alternates.
 *
 * Every localized URL carries the full alternate cluster (en, zh-CN, x-default)
 * so search engines can pair the two language versions without crawling.
 */
export function buildSitemapXml(entries: SitemapEntry[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ]

  for (const entry of entries) {
    const path = normalizePath(entry.path)
    const locales = ORDERED_LOCALES.filter((locale) => entry.locales.includes(locale))
    if (locales.length === 0) continue

    for (const locale of locales) {
      lines.push('  <url>')
      lines.push('    <loc>' + escapeXml(absoluteUrl(locale, path)) + '</loc>')
      if (entry.lastmod) lines.push('    <lastmod>' + escapeXml(entry.lastmod) + '</lastmod>')
      if (entry.changefreq) lines.push('    <changefreq>' + entry.changefreq + '</changefreq>')
      if (entry.priority !== undefined) lines.push('    <priority>' + entry.priority.toFixed(1) + '</priority>')

      if (locales.length > 1) {
        for (const alternate of locales) {
          lines.push(
            '    <xhtml:link rel="alternate" hreflang="' +
              HREFLANG[alternate] +
              '" href="' +
              escapeXml(absoluteUrl(alternate, path)) +
              '"/>',
          )
        }
        lines.push(
          '    <xhtml:link rel="alternate" hreflang="x-default" href="' + escapeXml(absoluteUrl('en', path)) + '"/>',
        )
      }

      lines.push('  </url>')
    }
  }

  lines.push('</urlset>')
  return lines.join('\n') + '\n'
}
