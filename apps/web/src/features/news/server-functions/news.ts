import { createServerFn } from '@tanstack/react-start'
import type { NewsFeed } from '@/src/features/news/model'
import { getHomeNews } from '@/src/features/news/queries/home-news.server'
import { parseHomeNewsInput } from '@/src/server/validation.server'

/** 资讯数据 Server Function；浏览器只拿到 RPC 存根，不接触内网服务地址。 */
export const getHomeNewsFn = createServerFn({ method: 'GET' })
  .validator(parseHomeNewsInput)
  .handler(async ({ data }): Promise<NewsFeed> => getHomeNews(data.locale))
