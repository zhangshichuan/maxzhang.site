/**
 * 首页精选与文章相关推荐的纯函数选择器（无 IO，便于单测）。
 */
interface DatedSlug {
  slug: string
  date: string
}

interface RelatedSeed extends DatedSlug {
  category: string
  tags: string[]
}

function normalize(value: string): string {
  return value.trim().toLowerCase()
}

function newerFirst(a: DatedSlug, b: DatedSlug): number {
  if (a.date === b.date) return a.slug.localeCompare(b.slug)
  return a.date > b.date ? -1 : 1
}

/**
 * 相关文章：共享标签权重更高（×3），同分类次之（×2）；不足时用其余较新的文章补齐。
 */
export function selectRelatedPosts<T extends RelatedSeed>(
  current: RelatedSeed,
  candidates: readonly T[],
  limit = 4,
): T[] {
  const currentTags = new Set(current.tags.map(normalize))
  const scored = candidates
    .filter((post) => post.slug !== current.slug)
    .map((post) => {
      const shared = post.tags.reduce((count, tag) => count + (currentTags.has(normalize(tag)) ? 1 : 0), 0)
      const sameCategory = post.category === current.category ? 1 : 0
      return { post, score: shared * 3 + sameCategory * 2 }
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || newerFirst(a.post, b.post))

  const picked: T[] = scored.slice(0, limit).map((entry) => entry.post)
  const seen = new Set<string>([current.slug, ...picked.map((post) => post.slug)])

  if (picked.length < limit) {
    const rest = candidates
      .filter((post) => !seen.has(post.slug))
      .slice()
      .sort(newerFirst)
    for (const post of rest) {
      if (picked.length >= limit) break
      picked.push(post)
      seen.add(post.slug)
    }
  }

  return picked
}

/**
 * 首页精选：按给定 slug 顺序取文章，缺失的自动跳过，数量不足时用最新文章补齐。
 */
export function selectFeaturedPosts<T extends { slug: string; date: string }>(
  all: readonly T[],
  slugs: readonly string[],
  limit = 8,
): T[] {
  const bySlug = new Map(all.map((post) => [post.slug, post]))
  const picked: T[] = []
  const seen = new Set<string>()

  for (const slug of slugs) {
    const post = bySlug.get(slug)
    if (post && !seen.has(slug) && picked.length < limit) {
      picked.push(post)
      seen.add(slug)
    }
  }

  if (picked.length < limit) {
    const rest = all
      .filter((post) => !seen.has(post.slug))
      .slice()
      .sort(newerFirst)
    for (const post of rest) {
      if (picked.length >= limit) break
      picked.push(post)
      seen.add(post.slug)
    }
  }

  return picked
}
