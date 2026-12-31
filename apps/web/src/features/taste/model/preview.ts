import type { Locale } from '@/i18n/routing'
import { localized, primaryStill, type TasteWork } from './taste'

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
  /** Empty when a screen work has neither a legacy cover nor a lead still yet. */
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
    const title = localized(work.title, locale)
    const meta =
      work.kind === 'music'
        ? localized(work.artist, locale) + ' · ' + work.year
        : work.kind === 'screen'
          ? localized(work.creator, locale) + ' · ' + work.year
          : localized(work.author, locale) + ' · ' + work.year
    let cover = ''
    let coverAlt = title
    if (work.kind === 'screen') {
      // The homepage mat is portrait (4 / 5.35, object-fit: contain), so an
      // existing cover keeps the fit; a lead still is only the fallback.
      if (work.cover) {
        cover = work.cover
        coverAlt = localized(work.coverAlt ?? work.title, locale)
      } else {
        const still = primaryStill(work)
        if (still) {
          cover = still.src
          coverAlt = localized(still.alt, locale)
        }
      }
    } else {
      cover = work.cover
      coverAlt = localized(work.coverAlt, locale)
    }
    return {
      slug: work.slug,
      kind: work.kind,
      title,
      meta,
      cover,
      coverAlt,
    }
  })
}
