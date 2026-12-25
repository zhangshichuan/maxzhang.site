import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('@/src/features/engagement/queries', () => ({
  getCommentCounts: vi.fn(async () => ({})),
  getViewCounts: vi.fn(async () => ({})),
}))

import { FEATURED_LIMIT, FEATURED_POST_SLUGS } from '@/src/features/home/model/featured'
import {
  CATEGORIES,
  CATEGORY_NAMES,
  categoryDescription,
  categorySlug,
  categoryTitle,
  getCategoryBySlug,
  isCategoryName,
} from '@/src/features/posts/model/categories'
import { selectFeaturedPosts, selectRelatedPosts } from '@/src/features/posts/model/related'
import { blogPostingJsonLd, itemListJsonLd, personJsonLd } from '@/src/i18n/seo'

const here = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(here, '../..')
const articlesDir = path.join(webRoot, 'articles')

type PostsServer = typeof import('@/src/features/posts/queries/posts.server')
type SitemapServer = typeof import('@/src/features/posts/queries/sitemap.server')
type LlmsService = typeof import('@/src/features/posts/services/llms')

function readFrontmatter(locale: 'en' | 'zh') {
  const dir = path.join(articlesDir, locale)
  const files = fs.readdirSync(dir).filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
  return files.map((file) => {
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
    return { file, slug: file.replace(/\.mdx?$/, ''), data }
  })
}

const enPosts = readFrontmatter('en')
const zhPosts = readFrontmatter('zh')
const enSlugs = enPosts.map((post) => post.slug).sort()
const zhSlugs = zhPosts.map((post) => post.slug).sort()

describe('article corpus', () => {
  it('keeps English and Chinese slug sets aligned', () => {
    expect(enSlugs.length).toBeGreaterThan(0)
    expect(enSlugs).toEqual(zhSlugs)
  })

  it('gives every article complete frontmatter with a known category', () => {
    for (const post of [...enPosts, ...zhPosts]) {
      expect(post.data.title, post.file).toBeTruthy()
      expect(post.data.summary, post.file).toBeTypeOf('string')
      expect(post.data.date, post.file).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(post.data.author, post.file).toBeTruthy()
      expect(Array.isArray(post.data.tags), post.file).toBe(true)
      expect(CATEGORY_NAMES, post.file).toContain(post.data.category)
    }
  })
})

describe('category metadata and selectors', () => {
  it('maps each frontmatter category to a unique slug with bilingual copy', () => {
    expect(CATEGORY_NAMES).toEqual(['AI', 'Backend', 'Frontend', 'DevOps'])
    const slugs = CATEGORIES.map((category) => category.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const category of CATEGORIES) {
      expect(category.slug).toMatch(/^[a-z-]+$/)
      expect(categoryTitle(category, 'en')).toBeTruthy()
      expect(categoryTitle(category, 'zh')).toBeTruthy()
      expect(categoryDescription(category, 'en').length).toBeGreaterThan(20)
      expect(categoryDescription(category, 'zh').length).toBeGreaterThan(10)
      expect(categorySlug(category.name)).toBe(category.slug)
      expect(isCategoryName(category.name)).toBe(true)
    }
    expect(categorySlug('AI')).toBe('ai')
    expect(categorySlug('Unknown')).toBeUndefined()
    expect(isCategoryName('Unknown')).toBe(false)
    expect(getCategoryBySlug('backend')).toMatchObject({ name: 'Backend' })
    expect(getCategoryBySlug('nope')).toBeUndefined()
  })

  it('ranks related posts by shared tags, then category, then recency', () => {
    const current = { slug: 'current', category: 'AI', tags: ['MCP', 'RAG'], date: '2026-01-10' }
    const candidates = [
      { slug: 'tagged', category: 'Backend', tags: ['mcp'], date: '2024-01-01' },
      { slug: 'same-cat', category: 'AI', tags: [], date: '2026-01-09' },
      { slug: 'unrelated-new', category: 'Frontend', tags: ['CSS'], date: '2026-01-08' },
      { slug: 'unrelated-old', category: 'DevOps', tags: ['Docker'], date: '2024-01-01' },
    ]
    const picked = selectRelatedPosts(current, candidates, 4)
    expect(picked.map((post) => post.slug)).toEqual(['tagged', 'same-cat', 'unrelated-new', 'unrelated-old'])
    expect(selectRelatedPosts(current, candidates, 2).map((post) => post.slug)).toEqual(['tagged', 'same-cat'])
    expect(selectRelatedPosts(current, [current], 4)).toEqual([])
  })

  it('keeps curated featured order and fills missing slots with newer posts', () => {
    const all = [
      { slug: 'a', date: '2026-01-01' },
      { slug: 'b', date: '2026-03-01' },
      { slug: 'c', date: '2026-02-01' },
    ]
    expect(selectFeaturedPosts(all, ['a', 'missing'], 2).map((post) => post.slug)).toEqual(['a', 'b'])
    expect(selectFeaturedPosts(all, ['c', 'a'], 3).map((post) => post.slug)).toEqual(['c', 'a', 'b'])
  })
})

describe('site SEO surfaces', () => {
  let postsServer: PostsServer
  let sitemapServer: SitemapServer
  let llms: LlmsService
  let previousCwd: string

  beforeAll(async () => {
    previousCwd = process.cwd()
    process.chdir(webRoot)
    postsServer = await import('@/src/features/posts/queries/posts.server')
    sitemapServer = await import('@/src/features/posts/queries/sitemap.server')
    llms = await import('@/src/features/posts/services/llms')
  })

  afterAll(() => {
    process.chdir(previousCwd)
  })

  it('uses only existing slugs for the curated homepage list', () => {
    expect(FEATURED_POST_SLUGS.length).toBe(FEATURED_LIMIT)
    for (const slug of FEATURED_POST_SLUGS) {
      expect(enSlugs).toContain(slug)
      expect(zhSlugs).toContain(slug)
    }
    const en = postsServer.getAllPostSummaries('en')
    expect(en).toHaveLength(enSlugs.length)
    expect(FEATURED_POST_SLUGS).toContain('ai-product-manager-role-guide')
    expect(FEATURED_POST_SLUGS).toContain('ai-large-model-fundamentals-guide')
    const featured = selectFeaturedPosts(en, FEATURED_POST_SLUGS, FEATURED_LIMIT)
    expect(featured.map((post) => post.slug)).toEqual([...FEATURED_POST_SLUGS])
  })

  it('keeps thin pages out of the sitemap and adds category hubs', () => {
    const entries = sitemapServer.collectSitemapEntries()
    const paths = entries.map((entry) => entry.path)
    expect(paths).not.toContain('/photos')
    expect(paths).not.toContain('/chat')

    for (const required of ['/', '/posts', '/news', '/about', '/taste']) {
      const entry = entries.find((item) => item.path === required)
      expect(entry, required).toBeDefined()
      expect(entry?.locales).toEqual(['en', 'zh'])
    }
    for (const dated of ['/', '/posts']) {
      const entry = entries.find((item) => item.path === dated)
      expect(entry?.lastmod, dated).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }

    for (const category of CATEGORIES) {
      const entry = entries.find((item) => item.path === '/categories/' + category.slug)
      expect(entry, category.slug).toBeDefined()
      expect(entry?.locales).toEqual(['en', 'zh'])
      expect(entry?.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }

    for (const slug of enSlugs) {
      const entry = entries.find((item) => item.path === '/posts/' + slug)
      expect(entry, slug).toBeDefined()
      expect(entry?.locales).toEqual(['en', 'zh'])
      expect(entry?.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }

    expect(entries).toHaveLength(5 + enSlugs.length + CATEGORIES.length)
    expect(entries.every((entry) => entry.locales.every((locale) => locale === 'en' || locale === 'zh'))).toBe(true)
  })

  it('builds llms.txt with core pages and every note in both languages', () => {
    const text = llms.buildLlmsTxt()
    expect(text.startsWith('# Max Zhang')).toBe(true)
    expect(text).toContain('## Core pages')
    expect(text).toContain('https://maxzhang.site/about')
    expect(text).toContain('https://maxzhang.site/zh/about')
    expect(text).toContain('https://maxzhang.site/news')
    expect(text).toContain('https://maxzhang.site/zh/news')
    expect(text).toContain('## Notes (English)')
    expect(text).toContain('## 笔记（中文）')
    expect(text).toContain('https://maxzhang.site/sitemap.xml')

    for (const slug of enSlugs) expect(text).toContain('https://maxzhang.site/posts/' + slug + ')')
    for (const slug of zhSlugs) expect(text).toContain('https://maxzhang.site/zh/posts/' + slug + ')')

    const bulletPosts = text.split('\n').filter((line) => line.startsWith('- [') && /\/posts\//.test(line))
    expect(bulletPosts).toHaveLength(enSlugs.length + zhSlugs.length)
    expect(text).toContain('### 后端 (')
    expect(text).toContain('### DevOps (')
  })

  it('publishes robots.txt allowing search and AI crawlers while keeping private routes blocked', () => {
    const robots = fs.readFileSync(path.join(webRoot, 'public/robots.txt'), 'utf8')
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /')
    expect(robots).toContain('Disallow: /admin')
    expect(robots).toContain('Disallow: /api/')
    expect(robots).toContain('Sitemap: https://maxzhang.site/sitemap.xml')

    for (const bot of [
      'Google-Extended',
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'Claude-SearchBot',
      'Claude-User',
      'PerplexityBot',
      'Perplexity-User',
    ]) {
      expect(robots).toContain('User-agent: ' + bot)
    }

    const groups = robots.split(/\n\s*\n/).filter((group) => group.includes('User-agent: OAI-SearchBot'))
    expect(groups).toHaveLength(1)
    expect(groups[0]).toContain('Allow: /')
    expect(groups[0]).toContain('Disallow: /admin')
    expect(groups[0]).toContain('Disallow: /zh/search')
  })

  it('ships the IndexNow key file at the site root', () => {
    const key = 'd444456d0936129de6918c661b04876b'
    const body = fs.readFileSync(path.join(webRoot, 'public', key + '.txt'), 'utf8').trim()
    expect(body).toBe(key)
  })
})

describe('entity JSON-LD', () => {
  it('describes the author with knowsAbout, email and profile links', () => {
    const person = personJsonLd('en')
    expect(person).toMatchObject({
      '@type': 'Person',
      name: 'Max Zhang',
      email: 'mailto:zsc.guru@qq.com',
      sameAs: [
        'https://github.com/zhangshichuan',
        'https://www.linkedin.com/in/maxzhang1010/',
        'https://x.com/maxzhang1010',
      ],
    })
    expect(person.knowsAbout).toContain('Retrieval-augmented generation (RAG)')
    expect(person.knowsAbout).toContain('Model Context Protocol (MCP)')
  })

  it('links article authors to the same person entity', () => {
    const jsonLd = blogPostingJsonLd('en', {
      slug: 'demo',
      title: 'Demo',
      summary: 'Summary',
      date: '2026-01-02',
      author: 'Max Zhang',
      tags: ['Agents'],
      category: 'AI',
    })
    expect(jsonLd.author).toEqual({
      '@type': 'Person',
      name: 'Max Zhang',
      url: 'https://maxzhang.site/about',
      sameAs: [
        'https://github.com/zhangshichuan',
        'https://www.linkedin.com/in/maxzhang1010/',
        'https://x.com/maxzhang1010',
      ],
    })
  })

  it('builds localized ItemList entries with positions', () => {
    const list = itemListJsonLd(
      'zh',
      [
        { name: 'A', path: '/posts/a' },
        { name: 'B', path: '/posts/b' },
      ],
      'AI',
    )
    expect(list).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'AI',
      numberOfItems: 2,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'A', url: 'https://maxzhang.site/zh/posts/a' },
        { '@type': 'ListItem', position: 2, name: 'B', url: 'https://maxzhang.site/zh/posts/b' },
      ],
    })
  })
})
