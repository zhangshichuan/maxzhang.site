import { describe, expect, it } from 'vitest'
import { buildRssXml } from '@/src/features/posts/services/feed'
import {
  absoluteUrl,
  alternateLinks,
  blogPostingJsonLd,
  breadcrumbJsonLd,
  buildSeoHead,
  localizedPath,
  normalizePath,
  privateHead,
  profilePageJsonLd,
  websiteJsonLd,
} from '@/src/i18n/seo'
import { buildSitemapXml } from '@/src/i18n/sitemap'
import { escapeXml } from '@/src/shared/utils/xml'

function findMeta(head: { meta: ReadonlyArray<object> }, key: string, value: string) {
  return head.meta.find((item) => (item as Record<string, unknown>)[key] === value)
}

describe('SEO URL helpers', () => {
  it('normalizes locale-neutral paths', () => {
    expect(normalizePath('/')).toBe('/')
    expect(normalizePath('/posts/')).toBe('/posts')
    expect(normalizePath('posts/foo?q=1#top')).toBe('/posts/foo')
  })

  it('maps en unprefixed and zh under /zh', () => {
    expect(localizedPath('en', '/')).toBe('/')
    expect(localizedPath('zh', '/')).toBe('/zh')
    expect(localizedPath('en', '/posts/foo')).toBe('/posts/foo')
    expect(localizedPath('zh', '/posts/foo')).toBe('/zh/posts/foo')
    expect(absoluteUrl('en', '/')).toBe('https://maxzhang.site/')
    expect(absoluteUrl('zh', '/')).toBe('https://maxzhang.site/zh')
    expect(absoluteUrl('zh', '/about')).toBe('https://maxzhang.site/zh/about')
  })

  it('emits en, zh-CN and x-default alternates', () => {
    expect(alternateLinks('/posts/foo')).toEqual([
      { rel: 'alternate', hrefLang: 'en', href: 'https://maxzhang.site/posts/foo' },
      { rel: 'alternate', hrefLang: 'zh-CN', href: 'https://maxzhang.site/zh/posts/foo' },
      { rel: 'alternate', hrefLang: 'x-default', href: 'https://maxzhang.site/posts/foo' },
    ])
  })
})

describe('buildSeoHead', () => {
  const head = buildSeoHead({
    locale: 'en',
    path: '/posts/foo',
    title: 'Post title — Max Zhang',
    description: 'Post summary',
    type: 'article',
    keywords: ['Agents', 'Eval'],
    publishedTime: '2026-06-01',
    modifiedTime: '2026-06-02',
    author: 'Max Zhang',
    section: 'AI',
    jsonLd: { '@type': 'Thing' },
  })

  it('renders canonical, bilingual alternates and RSS discovery', () => {
    expect(head.links).toEqual([
      { rel: 'canonical', href: 'https://maxzhang.site/posts/foo' },
      { rel: 'alternate', hrefLang: 'en', href: 'https://maxzhang.site/posts/foo' },
      { rel: 'alternate', hrefLang: 'zh-CN', href: 'https://maxzhang.site/zh/posts/foo' },
      { rel: 'alternate', hrefLang: 'x-default', href: 'https://maxzhang.site/posts/foo' },
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: 'Notes — Max Zhang',
        href: 'https://maxzhang.site/rss.xml',
      },
    ])
  })

  it('fills Open Graph, Twitter and article metadata', () => {
    expect(findMeta(head, 'name', 'robots')).toMatchObject({ content: expect.stringContaining('index, follow') })
    expect(findMeta(head, 'property', 'og:type')).toMatchObject({ content: 'article' })
    expect(findMeta(head, 'property', 'og:url')).toMatchObject({ content: 'https://maxzhang.site/posts/foo' })
    expect(findMeta(head, 'property', 'og:locale')).toMatchObject({ content: 'en_US' })
    expect(findMeta(head, 'property', 'og:locale:alternate')).toMatchObject({ content: 'zh_CN' })
    expect(findMeta(head, 'property', 'og:image')).toMatchObject({ content: 'https://maxzhang.site/og-image.png' })
    expect(findMeta(head, 'name', 'twitter:card')).toMatchObject({ content: 'summary_large_image' })
    expect(findMeta(head, 'property', 'article:published_time')).toMatchObject({ content: '2026-06-01' })
    expect(findMeta(head, 'property', 'article:modified_time')).toMatchObject({ content: '2026-06-02' })
    expect(findMeta(head, 'property', 'article:section')).toMatchObject({ content: 'AI' })
    expect(head.meta.filter((item) => 'script:ld+json' in item)).toHaveLength(1)
  })

  it('uses the zh locale card and /zh feed for Chinese pages', () => {
    const zhHead = buildSeoHead({ locale: 'zh', path: '/about', title: '关于', description: '简介' })
    expect(findMeta(zhHead, 'property', 'og:locale')).toMatchObject({ content: 'zh_CN' })
    expect(findMeta(zhHead, 'property', 'og:locale:alternate')).toMatchObject({ content: 'en_US' })
    expect(findMeta(zhHead, 'property', 'og:image')).toMatchObject({
      content: 'https://maxzhang.site/og-image-zh.png',
    })
    expect(zhHead.links.find((link) => link.type === 'application/rss+xml')?.href).toBe(
      'https://maxzhang.site/zh/rss.xml',
    )
    expect(zhHead.links.find((link) => link.rel === 'canonical')?.href).toBe('https://maxzhang.site/zh/about')
  })

  it('keeps private pages noindex without canonical links', () => {
    const head = privateHead('Admin — Max Zhang')
    expect(head.meta).toEqual([{ title: 'Admin — Max Zhang' }, { name: 'robots', content: 'noindex, nofollow' }])
    expect('links' in head).toBe(false)
  })
})

describe('JSON-LD builders', () => {
  it('describes the bilingual website', () => {
    expect(websiteJsonLd('en')).toMatchObject({ '@type': 'WebSite', inLanguage: 'en' })
    expect(websiteJsonLd('zh')).toMatchObject({
      '@type': 'WebSite',
      inLanguage: 'zh-CN',
      url: 'https://maxzhang.site/zh',
    })
  })

  it('builds BlogPosting with date fallback and localized URL', () => {
    const post = {
      slug: 'demo-post',
      title: 'Demo Post',
      summary: 'Summary',
      date: '2026-01-02',
      author: 'Max Zhang',
      tags: ['Agents', 'Eval'],
      category: 'AI',
    }
    expect(blogPostingJsonLd('zh', post)).toMatchObject({
      '@type': 'BlogPosting',
      inLanguage: 'zh-CN',
      datePublished: '2026-01-02',
      dateModified: '2026-01-02',
      url: 'https://maxzhang.site/zh/posts/demo-post',
      keywords: 'Agents, Eval',
    })
    expect(blogPostingJsonLd('en', { ...post, updated: '2026-02-03' })).toMatchObject({
      dateModified: '2026-02-03',
    })
  })

  it('numbers breadcrumb items from one', () => {
    const crumbs = breadcrumbJsonLd('en', [
      { name: 'Home', path: '/' },
      { name: 'Notes', path: '/posts' },
      { name: 'Demo', path: '/posts/demo' },
    ])
    expect(crumbs.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://maxzhang.site/' },
      { '@type': 'ListItem', position: 2, name: 'Notes', item: 'https://maxzhang.site/posts' },
      { '@type': 'ListItem', position: 3, name: 'Demo', item: 'https://maxzhang.site/posts/demo' },
    ])
  })

  it('links profile pages to the Person entity', () => {
    const page = profilePageJsonLd('en', { path: '/about', name: 'About', description: 'Bio' })
    expect(page).toMatchObject({ '@type': 'ProfilePage', inLanguage: 'en' })
    expect(page.mainEntity).toMatchObject({ '@type': 'Person', name: 'Max Zhang' })
  })
})

describe('XML output', () => {
  it('escapes XML special characters', () => {
    expect(escapeXml('<a href="x">Tom & Jerry\'s</a>')).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;',
    )
  })

  it('builds a bilingual sitemap with hreflang alternates', () => {
    const xml = buildSitemapXml([
      { path: '/', locales: ['en', 'zh'], changefreq: 'daily', priority: 1 },
      { path: '/posts/demo', locales: ['en', 'zh'], lastmod: '2026-05-01', changefreq: 'monthly', priority: 0.8 },
      { path: '/en-only', locales: ['en'] },
    ])
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain('<loc>https://maxzhang.site/</loc>')
    expect(xml).toContain('<loc>https://maxzhang.site/zh</loc>')
    expect(xml).toContain('<loc>https://maxzhang.site/posts/demo</loc>')
    expect(xml).toContain('<loc>https://maxzhang.site/zh/posts/demo</loc>')
    expect(xml).toContain('<lastmod>2026-05-01</lastmod>')
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="zh-CN" href="https://maxzhang.site/zh/posts/demo"/>')
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="x-default" href="https://maxzhang.site/posts/demo"/>')
    expect(xml).not.toContain('hreflang="zh-CN" href="https://maxzhang.site/zh/en-only"')
  })

  it('builds an RSS feed newest first with escaped fields', () => {
    const xml = buildRssXml({
      locale: 'en',
      title: 'Notes <Max Zhang>',
      description: 'Notes & updates',
      items: [
        {
          slug: 'older',
          title: 'Older & wiser',
          summary: 'Summary <one>',
          date: '2026-01-02',
          tags: ['Agents'],
          category: 'AI',
        },
        {
          slug: 'newer',
          title: 'Newer',
          summary: 'Summary two',
          date: '2026-03-04',
          tags: ['Eval', 'RAG'],
          category: 'Backend',
        },
      ],
    })
    expect(xml).toContain('<title>Notes &lt;Max Zhang&gt;</title>')
    expect(xml).toContain('<description>Notes &amp; updates</description>')
    expect(xml).toContain('<language>en</language>')
    expect(xml).toContain('<atom:link href="https://maxzhang.site/rss.xml" rel="self" type="application/rss+xml"/>')
    expect(xml).toContain('<lastBuildDate>Wed, 04 Mar 2026 00:00:00 GMT</lastBuildDate>')
    expect(xml.indexOf('https://maxzhang.site/posts/newer')).toBeLessThan(
      xml.indexOf('https://maxzhang.site/posts/older'),
    )
    expect(xml).toContain('<title>Older &amp; wiser</title>')
    expect(xml).toContain('<description>Summary &lt;one&gt;</description>')
    expect(xml).toContain('<category>Eval</category>')
    expect(xml).toContain('<category>RAG</category>')
    expect(xml).toContain('<pubDate>Fri, 02 Jan 2026 00:00:00 GMT</pubDate>')
  })

  it('uses the zh-CN language and /zh links in the Chinese feed', () => {
    const xml = buildRssXml({
      locale: 'zh',
      title: '笔记',
      description: '简介',
      items: [
        {
          slug: 'demo',
          title: '示例',
          summary: '摘要',
          date: '2026-01-02',
          tags: [],
          category: 'AI',
        },
      ],
    })
    expect(xml).toContain('<language>zh-CN</language>')
    expect(xml).toContain('<atom:link href="https://maxzhang.site/zh/rss.xml"')
    expect(xml).toContain('<link>https://maxzhang.site/zh/posts/demo</link>')
  })
})
