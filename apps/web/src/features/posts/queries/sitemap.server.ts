import { ORDERED_LOCALES } from '@/src/i18n/seo'
import type { Locale } from '@/i18n/routing'
import type { PostSummary } from '@/src/features/posts/model'
import type { SitemapChangeFreq, SitemapEntry } from '@/src/i18n/sitemap'
import { CATEGORIES } from '../model/categories'
import { getAllPostSummaries } from './posts.server'

/**
 * 只有真正有独立内容的页面才进 sitemap。
 * /chat 已下线并 301 到 /news；/photos 已下线并 302 到 /taste。
 */
const STATIC_PAGES: Array<{ path: string; changefreq: SitemapChangeFreq; priority: number; withLastmod?: boolean }> = [
  { path: '/', changefreq: 'daily', priority: 1, withLastmod: true },
  { path: '/posts', changefreq: 'daily', priority: 0.9, withLastmod: true },
  { path: '/news', changefreq: 'daily', priority: 0.6 },
  { path: '/about', changefreq: 'monthly', priority: 0.7 },
  { path: '/taste', changefreq: 'weekly', priority: 0.7 },
]

function latestDate(posts: PostSummary[]): string | undefined {
  let latest: string | undefined
  for (const post of posts) {
    const candidate = post.updated ?? post.date
    if (candidate && (!latest || candidate > latest)) latest = candidate
  }
  return latest
}

/** Collect every public, indexable URL, grouped into locale-neutral entries with alternates. */
export function collectSitemapEntries(): SitemapEntry[] {
  const byLocale: Record<Locale, PostSummary[]> = {
    en: getAllPostSummaries('en'),
    zh: getAllPostSummaries('zh'),
  }
  const allPosts = [...byLocale.en, ...byLocale.zh]
  const siteLatest = latestDate(allPosts)

  const entries: SitemapEntry[] = STATIC_PAGES.map((page) => ({
    path: page.path,
    locales: [...ORDERED_LOCALES],
    ...(page.withLastmod && siteLatest ? { lastmod: siteLatest } : {}),
    changefreq: page.changefreq,
    priority: page.priority,
  }))

  const slugsByLocale: Record<Locale, Map<string, PostSummary>> = {
    en: new Map(byLocale.en.map((post) => [post.slug, post])),
    zh: new Map(byLocale.zh.map((post) => [post.slug, post])),
  }
  const allSlugs = [...new Set([...slugsByLocale.en.keys(), ...slugsByLocale.zh.keys()])].sort()

  for (const slug of allSlugs) {
    const locales = ORDERED_LOCALES.filter((locale) => slugsByLocale[locale].has(slug))
    const dates = locales
      .map((locale) => {
        const post = slugsByLocale[locale].get(slug)
        return post ? (post.updated ?? post.date) : undefined
      })
      .filter((value): value is string => Boolean(value))
      .sort()
    const lastmod = dates.at(-1)

    entries.push({
      path: '/posts/' + slug,
      locales,
      ...(lastmod ? { lastmod } : {}),
      changefreq: 'monthly',
      priority: 0.8,
    })
  }

  for (const category of CATEGORIES) {
    const lastmod = latestDate(allPosts.filter((post) => post.category === category.name))
    entries.push({
      path: '/categories/' + category.slug,
      locales: [...ORDERED_LOCALES],
      ...(lastmod ? { lastmod } : {}),
      changefreq: 'weekly',
      priority: 0.6,
    })
  }

  return entries
}
