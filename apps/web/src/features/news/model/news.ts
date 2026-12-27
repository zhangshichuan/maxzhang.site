import { getGuest, isGuestId, type GuestId } from '@/src/shared/guests'

export const NEWS_CATEGORIES = ['models', 'tools', 'embodied', 'industry'] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]

export type NewsLocale = 'en' | 'zh'

export const NEWS_TAKES_VERSION = 4

export interface NewsTake {
  guestId: GuestId
  thesis: string
}

export type NewsTakesFailure = 'article' | 'failed'

export interface NewsTakesResult {
  takes: NewsTake[]
  failure: NewsTakesFailure | null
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
  /** 两位不同领域嘉宾的视角；缺失或不合法时为空数组。 */
  takes: NewsTake[]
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

export function emptyNewsTakesResult(failure: NewsTakesFailure | null = null): NewsTakesResult {
  return { takes: [], failure }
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

function safeIsoString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const TAKE_LIMITS = {
  zh: { min: 180, max: 340 },
  en: { min: 400, max: 1100 },
} as const

function runeLength(value: string): number {
  return Array.from(value).length
}

function isSingleSentence(value: string, locale: NewsLocale): boolean {
  if (locale === 'zh') {
    const trimmed = value.replace(/[。！？.!?]+$/u, '')
    return trimmed.length > 0 && !/[。！？\n\r]/u.test(trimmed)
  }
  if (/[\n\r]/.test(value)) return false
  const endings = value.match(/[.!?](?:\s|$)/g)
  return (endings?.length ?? 0) <= 1
}

/** 归一化两位嘉宾的单句点评；只接受 takesVersion 4 的完整结果。 */
export function normalizeTakes(value: unknown, version: unknown, locale: NewsLocale): NewsTake[] {
  if (version !== NEWS_TAKES_VERSION || !Array.isArray(value)) return []
  const limits = TAKE_LIMITS[locale]
  const thesisKey = locale === 'zh' ? 'thesisZh' : 'thesisEn'
  const seen = new Set<GuestId>()
  const takes: NewsTake[] = []
  for (const raw of value) {
    if (takes.length >= 2) break
    if (!isRecord(raw)) continue
    const guestId = typeof raw.guestId === 'string' ? raw.guestId.trim() : ''
    if (!isGuestId(guestId) || seen.has(guestId)) continue
    const thesis = cleanString(raw[thesisKey])
    if (!thesis || !isSingleSentence(thesis, locale)) continue
    const length = runeLength(thesis)
    if (length < limits.min || length > limits.max) continue
    seen.add(guestId)
    takes.push({ guestId, thesis })
  }
  if (takes.length !== 2) return []
  if (getGuest(takes[0].guestId).field.en === getGuest(takes[1].guestId).field.en) return []
  if (takes[0].thesis === takes[1].thesis) return []
  return takes
}

/** 归一化按需点评接口响应；旧版本或结构异常返回空数组。 */
export function normalizeTakesResponse(payload: unknown, locale: NewsLocale): NewsTake[] {
  if (!isRecord(payload)) return []
  return normalizeTakes(payload.takes, payload.takesVersion, locale)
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
      takes: normalizeTakes(raw.takes, raw.takesVersion, locale),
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
