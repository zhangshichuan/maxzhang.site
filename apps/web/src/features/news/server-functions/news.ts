import { createServerFn } from '@tanstack/react-start'
import type { NewsFeed } from '@/src/features/news/model'
import { getHomeNews } from '@/src/features/news/queries/home-news.server'

/** 首页资讯信息流 Server Function；浏览器只拿到 RPC 存根，不接触内网服务地址。 */
export const getHomeNewsFn = createServerFn({ method: 'GET' })
  .validator((data: unknown): { locale: 'en' | 'zh' } => {
    const raw = typeof data === 'object' && data !== null ? (data as { locale?: unknown }).locale : undefined
    return { locale: raw === 'zh' ? 'zh' : 'en' }
  })
  .handler(async ({ data }): Promise<NewsFeed> => getHomeNews(data.locale))
