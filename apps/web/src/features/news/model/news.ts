export const NEWS_CATEGORIES = ['models', 'tools', 'embodied', 'industry'] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]

export type NewsLocale = 'en' | 'zh'

export const NEWS_DIGEST_VERSION = 2
export const NEWS_DIGEST_LIMIT = 7

export interface NewsDigestSource {
  name: string
  /** Outlet origin (scheme + host); empty when no valid http(s) origin exists. */
  url: string
}

export interface NewsDigestSection {
  heading: string
  paragraphs: string[]
}

export interface NewsDigest {
  date: string
  title: string
  lead: string[]
  sections: NewsDigestSection[]
  itemCount: number
  sources: NewsDigestSource[]
}

export interface NewsItem {
  id: string
  title: string
  url: string
  source: string
  category: NewsCategory
  summary: string
  publishedAt: string
  language: string
}

export interface NewsFeed {
  items: NewsItem[]
  digests: NewsDigest[]
  lastUpdated: string | null
  /** 上游资讯服务是否可用；列表为空但 available 为 true 表示服务正常、暂无内容。 */
  available: boolean
}

export function emptyNewsFeed(): NewsFeed {
  return { items: [], digests: [], lastUpdated: null, available: false }
}

export function isNewsCategory(value: unknown): value is NewsCategory {
  return typeof value === 'string' && (NEWS_CATEGORIES as readonly string[]).includes(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// oxlint-disable-next-line no-control-regex -- 需要过滤 C0/C1 控制符与 Unicode 双向格式字符
const UNSAFE_TEXT = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.replace(UNSAFE_TEXT, ' ').replace(/\s+/g, ' ').trim() : ''
}

function clip(value: string, maxLength: number): string {
  return value.length > maxLength ? `${value.slice(0, maxLength)}…` : value
}

function isPrivateIPv4(host: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host)
  if (!match) return false
  const first = Number(match[1])
  const second = Number(match[2])
  return (
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    (first === 100 && second >= 64 && second <= 127) ||
    first >= 224
  )
}

function isPrivateHostname(hostname: string): boolean {
  const raw = hostname.toLowerCase().replace(/\.$/, '')
  if (raw === 'localhost' || raw.endsWith('.localhost') || raw.endsWith('.local')) return true
  const host = raw.replace(/^\[/, '').replace(/\]$/, '')
  if (host.includes(':')) {
    return (
      host === '::1' ||
      host === '::' ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:') ||
      host.startsWith('::ffff:')
    )
  }
  return isPrivateIPv4(host)
}

function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (url.username || url.password) return null
    if (isPrivateHostname(url.hostname)) return null
    url.hash = ''
    return url.toString()
  } catch {
    return null
  }
}

function safeOriginUrl(value: unknown): string {
  const safe = safeHttpUrl(value)
  if (!safe) return ''
  return new URL(safe).origin + '/'
}

function safeIsoString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function validDigestDate(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const date = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const parsed = new Date(date + 'T00:00:00Z')
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return null
  return date
}

function cleanParagraphList(value: unknown, maxCount: number): string[] {
  if (!Array.isArray(value)) return []
  const paragraphs: string[] = []
  for (const raw of value) {
    if (paragraphs.length >= maxCount) break
    const paragraph = clip(cleanString(raw), 4000)
    if (paragraph) paragraphs.push(paragraph)
  }
  return paragraphs
}

function normalizeDigestSources(value: unknown): NewsDigestSource[] {
  if (!Array.isArray(value)) return []
  const sources: NewsDigestSource[] = []
  const seen = new Set<string>()
  for (const raw of value) {
    if (sources.length >= 24) break
    if (!isRecord(raw)) continue
    const name = clip(cleanString(raw.name), 120)
    if (!name) continue
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    sources.push({ name, url: safeOriginUrl(raw.url) })
  }
  return sources
}

function normalizeDigestSections(value: unknown, locale: NewsLocale): NewsDigestSection[] {
  if (!Array.isArray(value)) return []
  const sections: NewsDigestSection[] = []
  for (const raw of value) {
    if (sections.length >= 6) break
    if (!isRecord(raw)) continue
    const heading = clip(cleanString(locale === 'zh' ? raw.headingZh : raw.headingEn), 80)
    const paragraphs = cleanParagraphList(locale === 'zh' ? raw.paragraphsZh : raw.paragraphsEn, 4)
    if (!heading || paragraphs.length === 0) continue
    sections.push({ heading, paragraphs })
  }
  return sections
}

/**
 * 归一化上游 /api/news 响应里的日报列表。
 *
 * 只接受 version 2、合法 CST 日期、导语与主题小节、条目数完整的条目，按日期倒序保留最近 7 篇；
 * 导语最多 2 段、小节 1–6 个、每节段落最多 4 段，数据源链接只保留 http(s) 来源站 origin，
 * 异常结构一律跳过。
 */
export function normalizeNewsDigests(value: unknown, locale: NewsLocale = 'en'): NewsDigest[] {
  if (!Array.isArray(value)) return []
  const digests: NewsDigest[] = []
  const seen = new Set<string>()
  let scanned = 0
  for (const raw of value) {
    if (scanned >= 30) break
    scanned += 1
    if (!isRecord(raw) || raw.version !== NEWS_DIGEST_VERSION) continue
    const date = validDigestDate(raw.date)
    if (!date || seen.has(date)) continue
    const title = clip(cleanString(locale === 'zh' ? raw.titleZh : raw.titleEn), 120)
    const lead = cleanParagraphList(locale === 'zh' ? raw.leadZh : raw.leadEn, 2)
    const sections = normalizeDigestSections(raw.sections, locale)
    const itemCount =
      typeof raw.itemCount === 'number' && Number.isInteger(raw.itemCount) && raw.itemCount > 0 ? raw.itemCount : 0
    if (!title || lead.length === 0 || sections.length === 0 || itemCount === 0) continue
    seen.add(date)
    digests.push({ date, title, lead, sections, itemCount, sources: normalizeDigestSources(raw.sources) })
  }
  digests.sort((a, b) => b.date.localeCompare(a.date))
  return digests.slice(0, NEWS_DIGEST_LIMIT)
}

/**
 * 归一化上游 /api/news 响应。
 *
 * 上游是自建内网服务，但这里仍按不可信输入处理：只保留 http(s) 链接、合法日期与已知分类，
 * 排序后按上限截断，避免异常响应破坏首页渲染。
 */
export function normalizeNewsFeed(payload: unknown, limit = 48, locale: NewsLocale = 'en'): NewsFeed {
  if (!isRecord(payload) || !Array.isArray(payload.items)) return emptyNewsFeed()

  const maxItems = Math.min(Math.max(Math.trunc(limit) || 48, 1), 100)
  const seen = new Set<string>()
  const items: NewsItem[] = []

  let scanned = 0
  for (const raw of payload.items) {
    if (scanned >= 500) break
    scanned += 1
    if (!isRecord(raw)) continue
    const rawTitle = cleanString(raw.title)
    const titleZh = cleanString(raw.titleZh)
    const titleEn = cleanString(raw.titleEn)
    const title = clip(locale === 'zh' ? titleZh || rawTitle : titleEn || rawTitle, 300)
    const url = safeHttpUrl(raw.url)
    const publishedAt = safeIsoString(raw.publishedAt)
    if (!title || !url || !publishedAt) continue

    const id = clip(typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : url, 200)
    if (seen.has(id)) continue
    seen.add(id)

    const source = clip(
      typeof raw.source === 'string' && raw.source.trim() ? raw.source.trim() : new URL(url).hostname,
      120,
    )
    const rawSummary = cleanString(raw.summary)
    const summary = clip(
      locale === 'zh' ? cleanString(raw.summaryZh) || rawSummary : cleanString(raw.summaryEn) || rawSummary,
      600,
    )
    const language = raw.language === 'zh' ? 'zh' : 'en'
    items.push({
      id,
      title,
      url,
      source,
      category: isNewsCategory(raw.category) ? raw.category : 'industry',
      summary,
      publishedAt,
      language,
    })
  }

  items.sort((a, b) => {
    const diff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
    return diff !== 0 ? diff : a.id.localeCompare(b.id)
  })

  return {
    items: items.slice(0, maxItems),
    digests: normalizeNewsDigests(payload.digests, locale),
    lastUpdated: safeIsoString(payload.lastUpdated),
    available: true,
  }
}
