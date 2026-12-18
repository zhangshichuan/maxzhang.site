export const NEWS_CATEGORIES = ['models', 'tools', 'embodied', 'industry'] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]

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

function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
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
export function normalizeNewsFeed(payload: unknown, limit = 48): NewsFeed {
  if (!isRecord(payload) || !Array.isArray(payload.items)) return emptyNewsFeed()

  const maxItems = Math.min(Math.max(Math.trunc(limit) || 48, 1), 100)
  const seen = new Set<string>()
  const items: NewsItem[] = []

  for (const raw of payload.items) {
    if (!isRecord(raw)) continue
    const title = typeof raw.title === 'string' ? raw.title.trim() : ''
    const url = safeHttpUrl(raw.url)
    const publishedAt = safeIsoString(raw.publishedAt)
    if (!title || !url || !publishedAt) continue

    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : url
    if (seen.has(id)) continue
    seen.add(id)

    const source = typeof raw.source === 'string' && raw.source.trim() ? raw.source.trim() : new URL(url).hostname
    const summary = typeof raw.summary === 'string' ? raw.summary.trim() : ''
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
