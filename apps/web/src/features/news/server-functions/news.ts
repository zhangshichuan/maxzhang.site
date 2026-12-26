import { createServerFn } from '@tanstack/react-start'
import type { NewsFeed, NewsTake } from '@/src/features/news/model'
import { getHomeNews, requestNewsTakes } from '@/src/features/news/queries/home-news.server'

/** 首页资讯信息流 Server Function；浏览器只拿到 RPC 存根，不接触内网服务地址。 */
export const getHomeNewsFn = createServerFn({ method: 'GET' })
  .validator((data: unknown): { locale: 'en' | 'zh' } => {
    const raw = typeof data === 'object' && data !== null ? (data as { locale?: unknown }).locale : undefined
    return { locale: raw === 'zh' ? 'zh' : 'en' }
  })
  .handler(async ({ data }): Promise<NewsFeed> => getHomeNews(data.locale))

/** 按需生成一条资讯的两位嘉宾点评；浏览器不接触内网服务地址，失败返回空数组。 */
export const generateNewsTakesFn = createServerFn({ method: 'POST' })
  .validator((data: unknown): { id: string; locale: 'en' | 'zh' } => {
    const record = typeof data === 'object' && data !== null ? (data as { id?: unknown; locale?: unknown }) : {}
    const id = typeof record.id === 'string' ? record.id.trim().slice(0, 200) : ''
    return { id, locale: record.locale === 'zh' ? 'zh' : 'en' }
  })
  .handler(async ({ data }): Promise<NewsTake[]> => {
    if (!data.id) return []
    return requestNewsTakes(data.id, data.locale)
  })
