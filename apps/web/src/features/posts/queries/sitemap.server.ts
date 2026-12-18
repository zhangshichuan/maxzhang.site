import type { Locale } from '@/i18n/routing'
import { ORDERED_LOCALES } from '@/src/i18n/seo'
import type { SitemapChangeFreq, SitemapEntry } from '@/src/i18n/sitemap'
import { getPostBySlug, getPostSlugs } from './posts.server'

const STATIC_PAGES: Array<{ path: string; changefreq: SitemapChangeFreq; priority: number }> = [
  { path: '/', changefreq: 'daily', priority: 1 },
  { path: '/posts', changefreq: 'daily', priority: 0.9 },
  { path: '/photos', changefreq: 'weekly', priority: 0.7 },
  { path: '/about', changefreq: 'monthly', priority: 0.7 },
  { path: '/chat', changefreq: 'monthly', priority: 0.5 },
]

function slugsFor(locale: Locale): Set<string> {
  return new Set(getPostSlugs(locale).map((file) => file.replace(/\.mdx?$/, '')))
}

/** Collect every public URL, grouped into locale-neutral entries with alternates. */
export function collectSitemapEntries(): SitemapEntry[] {
  const slugs: Record<Locale, Set<string>> = { en: slugsFor('en'), zh: slugsFor('zh') }
  const entries: SitemapEntry[] = STATIC_PAGES.map((page) => ({ ...page, locales: [...ORDERED_LOCALES] }))
  const allSlugs = [...new Set([...slugs.en, ...slugs.zh])].sort()

  for (const slug of allSlugs) {
    const locales = ORDERED_LOCALES.filter((locale) => slugs[locale].has(slug))
    let lastmod: string | undefined

    for (const locale of locales) {
      try {
        const post = getPostBySlug(slug, locale, false)
        const candidate = post.updated ?? post.date
        if (candidate && (!lastmod || candidate > lastmod)) lastmod = candidate
      } catch (error) {
        console.warn('[sitemap] failed to read ' + locale + '/' + slug, error)
      }
    }

    entries.push({
      path: '/posts/' + slug,
      locales,
      ...(lastmod ? { lastmod } : {}),
      changefreq: 'monthly',
      priority: 0.8,
    })
  }

  return entries
}
