import {
  emptyNewsFeed,
  emptyNewsTakesResult,
  normalizeNewsFeed,
  normalizeTakesResponse,
  type NewsFeed,
  type NewsLocale,
  type NewsTakesResult,
} from '@/src/features/news/model'

export const HOME_NEWS_LIMIT = 30
export const HOME_NEWS_TIMEOUT_MS = 4500
export const HOME_NEWS_MAX_BYTES = 512 * 1024
export const NEWS_TAKES_TIMEOUT_MS = 90_000
export const NEWS_TAKES_MAX_BYTES = 256 * 1024
const DEFAULT_NEWS_BASE_URL = 'http://localhost:9002'

async function readLimitedText(response: Response, maxBytes: number): Promise<string | null> {
  if (!response.body) {
    const text = await response.text()
    return new TextEncoder().encode(text).byteLength > maxBytes ? null : text
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let total = 0
  let text = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    text += decoder.decode()
    return text
  } finally {
    reader.releaseLock()
  }
}

/**
 * 读取首页 AI 资讯信息流。
 *
 * 资讯服务只在内网暴露；这里做短超时与响应体上限兜底，上游不可用时返回 available=false，
 * 首页仍然渲染 Hero，不因资讯服务故障而失败。
 */
export async function getHomeNews(locale: NewsLocale = 'en'): Promise<NewsFeed> {
  const baseUrl = (process.env.NEWS_BASE_URL ?? DEFAULT_NEWS_BASE_URL).trim().replace(/\/+$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), HOME_NEWS_TIMEOUT_MS)
  try {
    const response = await fetch(`${baseUrl}/api/news?limit=${HOME_NEWS_LIMIT}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!response.ok) return emptyNewsFeed()
    const text = await readLimitedText(response, HOME_NEWS_MAX_BYTES)
    if (text === null) return emptyNewsFeed()
    const payload: unknown = JSON.parse(text)
    return normalizeNewsFeed(payload, HOME_NEWS_LIMIT, locale)
  } catch {
    return emptyNewsFeed()
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 按需请资讯服务读原文并生成两位嘉宾的点评。
 *
 * 生成需要抓取原文并调用模型，耗时明显长于列表请求；这里给足超时并限制响应体上限。
 * 原文不可用单独标记为 failure=article，其他失败标记为 failed，并把上游的安全失败状态
 * （daily_limit、takes_disabled、not_found 或 502 的 reason）透传为诊断字段；任何失败
 * 都不抛错，由界面保留按钮并提示对应重试文案。
 */
export async function requestNewsTakes(id: string, locale: NewsLocale = 'en'): Promise<NewsTakesResult> {
  const itemId = id.trim()
  if (!itemId || itemId.length > 200) return emptyNewsTakesResult('failed')
  const baseUrl = (process.env.NEWS_BASE_URL ?? DEFAULT_NEWS_BASE_URL).trim().replace(/\/+$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), NEWS_TAKES_TIMEOUT_MS)
  try {
    const response = await fetch(`${baseUrl}/api/news/takes`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: itemId }),
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!response.ok) {
      const text = await readLimitedText(response, 4096)
      let error = ''
      let upstreamReason: string | undefined
      if (text !== null) {
        try {
          const payload: unknown = JSON.parse(text)
          if (typeof payload === 'object' && payload !== null && !Array.isArray(payload)) {
            const record = payload as { error?: unknown; reason?: unknown }
            if (typeof record.error === 'string') error = record.error
            if (typeof record.reason === 'string') upstreamReason = record.reason
          }
        } catch {
          error = ''
        }
      }
      if (error === 'article unavailable') return emptyNewsTakesResult('article')
      let failureReason: string | undefined
      if (error === 'daily limit reached') failureReason = 'daily_limit'
      else if (error === 'takes disabled') failureReason = 'takes_disabled'
      else if (error === 'not found') failureReason = 'not_found'
      else if (error === 'takes failed' && upstreamReason !== undefined) {
        failureReason = upstreamReason.slice(0, 1200)
      } else if (response.status === 429) failureReason = 'daily_limit'
      else if (response.status === 503) failureReason = 'takes_disabled'
      else if (response.status === 404) failureReason = 'not_found'
      return emptyNewsTakesResult('failed', failureReason)
    }
    const text = await readLimitedText(response, NEWS_TAKES_MAX_BYTES)
    if (text === null) return emptyNewsTakesResult('failed')
    const takes = normalizeTakesResponse(JSON.parse(text), locale)
    if (takes.length !== 2) return emptyNewsTakesResult('failed')
    return { takes, failure: null }
  } catch {
    return emptyNewsTakesResult('failed')
  } finally {
    clearTimeout(timer)
  }
}
