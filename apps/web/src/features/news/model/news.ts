export const NEWS_CATEGORIES = ['models', 'tools', 'embodied', 'industry'] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]

export type NewsLocale = 'en' | 'zh'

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
  lastUpdated: string | null
  /** 上游资讯服务是否可用；空列表但 available 为 true 表示服务正常、暂无条目。 */
  available: boolean
}

export function emptyNewsFeed(): NewsFeed {
  return { items: [], lastUpdated: null, available: false }
}

export function isNewsCategory(value: unknown): value is NewsCategory {
  return typeof value === 'string' && (NEWS_CATEGORIES as readonly string[]).includes(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// eslint-disable-next-line no-control-regex -- 需要过滤 C0/C1 控制符与 Unicode 双向格式字符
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

function safeIsoString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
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
    lastUpdated: safeIsoString(payload.lastUpdated),
    available: true,
  }
}
