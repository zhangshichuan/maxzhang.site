import type { Locale } from '@/i18n/routing'

export type TasteKind = 'music' | 'screen'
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
  cover: string
  coverAlt: LocalizedText
  coverCredit: string
  note: LocalizedText
  tags: LocalizedText[]
}

export interface TasteMusicWork extends TasteWorkBase {
  kind: 'music'
  artist: LocalizedText
  album: LocalizedText
  albumYear: number
  trackNo: number
  trackCount: number
  durationSeconds: number
  genre: LocalizedText
  lyric?: LocalizedText
  /** Public path to the short audio preview clip. */
  preview?: string
}

export interface TasteCastPhoto {
  src: string
  alt: LocalizedText
  note?: LocalizedText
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
  cast: TasteCastMember[]
}

export type TasteWork = TasteMusicWork | TasteScreenWork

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

export function splitTasteWorks(works: TasteWork[]): { records: TasteMusicWork[]; screens: TasteScreenWork[] } {
  const records: TasteMusicWork[] = []
  const screens: TasteScreenWork[] = []
  for (const work of works) {
    if (work.kind === 'music') records.push(work)
    else screens.push(work)
  }
  return { records, screens }
}

/** Wing label such as A-01 for the first record or B-02 for the second screen work. */
export function tasteWingLabel(work: TasteWork, works: TasteWork[]): string {
  let position = 0
  for (const item of works) {
    if (item.kind !== work.kind) continue
    if (item.slug === work.slug) break
    position += 1
  }
  return (work.kind === 'music' ? 'A' : 'B') + '-' + padTwo(position + 1)
}

export function countCastPhotos(works: TasteWork[]): number {
  let total = 0
  for (const work of works) {
    if (work.kind !== 'screen') continue
    for (const member of work.cast) total += member.photos.length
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

/** Prev/next across the whole archive, wrapping at both ends. Null when there is only one work. */
export function tasteNeighbors(
  slug: string,
  works: TasteWork[],
  locale: Locale | string,
): { prev: TasteNeighbor | null; next: TasteNeighbor | null } {
  if (works.length <= 1) return { prev: null, next: null }
  const index = works.findIndex((work) => work.slug === slug)
  if (index === -1) return { prev: null, next: null }
  const prev = works[(index - 1 + works.length) % works.length]
  const next = works[(index + 1) % works.length]
  return { prev: tasteNeighbor(prev, works, locale), next: tasteNeighbor(next, works, locale) }
}
