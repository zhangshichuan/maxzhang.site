import type { PostSummary } from '@/src/features/posts/model'
import { CATEGORIES, getCategoryBySlug, type CategoryMeta } from '@/src/features/posts/model/categories'
import { getAllPostSummaries } from './posts.server'

export interface CategoryPageData {
  category: CategoryMeta
  posts: PostSummary[]
  counts: Record<string, number>
}

/** Load one category hub page: the category meta, its posts and per-category counts. */
export function loadCategoryPage(slug: string, locale: string): CategoryPageData {
  const category = getCategoryBySlug(slug)
  if (!category) throw new Error('Category not found: ' + slug)

  const all = getAllPostSummaries(locale)
  const counts: Record<string, number> = {}
  for (const item of CATEGORIES) counts[item.name] = 0
  for (const post of all) {
    if (post.category in counts) counts[post.category] += 1
  }

  return {
    category,
    posts: all.filter((post) => post.category === category.name),
    counts,
  }
}
