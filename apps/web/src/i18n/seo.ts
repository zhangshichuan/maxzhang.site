import type * as React from 'react'
import type { Locale } from '@/i18n/routing'
import { localizePath } from '@/i18n/routing'
import { getMessage } from './messages'

/**
 * SEO / 国际化站点元数据。
 *
 * 纯函数模块，服务端渲染与客户端导航共用同一份配置：canonical、hreflang、
 * Open Graph、Twitter Card 与 JSON-LD 都从 URL 与 messages 目录推导，
 * 页面路由只需要提供当前 locale、内部路径与标题/描述。
 */
export const SITE_URL = 'https://maxzhang.site'
export const SITE_NAME = 'Max Zhang'
export const AUTHOR_GITHUB = 'https://github.com/zhangshichuan'
export const AUTHOR_EMAIL = 'zsc.guru@qq.com'
/** Public profiles that identify the same person (extend when more profiles exist). */
export const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/maxzhang1010/'
export const AUTHOR_X = 'https://x.com/maxzhang1010'
export const AUTHOR_SAME_AS = [AUTHOR_GITHUB, AUTHOR_LINKEDIN, AUTHOR_X]
/** Topics the author writes about; helps search engines and LLMs disambiguate the Person entity. */
export const PERSON_KNOWS_ABOUT = [
  'AI product management',
  'Large language model evaluation',
  'Multi-agent systems',
  'Retrieval-augmented generation (RAG)',
  'Model Context Protocol (MCP)',
  'Agent2Agent (A2A) protocol',
  'Prompt engineering',
  'Context engineering',
]

/** BCP-47 语言标记：用于 html lang、hreflang 与 JSON-LD inLanguage。 */
export const HTML_LANG: Record<Locale, string> = { en: 'en', zh: 'zh-CN' }
/** hreflang 属性值（与 HTML lang 使用同一套标记）。 */
export const HREFLANG: Record<Locale, string> = HTML_LANG
/** Open Graph locale 约定格式（language_TERRITORY）。 */
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', zh: 'zh_CN' }

/** hreflang 输出顺序：默认语言在前，保持一致。 */
export const ORDERED_LOCALES: Locale[] = ['en', 'zh']

const SCHEMA_CONTEXT = 'https://schema.org'

export interface SeoImage {
  url: string
  width?: number
  height?: number
  alt?: string
}

export const OG_IMAGE: Record<Locale, SeoImage> = {
  en: {
    url: '/og-image.png',
    width: 1200,
    height: 630,
    alt: 'Max Zhang — Product Manager & Full-Stack Engineer, Chengdu',
  },
  zh: {
    url: '/og-image-zh.png',
    width: 1200,
    height: 630,
    alt: 'Max Zhang — Product Manager & Full-Stack Engineer · 成都',
  },
}

export type SeoMeta =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }
  | { 'script:ld+json': Record<string, unknown> }

export interface SeoLink {
  rel: string
  href: string
  hrefLang?: string
  type?: string
  title?: string
  sizes?: string
}

export type JsonLdObject = Record<string, unknown>

export interface SeoHeadOptions {
  locale: Locale
  /** Locale-neutral internal path, e.g. /, /posts, /posts/slug. */
  path: string
  title: string
  description: string
  type?: 'website' | 'article' | 'profile'
  keywords?: string[]
  /** Pass null to omit the social image, or a custom image to override the default card. */
  image?: SeoImage | null
  robots?: string
  publishedTime?: string
  modifiedTime?: string
  author?: string
  section?: string
  jsonLd?: JsonLdObject | JsonLdObject[]
  /** Pass null to omit the canonical link (e.g. for noindex pages). */
  canonical?: string | null
  alternates?: boolean
  feed?: boolean
}

type HeadMeta = React.JSX.IntrinsicElements['meta']
type HeadLink = React.JSX.IntrinsicElements['link']

export interface SeoHeadResult {
  meta: HeadMeta[]
  links: HeadLink[]
}

const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

/** Normalize a locale-neutral path: leading slash, no trailing slash, no query/hash. */
export function normalizePath(path: string): string {
  const [withoutQuery = '/'] = path.trim().split(/[?#]/)
  const withSlash = withoutQuery.startsWith('/') ? withoutQuery : '/' + withoutQuery
  if (withSlash === '/') return '/'
  return withSlash.replace(/\/+$/, '') || '/'
}

/** Turn an internal path into the public path for a locale (en unprefixed, zh under /zh). */
export function localizedPath(locale: Locale, path: string): string {
  const internal = normalizePath(path)
  const localized = localizePath(internal, locale)
  return localized === '/' ? '/' : localized
}

/** Absolute URL for an internal path in the given locale. */
export function absoluteUrl(locale: Locale, path: string): string {
  return SITE_URL + localizedPath(locale, path)
}

/** Absolute URL for an image path; external URLs are returned untouched. */
export function absoluteAssetUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url
  return SITE_URL + (url.startsWith('/') ? '' : '/') + url
}

/** hreflang cluster for a locale-neutral path: en, zh-CN and x-default (English). */
export function alternateLinks(path: string): SeoLink[] {
  const internal = normalizePath(path)
  return [
    ...ORDERED_LOCALES.map((locale) => ({
      rel: 'alternate',
      hrefLang: HREFLANG[locale],
      href: absoluteUrl(locale, internal),
    })),
    { rel: 'alternate', hrefLang: 'x-default', href: absoluteUrl('en', internal) },
  ]
}

/** Locale-aware RSS feed path, e.g. /rss.xml and /zh/rss.xml. */
export function feedPath(locale: Locale): string {
  return localizedPath(locale, '/rss.xml')
}

export function feedUrl(locale: Locale): string {
  return SITE_URL + feedPath(locale)
}

export function feedTitle(locale: Locale): string {
  return getMessage(locale, 'PostsPage.meta.title') ?? SITE_NAME + ' — Notes'
}

/** Build the full document head (meta + links) for a public page. */
export function buildSeoHead(options: SeoHeadOptions): SeoHeadResult {
  const { locale, title, description } = options
  const internal = normalizePath(options.path)
  const url = absoluteUrl(locale, internal)
  const type = options.type ?? 'website'
  const image = options.image === null ? undefined : (options.image ?? OG_IMAGE[locale])
  const canonical = options.canonical === null ? undefined : (options.canonical ?? url)
  const other: Locale = locale === 'zh' ? 'en' : 'zh'
  const imageUrl = image ? absoluteAssetUrl(image.url) : ''
  const imageAlt = image?.alt ?? title
  const jsonLd = options.jsonLd ? (Array.isArray(options.jsonLd) ? options.jsonLd : [options.jsonLd]) : []

  const meta: SeoMeta[] = [
    { title },
    { name: 'description', content: description },
    ...(options.keywords?.length ? [{ name: 'keywords', content: options.keywords.join(', ') }] : []),
    { name: 'robots', content: options.robots ?? INDEX_ROBOTS },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:type', content: type },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    ...(canonical ? [{ property: 'og:url', content: canonical }] : []),
    { property: 'og:locale', content: OG_LOCALE[locale] },
    { property: 'og:locale:alternate', content: OG_LOCALE[other] },
    ...(image
      ? [
          { property: 'og:image', content: imageUrl },
          ...(image.width ? [{ property: 'og:image:width', content: String(image.width) }] : []),
          ...(image.height ? [{ property: 'og:image:height', content: String(image.height) }] : []),
          { property: 'og:image:alt', content: imageAlt },
        ]
      : []),
    ...(type === 'article'
      ? [
          ...(options.publishedTime ? [{ property: 'article:published_time', content: options.publishedTime }] : []),
          ...(options.modifiedTime ? [{ property: 'article:modified_time', content: options.modifiedTime }] : []),
          ...(options.author ? [{ property: 'article:author', content: options.author }] : []),
          ...(options.section ? [{ property: 'article:section', content: options.section }] : []),
        ]
      : []),
    { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...(image
      ? [
          { name: 'twitter:image', content: imageUrl },
          { name: 'twitter:image:alt', content: imageAlt },
        ]
      : []),
    ...jsonLd.map((entry) => ({ 'script:ld+json': entry })),
  ]

  const links: SeoLink[] = []
  if (canonical) links.push({ rel: 'canonical', href: canonical })
  if (options.alternates !== false) links.push(...alternateLinks(internal))
  if (options.feed !== false) {
    links.push({ rel: 'alternate', type: 'application/rss+xml', title: feedTitle(locale), href: feedUrl(locale) })
  }

  // TanStack Router's head type reuses React's intrinsic meta/link props even though it
  // serializes JSON-LD entries ({ 'script:ld+json': ... }) from the same array.
  return { meta: meta as unknown as HeadMeta[], links: links as unknown as HeadLink[] }
}

/** Build the head for a page whose title/description live under a message namespace. */
export interface PageSeoOptions extends Omit<SeoHeadOptions, 'locale' | 'path' | 'title' | 'description'> {
  locale: Locale
  path: string
  /** Message namespace carrying meta.title and meta.description, e.g. PostsPage. */
  namespace: string
}

export function pageSeoHead(options: PageSeoOptions): SeoHeadResult {
  const { locale, path, namespace, ...rest } = options
  const title = getMessage(locale, namespace + '.meta.title') ?? SITE_NAME
  const description = getMessage(locale, namespace + '.meta.description') ?? ''
  return buildSeoHead({ locale, path, title, description, ...rest })
}

/** Minimal head for private or utility pages: title plus noindex. */
export function privateHead(title: string): { meta: HeadMeta[] } {
  return { meta: [{ title }, { name: 'robots', content: 'noindex, nofollow' }] }
}

function personNode(locale: Locale): JsonLdObject {
  return {
    '@type': 'Person',
    name: SITE_NAME,
    url: absoluteUrl(locale, '/about'),
    jobTitle: getMessage(locale, 'Common.rail.subRole') ?? 'Product Manager & Full-Stack Engineer',
    sameAs: [...AUTHOR_SAME_AS],
  }
}

export function personJsonLd(locale: Locale): JsonLdObject {
  return {
    '@context': SCHEMA_CONTEXT,
    ...personNode(locale),
    description: getMessage(locale, 'AboutPage.meta.description'),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chengdu',
      addressRegion: 'Sichuan',
      addressCountry: 'CN',
    },
    knowsLanguage: ['zh-CN', 'en'],
    knowsAbout: [...PERSON_KNOWS_ABOUT],
    email: 'mailto:' + AUTHOR_EMAIL,
  }
}

export function websiteJsonLd(locale: Locale): JsonLdObject {
  const home = absoluteUrl(locale, '/')
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    '@id': home + '#website',
    name: getMessage(locale, 'HomePage.meta.title') ?? SITE_NAME,
    url: home,
    description: getMessage(locale, 'HomePage.meta.description'),
    inLanguage: HTML_LANG[locale],
    author: personNode(locale),
    publisher: personNode(locale),
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: absoluteUrl(locale, '/posts') + '?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export interface WebPageInput {
  path: string
  name: string
  description: string
  type?: 'WebPage' | 'CollectionPage' | 'ProfilePage'
}

export function webPageJsonLd(locale: Locale, input: WebPageInput): JsonLdObject {
  const url = absoluteUrl(locale, input.path)
  const type = input.type ?? 'WebPage'
  const anchor = type === 'ProfilePage' ? 'profile' : type === 'CollectionPage' ? 'collection' : 'webpage'
  const page: JsonLdObject = {
    '@context': SCHEMA_CONTEXT,
    '@type': type,
    '@id': url + '#' + anchor,
    url,
    name: input.name,
    description: input.description,
    inLanguage: HTML_LANG[locale],
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: absoluteUrl(locale, '/'),
    },
  }

  if (type === 'ProfilePage') {
    page.mainEntity = personNode(locale)
    page.about = personNode(locale)
  }

  return page
}

export function collectionPageJsonLd(locale: Locale, input: Omit<WebPageInput, 'type'>): JsonLdObject {
  return webPageJsonLd(locale, { ...input, type: 'CollectionPage' })
}

export function profilePageJsonLd(locale: Locale, input: Omit<WebPageInput, 'type'>): JsonLdObject {
  return webPageJsonLd(locale, { ...input, type: 'ProfilePage' })
}

export interface BreadcrumbItem {
  name: string
  path: string
}

export function breadcrumbJsonLd(locale: Locale, items: BreadcrumbItem[]): JsonLdObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(locale, item.path),
    })),
  }
}

export interface ItemListEntry {
  name: string
  path: string
}

/** Ordered list of items (e.g. notes inside a category hub) as schema.org ItemList. */
export function itemListJsonLd(locale: Locale, items: ItemListEntry[], name?: string): JsonLdObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'ItemList',
    ...(name ? { name } : {}),
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(locale, item.path),
    })),
  }
}

export interface BlogPostingInput {
  slug: string
  title: string
  summary: string
  date: string
  updated?: string
  author: string
  tags: string[]
  category: string
}

export function blogPostingJsonLd(locale: Locale, post: BlogPostingInput): JsonLdObject {
  const url = absoluteUrl(locale, '/posts/' + post.slug)
  const image = OG_IMAGE[locale]
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BlogPosting',
    '@id': url + '#article',
    headline: post.title,
    description: post.summary,
    inLanguage: HTML_LANG[locale],
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: {
      '@type': 'Person',
      name: post.author,
      url: absoluteUrl(locale, '/about'),
      sameAs: [...AUTHOR_SAME_AS],
    },
    publisher: personNode(locale),
    isPartOf: {
      '@type': 'Blog',
      '@id': absoluteUrl(locale, '/posts'),
      name: getMessage(locale, 'PostsPage.meta.title') ?? SITE_NAME,
    },
    image: {
      '@type': 'ImageObject',
      url: absoluteAssetUrl(image.url),
      width: image.width,
      height: image.height,
    },
    keywords: post.tags.join(', '),
    articleSection: post.category,
  }
}
