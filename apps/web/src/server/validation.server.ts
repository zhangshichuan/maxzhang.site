import { isLocale, type Locale } from '@/i18n/routing'
import { CATEGORIES } from '@/src/features/posts/model/categories'
import { TASTE_WORKS } from '@/src/features/taste/data/works'
import { MAX_QUOTE_LENGTH } from '@/src/features/engagement/model/comment'
import { engagementRules, isValidFingerprint } from '@/src/features/engagement/services/comment-validation'

/**
 * Server Function 输入校验
 *
 * 纯手写运行时校验器：不依赖请求上下文、不引入第三方校验库。
 * Server Function 的 `.validator` 统一调用这里的解析器，非法输入直接抛错；
 * 空内容 trim、友好错误等业务语义仍留在 service 层。
 */

/** 与 comment-validation 的 MAX_QUOTE_CONTEXT_LENGTH 保持一致。 */
export const MAX_QUOTE_CONTEXT_LENGTH = 64
/** 引用锚点的最大结束偏移，与 comment-validation 的 normalizeQuoteAnchor 一致。 */
export const MAX_QUOTE_ANCHOR_END = 2_000_000

const ARTICLE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ARTICLE_SLUG_SUFFIX_PATTERN = /\.mdx?$/
const CAST_MEMBER_PATTERN = /^[A-Za-z0-9_-]{1,128}$/
const TASTE_PREFIX = 'taste:'
const CATEGORY_SLUGS: readonly string[] = CATEGORIES.map((category) => category.slug)

/** 是否为普通对象：非 null、非数组的 object。 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 要求输入是普通对象，否则抛错。 */
export function requirePlainObject(value: unknown, message = 'Invalid input'): Record<string, unknown> {
  if (!isPlainObject(value)) throw new Error(message)
  return value
}

/** 要求值为 string，且长度不超过 maxLength（保留原文，不 trim）。 */
export function parseBoundedString(value: unknown, name: string, maxLength: number): string {
  if (typeof value !== 'string' || value.length > maxLength) throw new Error(`Invalid ${name}`)
  return value
}

/** 要求值严格等于给定枚举中的某一项（区分大小写、不 trim）。 */
export function parseEnum<T extends string>(value: unknown, allowed: readonly T[], name: string): T {
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    throw new Error(`Invalid ${name}`)
  }
  return value as T
}

/**
 * 可选字段：值为 undefined 视为未提供并返回 undefined；
 * 其它值（包括 null）交给 parse 校验，非法照常抛错。
 */
export function parseOptional<T>(value: unknown, parse: (value: unknown) => T): T | undefined {
  return value === undefined ? undefined : parse(value)
}

/**
 * 解码并校验文章 slug：
 * decodeURIComponent（捕获 URIError）→ 去掉可选 .md / .mdx 后缀 → 白名单字符集。
 * 拒绝路径分隔符、反斜杠、点号、百分号残留、空字节、大写、空串与绝对路径。
 */
export function decodeArticleSlug(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Invalid slug')

  let decoded: string
  try {
    decoded = decodeURIComponent(value)
  } catch {
    throw new Error('Invalid slug')
  }

  const slug = decoded.replace(ARTICLE_SLUG_SUFFIX_PATTERN, '')
  if (!ARTICLE_SLUG_PATTERN.test(slug)) throw new Error('Invalid slug')
  return slug
}

/** 文章 slug（接受合法 URL 编码；返回解码并去掉 .md / .mdx 后缀后的 slug）。 */
export function parseArticleSlug(value: unknown): string {
  return decodeArticleSlug(value)
}

/** 语言标识：仅接受 'zh' | 'en'。 */
export function parseLocale(value: unknown): Locale {
  if (typeof value !== 'string' || !isLocale(value)) throw new Error('Invalid locale')
  return value
}

/** taste 作品 slug：必须精确命中 TASTE_WORKS 中的某个 slug。 */
export function parseTasteWorkSlug(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Invalid slug')
  const work = TASTE_WORKS.find((item) => item.slug === value)
  if (!work) throw new Error('Invalid slug')
  return work.slug
}

/**
 * 评论线程 slug：普通文章 slug，或 `taste:<work>` / `taste:<work>:cast:<member>`。
 * taste 线程必须能在 TASTE_WORKS 中找到对应作品；cast 线程还要求作品是 screen
 * 且 member 命中该作品的 cast，member 本身须匹配 [A-Za-z0-9_-]{1,128}。
 */
export function parseCommentThreadSlug(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Invalid slug')
  if (!value.startsWith(TASTE_PREFIX)) return parseArticleSlug(value)

  const parts = value.slice(TASTE_PREFIX.length).split(':')
  if (parts.length === 1) {
    const workSlug = parts[0]
    if (!TASTE_WORKS.some((work) => work.slug === workSlug)) throw new Error('Invalid slug')
    return value
  }

  if (parts.length === 3 && parts[1] === 'cast') {
    const workSlug = parts[0]
    const memberId = parts[2]
    if (!CAST_MEMBER_PATTERN.test(memberId)) throw new Error('Invalid slug')
    const work = TASTE_WORKS.find((item) => item.slug === workSlug)
    if (!work || work.kind !== 'screen') throw new Error('Invalid slug')
    if (!work.cast.some((member) => member.id === memberId)) throw new Error('Invalid slug')
    return value
  }

  throw new Error('Invalid slug')
}

/** 匿名指纹：委托给 rate-limit 子任务的 isValidFingerprint。 */
export function parseFingerprint(value: unknown): string {
  if (!isValidFingerprint(value)) throw new Error('Invalid fingerprint')
  return value
}

/** 分类 slug：必须是四个分类之一（严格大小写、不 trim）。 */
export function parseCategory(value: unknown): string {
  return parseEnum(value, CATEGORY_SLUGS, 'category')
}

/** 正整数：整数、> 0 且为安全整数，否则抛出 `Invalid <name>`。 */
export function parsePositiveInteger(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`Invalid ${name}`)
  }
  return value
}

/** `getAiReplyStatus` 输入：{ commentId: 正整数 }。 */
export function parseAiReplyStatusInput(data: unknown): { commentId: number } {
  const obj = requirePlainObject(data)
  return { commentId: parsePositiveInteger(obj.commentId, 'commentId') }
}

/** 仅含 locale 的输入（如文章列表、taste 索引）。 */
export function parseLocaleInput(data: unknown): { locale: Locale } {
  const obj = requirePlainObject(data)
  return { locale: parseLocale(obj.locale) }
}

/**
 * 首页资讯输入：保持 getHomeNewsFn 的归一化语义——从不抛错，
 * 仅当 data 为对象且 locale === 'zh' 时返回 zh，其它一切情况回退 en。
 */
export function parseHomeNewsInput(data: unknown): { locale: 'en' | 'zh' } {
  const locale = isPlainObject(data) ? data.locale : undefined
  return { locale: locale === 'zh' ? 'zh' : 'en' }
}

/** 文章详情输入：{ slug, locale }。 */
export function parsePostSlugInput(data: unknown): { slug: string; locale: Locale } {
  const obj = requirePlainObject(data)
  return { slug: parseArticleSlug(obj.slug), locale: parseLocale(obj.locale) }
}

/** 分类聚合页输入：{ category, locale }。 */
export function parseCategoryPageInput(data: unknown): { category: string; locale: Locale } {
  const obj = requirePlainObject(data)
  return { category: parseCategory(obj.category), locale: parseLocale(obj.locale) }
}

/** taste 作品页输入：{ slug, locale }。 */
export function parseTasteWorkInput(data: unknown): { slug: string; locale: Locale } {
  const obj = requirePlainObject(data)
  return { slug: parseTasteWorkSlug(obj.slug), locale: parseLocale(obj.locale) }
}

/** 评论列表 / 计数输入：{ slug }。 */
export function parseCommentSlugInput(data: unknown): { slug: string } {
  const obj = requirePlainObject(data)
  return { slug: parseCommentThreadSlug(obj.slug) }
}

/** 剩余评论配额输入：{ slug, fingerprint }。 */
export function parseRemainingCommentsInput(data: unknown): { slug: string; fingerprint: string } {
  const obj = requirePlainObject(data)
  return { slug: parseCommentThreadSlug(obj.slug), fingerprint: parseFingerprint(obj.fingerprint) }
}

/** 浏览计数输入：{ slug, locale, fingerprint }。 */
export function parseIncrementViewInput(data: unknown): { slug: string; locale: Locale; fingerprint: string } {
  const obj = requirePlainObject(data)
  return {
    slug: parseArticleSlug(obj.slug),
    locale: parseLocale(obj.locale),
    fingerprint: parseFingerprint(obj.fingerprint),
  }
}

/** 注册指纹输入：{ fingerprint, locale }。 */
export function parseRegisterFingerprintInput(data: unknown): { fingerprint: string; locale: Locale } {
  const obj = requirePlainObject(data)
  return { fingerprint: parseFingerprint(obj.fingerprint), locale: parseLocale(obj.locale) }
}

/** 新增评论的已校验输入；未提供的可选字段不会出现在返回对象上。 */
export interface AddCommentInput {
  slug: string
  content: string
  fingerprint: string
  parentId?: number
  quote?: string
  locale?: Locale
  quoteStart?: number
  quoteEnd?: number
  quotePrefix?: string
  quoteSuffix?: string
}

function parseQuoteAnchor(obj: Record<string, unknown>): { quoteStart?: number; quoteEnd?: number } {
  const start = obj.quoteStart
  const end = obj.quoteEnd
  if (start === undefined && end === undefined) return {}
  if (typeof start !== 'number' || typeof end !== 'number') throw new Error('Invalid quote anchor')
  if (!Number.isInteger(start) || !Number.isInteger(end)) throw new Error('Invalid quote anchor')
  if (start < 0 || end <= start || end > MAX_QUOTE_ANCHOR_END) throw new Error('Invalid quote anchor')
  return { quoteStart: start, quoteEnd: end }
}

/**
 * 新增评论输入。
 *
 * content 保留原文不 trim，空串 / 纯空白通过校验，由 service 层返回
 * 'Comment cannot be empty'。未提供的可选字段不会以 undefined 形式挂到结果上。
 */
export function parseAddCommentInput(data: unknown): AddCommentInput {
  const obj = requirePlainObject(data)

  const slug = parseCommentThreadSlug(obj.slug)
  const content = parseBoundedString(obj.content, 'comment content', engagementRules.maxCommentLength)
  const fingerprint = parseFingerprint(obj.fingerprint)
  const parentId = parseOptional(obj.parentId, (value) => parsePositiveInteger(value, 'parentId'))
  const quote = parseOptional(obj.quote, (value) => parseBoundedString(value, 'quote', MAX_QUOTE_LENGTH))
  const locale = parseOptional(obj.locale, parseLocale)
  const anchor = parseQuoteAnchor(obj)
  const quotePrefix = parseOptional(obj.quotePrefix, (value) =>
    parseBoundedString(value, 'quote prefix', MAX_QUOTE_CONTEXT_LENGTH),
  )
  const quoteSuffix = parseOptional(obj.quoteSuffix, (value) =>
    parseBoundedString(value, 'quote suffix', MAX_QUOTE_CONTEXT_LENGTH),
  )

  return {
    slug,
    content,
    fingerprint,
    ...(parentId !== undefined ? { parentId } : {}),
    ...(quote !== undefined ? { quote } : {}),
    ...(locale !== undefined ? { locale } : {}),
    ...anchor,
    ...(quotePrefix !== undefined ? { quotePrefix } : {}),
    ...(quoteSuffix !== undefined ? { quoteSuffix } : {}),
  }
}
