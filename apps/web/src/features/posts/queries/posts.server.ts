import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'
import readingTime from 'reading-time'

import { getCommentCounts } from '@/src/features/engagement/queries'
import { getViewCounts } from '@/src/features/engagement/queries'
import type { Post, PostSummary, PostSummaryWithViews } from '@/src/features/posts/model'
import { isLocale, routing } from '@/i18n/routing'

/**
 * 文章查询模块
 *
 * 负责从本地 `articles` 目录读取 md/mdx 文章，
 * 解析 frontmatter，并合并阅读量与评论数等互动指标。
 */
const postsDirectory = path.join(process.cwd(), 'articles')
const postsRoot = path.resolve(postsDirectory)
const SAFE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const POST_EXTENSIONS = ['.mdx', '.md'] as const

function assertValidLocale(locale: string): void {
  if (typeof locale !== 'string' || !isLocale(locale)) {
    throw new Error(`Invalid locale: ${String(locale)}`)
  }
}

/**
 * 解码并校验调用方传入的 slug，拒绝解码失败及任何非法字符/路径片段。
 */
function parseSafeSlug(slug: string, locale: string): string {
  if (typeof slug !== 'string') {
    throw new Error(`Post not found: ${String(slug)} in locale: ${locale}`)
  }

  let decoded: string
  try {
    decoded = decodeURIComponent(slug)
  } catch {
    throw new Error(`Post not found: ${slug} in locale: ${locale}`)
  }

  const realSlug = decoded.replace(/\.mdx?$/, '')
  if (!SAFE_SLUG_PATTERN.test(realSlug)) {
    throw new Error(`Post not found: ${decoded} in locale: ${locale}`)
  }

  return realSlug
}

/**
 * 解析候选文章路径；必须位于允许的根目录内且以 .md/.mdx 结尾，否则视为不存在。
 */
function resolvePostPath(root: string, realSlug: string, extension: string): string | null {
  const resolvedRoot = path.resolve(root)
  const resolved = path.resolve(resolvedRoot, `${realSlug}${extension}`)
  if (!resolved.startsWith(resolvedRoot + path.sep)) return null
  if (!resolved.endsWith(extension)) return null
  return resolved
}

/**
 * 先查语言目录，再回退根目录；两种扩展名按 .mdx → .md 顺序尝试。
 */
function findPostFile(realSlug: string, locale: string): string {
  const roots = [path.resolve(postsDirectory, locale), postsRoot]

  for (const root of roots) {
    for (const extension of POST_EXTENSIONS) {
      const candidate = resolvePostPath(root, realSlug, extension)
      if (!candidate) continue
      if (fs.existsSync(candidate)) return candidate
    }
  }

  throw new Error(`Post not found: ${realSlug} in locale: ${locale}`)
}

/**
 * 将文章摘要与互动指标合并，并按发布日期倒序输出。
 */
export function composePostsWithMetrics(
  posts: PostSummary[],
  viewCounts: Record<string, number>,
  commentCounts: Record<string, number>,
): PostSummaryWithViews[] {
  return [...posts]
    .sort((post1, post2) => (post1.date > post2.date ? -1 : 1))
    .map((post) => ({
      ...post,
      views: viewCounts[post.slug] || 0,
      comments: commentCounts[post.slug] || 0,
    }))
}

function normalizeDate(value: unknown): string | undefined {
  if (!value) return undefined
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().split('T')[0]
}

/**
 * 获取指定语言下的文章文件名列表。
 * 如果对应语言目录不存在，则回退到文章根目录，兼容旧的非多语言结构。
 */
export function getPostSlugs(locale: string = routing.defaultLocale) {
  assertValidLocale(locale)
  const localeDir = path.join(postsDirectory, locale)

  if (!fs.existsSync(localeDir)) {
    if (!fs.existsSync(postsDirectory)) return []
    return fs.readdirSync(postsDirectory).filter((file) => file.match(/\.mdx?$/))
  }

  return fs.readdirSync(localeDir).filter((file) => file.match(/\.mdx?$/))
}

export function getPostBySlug(slug: string, locale: string, includeContent: false): PostSummary
export function getPostBySlug(slug: string, locale?: string, includeContent?: true): Post
/**
 * 按 slug 读取单篇文章。
 *
 * 读取顺序会优先尝试当前语言目录，再回退到根目录；
 * 同时兼容 `.mdx` 和 `.md` 两种扩展名。
 */
export function getPostBySlug(
  slug: string,
  locale: string = routing.defaultLocale,
  includeContent: boolean = true,
): Post | PostSummary {
  assertValidLocale(locale)
  const realSlug = parseSafeSlug(slug, locale)
  const fullPath = findPostFile(realSlug, locale)

  const fileContents = fs.readFileSync(fullPath, 'utf8')
  const { data, content } = matter(fileContents)
  const stats = readingTime(content)

  // 统一整理 frontmatter，给缺失字段补默认值，方便上层直接消费。
  const postBase = {
    ...data,
    slug: realSlug,
    title: data.title,
    date: normalizeDate(data.date) ?? '',
    summary: data.summary || '',
    readTime: stats,
    tags: data.tags || [],
    author: data.author || 'Max Zhang',
    category: data.category || 'Uncategorized',
    updated: normalizeDate(data.updated),
  }

  if (includeContent) {
    return { ...postBase, content } as Post
  }

  return postBase as PostSummary
}

const SUMMARY_TTL_MS = 5 * 60 * 1000
const WITH_VIEWS_TTL_MS = 60 * 1000

const summaryCache = new Map<string, { at: number; posts: PostSummary[] }>()
const withViewsCache = new Map<string, { at: number; promise: Promise<PostSummaryWithViews[]> }>()

/**
 * 获取指定语言的全部文章摘要（按发布日期倒序，同日按 slug 排序），带进程内 TTL 缓存。
 * sitemap / RSS / 分类页 / 相关推荐共用，避免每次请求重复解析 63 个 MDX。
 */
export function getAllPostSummaries(locale: string = routing.defaultLocale): PostSummary[] {
  const now = Date.now()
  const cached = summaryCache.get(locale)
  if (cached && now - cached.at < SUMMARY_TTL_MS) return cached.posts

  const posts = getPostSlugs(locale)
    .map((slug) => {
      try {
        return getPostBySlug(slug, locale, false)
      } catch (error) {
        console.error(error)
        return null
      }
    })
    .filter((post): post is PostSummary => post !== null)
    .sort((post1, post2) =>
      post1.date === post2.date ? post1.slug.localeCompare(post2.slug) : post1.date > post2.date ? -1 : 1,
    )

  summaryCache.set(locale, { at: now, posts })
  return posts
}

/**
 * 获取文章列表并批量附加阅读量、评论数。
 * 摘要与互动指标都做短 TTL 缓存（60 秒），避免列表页 SSR 每次请求都重复读盘和查库；
 * 构建期/预渲染时可能没有数据库（SQLite 文件不入库），指标查询失败时降级为 0。
 */
export async function getAllPostsWithViews(locale: string = routing.defaultLocale): Promise<PostSummaryWithViews[]> {
  const now = Date.now()
  const cached = withViewsCache.get(locale)
  if (cached && now - cached.at < WITH_VIEWS_TTL_MS) return cached.promise

  const promise = (async () => {
    const posts = getAllPostSummaries(locale)
    const slugsForQuery = posts.map((post) => post.slug)

    let viewCounts: Record<string, number> = {}
    let commentCounts: Record<string, number> = {}
    try {
      ;[viewCounts, commentCounts] = await Promise.all([
        getViewCounts(slugsForQuery, locale),
        getCommentCounts(slugsForQuery),
      ])
    } catch (error) {
      console.warn('Failed to load interaction metrics, fallback to zero:', error)
    }

    return composePostsWithMetrics(posts, viewCounts, commentCounts)
  })()

  withViewsCache.set(locale, { at: now, promise })
  promise.catch(() => withViewsCache.delete(locale))
  return promise
}
