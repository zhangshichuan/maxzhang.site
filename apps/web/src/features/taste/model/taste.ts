import type { Locale } from '@/i18n/routing'

export type TasteKind = 'music' | 'screen' | 'book'
export type ScreenFormat = 'film' | 'series'

export interface LocalizedText {
  zh: string
  en: string
}

export interface TasteWorkBase {
  slug: string
  kind: TasteKind
  title: LocalizedText
  year: number
  /** Official synopsis or catalogue introduction. */
  note: LocalizedText
  tags: LocalizedText[]
}

/** Cover artwork for records and books. Screen works are shown through lead stills. */
export interface TasteCover {
  cover: string
  coverAlt: LocalizedText
  coverCredit: string
}

export interface TasteTrack {
  id: string
  title: LocalizedText
  trackNo: number
  durationSeconds: number
  /** Public path to the short audio preview clip. */
  preview?: string
  lyric?: LocalizedText
}

/** A record: one album on the shelf. Its songs live in `tracks`. */
export interface TasteAlbum extends TasteWorkBase, TasteCover {
  kind: 'music'
  artist: LocalizedText
  genre: LocalizedText
  tracks: TasteTrack[]
}

/**
 * One in-scene still of a screen lead. Stills live at
 * `/media/taste/<slug>/<leadId>-still-<n>.jpg`, distinct from the legacy cast
 * portrait filenames (`<memberId>-<n>.jpg`) kept on disk.
 */
export interface TasteStill {
  src: string
  alt: LocalizedText
  credit: string
}

/**
 * A lead character of a screen work, with 0..n stills picked by the curator.
 * A lead id reuses the original cast member id when one exists so the
 * historical comment thread (`taste:<slug>:cast:<leadId>`) stays reachable.
 */
export interface TasteLead {
  id: string
  character: LocalizedText
  actor?: LocalizedText
  stills: TasteStill[]
}

/** Legacy cast data, kept until the cleanup issue; no longer rendered. */
export interface TasteCastPhoto {
  src: string
  alt: LocalizedText
  credit: string
}

export interface TasteCastMember {
  id: string
  name: LocalizedText
  latinName: string
  /** Character name, shown as "as <role>". */
  role: string
  photos: TasteCastPhoto[]
}

export interface TasteScreenWork extends TasteWorkBase {
  kind: 'screen'
  format: ScreenFormat
  originalTitle: string
  creator: LocalizedText
  country: LocalizedText
  genres: LocalizedText[]
  seasons?: number
  episodes?: number
  runtimeMinutes?: number
  /** Legacy poster fields, kept optional and no longer rendered on screen pages. */
  cover?: string
  coverAlt?: LocalizedText
  coverCredit?: string
  /** Legacy cast list, kept until the cleanup issue; no longer rendered. */
  cast: TasteCastMember[]
  /** Lead characters whose in-scene stills are the screen wing's primary artwork. */
  leads: TasteLead[]
}

export interface TasteBook extends TasteWorkBase, TasteCover {
  kind: 'book'
  author: LocalizedText
  /** Original-language title, shown when it differs from the localized title. */
  originalTitle?: string
  publisher: LocalizedText
  pages: number
}

export type TasteWork = TasteAlbum | TasteScreenWork | TasteBook

export interface TasteNeighbor {
  slug: string
  kind: TasteKind
  format?: ScreenFormat
  label: string
  title: string
}

/** Comment rows for taste works live in the shared Comment table under this prefix. */
export const TASTE_COMMENT_PREFIX = 'taste:'

export function tasteCommentSlug(slug: string): string {
  return TASTE_COMMENT_PREFIX + slug
}

/**
 * Comment thread for one screen lead. The historical `:cast:` segment is kept
 * so threads written before leads existed stay reachable when a lead reuses
 * the original cast member id.
 */
export function tasteLeadCommentSlug(workSlug: string, leadId: string): string {
  return TASTE_COMMENT_PREFIX + workSlug + ':cast:' + leadId
}

/** Historical name for the same thread format as `tasteLeadCommentSlug`. */
export function tasteCastCommentSlug(workSlug: string, memberId: string): string {
  return tasteLeadCommentSlug(workSlug, memberId)
}

export function localized(text: LocalizedText, locale: Locale | string): string {
  return locale === 'zh' ? text.zh || text.en : text.en || text.zh
}

export function tasteHref(slug: string): string {
  return '/taste/' + slug
}

export function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0
  return Math.floor(safe / 60) + ':' + padTwo(safe % 60)
}

export function splitTasteWorks(works: TasteWork[]): {
  records: TasteAlbum[]
  screens: TasteScreenWork[]
  books: TasteBook[]
} {
  const records: TasteAlbum[] = []
  const screens: TasteScreenWork[] = []
  const books: TasteBook[] = []
  for (const work of works) {
    if (work.kind === 'music') records.push(work)
    else if (work.kind === 'screen') screens.push(work)
    else books.push(work)
  }
  return { records, screens, books }
}

/** Next tab index for WAI-ARIA tabs keyboard navigation; null when the key is not handled. */
export function tasteTabTarget(current: number, key: string, count: number): number | null {
  if (count <= 0) return null
  const normalized = ((current % count) + count) % count
  if (key === 'ArrowRight') return (normalized + 1) % count
  if (key === 'ArrowLeft') return (normalized - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

const WING_LETTERS: Record<TasteKind, string> = { music: 'A', screen: 'B', book: 'C' }

/** Wing label such as A-01 for the first album or C-02 for the second book. */
export function tasteWingLabel(work: TasteWork, works: TasteWork[]): string {
  let position = 0
  for (const item of works) {
    if (item.kind !== work.kind) continue
    if (item.slug === work.slug) break
    position += 1
  }
  return WING_LETTERS[work.kind] + '-' + padTwo(position + 1)
}

/** The first still in lead order, skipping leads whose stills are still empty. */
export function primaryStill(work: TasteScreenWork): TasteStill | undefined {
  for (const lead of work.leads) {
    const still = lead.stills[0]
    if (still) return still
  }
  return undefined
}

export function countLeadStills(works: TasteWork[]): number {
  let total = 0
  for (const work of works) {
    if (work.kind !== 'screen') continue
    for (const lead of work.leads) total += lead.stills.length
  }
  return total
}

export function archiveSpan(works: TasteWork[]): string {
  if (works.length === 0) return '—'
  const years = works.map((work) => work.year)
  const from = Math.min(...years)
  const to = Math.max(...years)
  return from === to ? String(from) : from + '—' + to
}

export function tasteNeighbor(work: TasteWork, works: TasteWork[], locale: Locale | string): TasteNeighbor {
  return {
    slug: work.slug,
    kind: work.kind,
    ...(work.kind === 'screen' ? { format: work.format } : {}),
    label: tasteWingLabel(work, works),
    title: localized(work.title, locale),
  }
}

/**
 * Prev/next stay inside the work's own category (albums with albums, screen
 * works with screen works, books with books), wrapping at both ends. Null
 * when there is only one work in that category.
 */
export function tasteNeighbors(
  slug: string,
  works: TasteWork[],
  locale: Locale | string,
): { prev: TasteNeighbor | null; next: TasteNeighbor | null } {
  const current = works.find((work) => work.slug === slug)
  if (!current) return { prev: null, next: null }
  const siblings = works.filter((work) => work.kind === current.kind)
  if (siblings.length <= 1) return { prev: null, next: null }
  const index = siblings.findIndex((work) => work.slug === slug)
  const prev = siblings[(index - 1 + siblings.length) % siblings.length]
  const next = siblings[(index + 1) % siblings.length]
  return { prev: tasteNeighbor(prev, works, locale), next: tasteNeighbor(next, works, locale) }
}
