import type { Locale } from '@/i18n/routing'
import { localized, type TasteWork } from './taste'

/** Five works spanning album, screen and book for the homepage shelf. */
export const COLLECTION_PREVIEW_SLUGS = [
  'hei-se-liu-ding',
  'robot-dreams',
  'fellowship-of-the-ring',
  'huo-zhe',
  'data-intensive-applications',
] as const

export interface CollectionPreviewItem {
  slug: string
  kind: TasteWork['kind']
  title: string
  meta: string
  cover: string
  coverAlt: string
}

export function selectCollectionPreview(works: readonly TasteWork[], locale: Locale): CollectionPreviewItem[] {
  const bySlug = new Map(works.map((work) => [work.slug, work]))
  const picked: TasteWork[] = []
  for (const slug of COLLECTION_PREVIEW_SLUGS) {
    const work = bySlug.get(slug)
    if (work) picked.push(work)
  }
  for (const work of works) {
    if (picked.length >= COLLECTION_PREVIEW_SLUGS.length) break
    if (!picked.some((item) => item.slug === work.slug)) picked.push(work)
  }
  return picked.map((work) => {
    const meta =
      work.kind === 'music'
        ? localized(work.artist, locale) + ' · ' + work.year
        : work.kind === 'screen'
          ? localized(work.creator, locale) + ' · ' + work.year
          : localized(work.author, locale) + ' · ' + work.year
    return {
      slug: work.slug,
      kind: work.kind,
      title: localized(work.title, locale),
      meta,
      cover: work.cover,
      coverAlt: localized(work.coverAlt, locale),
    }
  })
}
