import { emptyNewsFeed, normalizeNewsFeed, type NewsFeed } from '@/src/features/news/model'

export const HOME_NEWS_LIMIT = 30
export const HOME_NEWS_TIMEOUT_MS = 4500
const DEFAULT_NEWS_BASE_URL = 'http://localhost:9002'

/**
 * 读取首页 AI 资讯信息流。
 *
 * 资讯服务只在内网暴露；这里做短超时兜底，上游不可用时返回 available=false，
 * 首页仍然渲染 Hero，不因资讯服务故障而失败。
 */
export async function getHomeNews(): Promise<NewsFeed> {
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
    const payload: unknown = await response.json()
    return normalizeNewsFeed(payload, HOME_NEWS_LIMIT)
  } catch {
    return emptyNewsFeed()
  } finally {
    clearTimeout(timer)
  }
}
