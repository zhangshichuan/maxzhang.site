import { getCommentCount } from '@/src/features/engagement/queries'
import { selectRelatedPosts } from '../model/related'
import { getAllPostSummaries, getPostBySlug } from './posts.server'

/**
 * 文章详情页数据。
 *
 * 评论数在预渲染/构建期可能因数据库不可用而降级为 0，客户端评论区挂载后会通过 Server Function 拉取真实数据。
 * related 由标签重合度与同分类相似度实时选出（不额外读盘，复用摘要缓存）。
 */
export async function loadPostPage(slug: string, locale: string) {
  const post = getPostBySlug(slug, locale)
  let commentCount = 0

  try {
    commentCount = await getCommentCount(post.slug)
  } catch (error) {
    console.warn('Failed to load comment count, fallback to zero:', error)
  }

  const related = selectRelatedPosts(post, getAllPostSummaries(locale), 4)

  return { post, commentCount, related }
}
