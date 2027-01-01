import { createServerFn } from '@tanstack/react-start'
import { getAllPostSummaries } from '@/src/features/posts/queries/posts.server'
import { selectFeaturedPosts } from '@/src/features/posts/model/related'
import { parseLocaleInput } from '@/src/server/validation.server'
import { FEATURED_LIMIT, FEATURED_POST_SLUGS } from '../model/featured'

/** 首页精选文章（只返回摘要，不查互动指标，避免首页依赖数据库）。 */
export const getFeaturedPostsFn = createServerFn({ method: 'GET' })
  .validator(parseLocaleInput)
  .handler(({ data }) => selectFeaturedPosts(getAllPostSummaries(data.locale), FEATURED_POST_SLUGS, FEATURED_LIMIT))
