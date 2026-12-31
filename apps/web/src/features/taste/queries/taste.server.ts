import { getCommentCount, getCommentCounts } from '@/src/features/engagement/queries'
import type { Locale } from '@/i18n/routing'
import { TASTE_WORKS } from '../data/works'
import {
  tasteCastCommentSlug,
  tasteCommentSlug,
  tasteNeighbors,
  tasteWingLabel,
  type TasteNeighbor,
  type TasteWork,
} from '../model'

export interface TasteIndexData {
  works: TasteWork[]
  /** Comment totals keyed by the raw work slug (not the namespaced comment slug). */
  commentCounts: Record<string, number>
}

export interface TasteWorkPageData {
  work: TasteWork
  label: string
  commentCount: number
  prev: TasteNeighbor | null
  next: TasteNeighbor | null
}

/** A work's own thread plus one thread per cast member for screen works. */
function commentSlugsFor(work: TasteWork): string[] {
  const slugs = [tasteCommentSlug(work.slug)]
  if (work.kind === 'screen') {
    for (const member of work.cast) slugs.push(tasteCastCommentSlug(work.slug, member.id))
  }
  return slugs
}

/**
 * The archive index: curated works plus comment totals from the shared
 * Comment table. Comment counts degrade to zero when SQLite is unavailable
 * (for example while prerendering), and the client comment section hydrates
 * its own live count on mount.
 */
export async function loadTasteIndex(): Promise<TasteIndexData> {
  let counts: Record<string, number> = {}
  try {
    counts = await getCommentCounts(TASTE_WORKS.flatMap(commentSlugsFor))
  } catch (error) {
    console.warn('Failed to load taste comment counts, fallback to zero:', error)
  }

  const commentCounts: Record<string, number> = {}
  for (const work of TASTE_WORKS) {
    commentCounts[work.slug] = commentSlugsFor(work).reduce((total, slug) => total + (counts[slug] ?? 0), 0)
  }

  return { works: TASTE_WORKS, commentCounts }
}

/** One work with its comment total and the previous/next works in the same category. */
export async function loadTasteWork(slug: string, locale: Locale): Promise<TasteWorkPageData | null> {
  const work = TASTE_WORKS.find((item) => item.slug === slug)
  if (!work) return null

  let commentCount = 0
  try {
    commentCount = await getCommentCount(tasteCommentSlug(work.slug))
  } catch (error) {
    console.warn('Failed to load taste comment count, fallback to zero:', error)
  }

  const { prev, next } = tasteNeighbors(work.slug, TASTE_WORKS, locale)
  return { work, label: tasteWingLabel(work, TASTE_WORKS), commentCount, prev, next }
}
