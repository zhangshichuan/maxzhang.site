import { describe, expect, it } from 'vitest'
import { commentAllowsAiReplies } from '@/src/features/engagement/model'
import { TASTE_WORKS } from '@/src/features/taste/data/works'
import {
  archiveSpan,
  countCastPhotos,
  formatClock,
  padTwo,
  splitTasteWorks,
  tasteCastCommentSlug,
  tasteCommentSlug,
  tasteHref,
  tasteNeighbors,
  tasteTabTarget,
  tasteWingLabel,
} from '@/src/features/taste/model'

describe('taste archive model', () => {
  it('splits albums, screen works and books without losing any entry', () => {
    const { records, screens, books } = splitTasteWorks(TASTE_WORKS)
    expect(records.length).toBeGreaterThan(0)
    expect(screens.length).toBeGreaterThan(0)
    expect(books.length).toBeGreaterThan(0)
    expect(records.length + screens.length + books.length).toBe(TASTE_WORKS.length)
    expect(records.every((work) => work.kind === 'music')).toBe(true)
    expect(screens.every((work) => work.kind === 'screen')).toBe(true)
    expect(books.every((work) => work.kind === 'book')).toBe(true)
  })

  it('gives every work a unique slug, bilingual copy and local media paths', () => {
    const slugs = TASTE_WORKS.map((work) => work.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const work of TASTE_WORKS) {
      expect(work.slug).toMatch(/^[a-z0-9-]+$/)
      expect(work.title.zh).toBeTruthy()
      expect(work.title.en).toBeTruthy()
      expect(work.note.zh).toBeTruthy()
      expect(work.note.en).toBeTruthy()
      expect(work.cover.startsWith(`/media/taste/${work.slug}/`)).toBe(true)
      if (work.kind === 'music') {
        expect(work.tracks.length).toBeGreaterThan(0)
        const trackIds = work.tracks.map((track) => track.id)
        expect(new Set(trackIds).size).toBe(trackIds.length)
        for (const track of work.tracks) {
          expect(track.id).toMatch(/^[a-z0-9-]+$/)
          expect(track.title.zh).toBeTruthy()
          expect(track.title.en).toBeTruthy()
          expect(Number.isInteger(track.trackNo) && track.trackNo > 0).toBe(true)
          expect(track.durationSeconds).toBeGreaterThan(0)
          expect('note' in track).toBe(false)
          if (track.preview) expect(track.preview.startsWith(`/media/taste/${work.slug}/`)).toBe(true)
        }
        continue
      }
      if (work.kind === 'screen') {
        for (const member of work.cast) {
          expect(member.photos.length).toBeGreaterThan(0)
          for (const photo of member.photos) {
            expect(photo.src.startsWith(`/media/taste/${work.slug}/`)).toBe(true)
            expect(photo.alt.zh).toBeTruthy()
            expect(photo.alt.en).toBeTruthy()
          }
        }
        continue
      }
      expect(work.author.zh).toBeTruthy()
      expect(work.author.en).toBeTruthy()
      expect(work.publisher.zh).toBeTruthy()
      expect(work.publisher.en).toBeTruthy()
      expect(work.pages).toBeGreaterThan(0)
      expect(work.coverCredit).toBe('Douban')
    }
  })

  it('labels wings in archive order', () => {
    expect(tasteWingLabel(TASTE_WORKS[0], TASTE_WORKS)).toBe('A-01')
    expect(tasteWingLabel(TASTE_WORKS[1], TASTE_WORKS)).toBe('A-02')
    const screen = TASTE_WORKS.find((work) => work.kind === 'screen')
    expect(screen).toBeDefined()
    if (screen) expect(tasteWingLabel(screen, TASTE_WORKS)).toBe('B-01')
    const book = TASTE_WORKS.find((work) => work.kind === 'book')
    expect(book).toBeDefined()
    if (book) expect(tasteWingLabel(book, TASTE_WORKS)).toBe('C-01')
  })

  it('formats clocks, paddings and archive stats', () => {
    expect(padTwo(7)).toBe('07')
    expect(formatClock(289)).toBe('4:49')
    expect(formatClock(0)).toBe('0:00')
    expect(formatClock(Number.NaN)).toBe('0:00')
    expect(countCastPhotos(TASTE_WORKS)).toBeGreaterThan(0)
    const years = TASTE_WORKS.map((work) => work.year)
    expect(archiveSpan(TASTE_WORKS)).toBe(`${Math.min(...years)}—${Math.max(...years)}`)
    expect(archiveSpan([])).toBe('—')
  })

  it('wraps prev/next inside the same category only', () => {
    const records = TASTE_WORKS.filter((work) => work.kind === 'music')
    expect(records.length).toBeGreaterThan(1)
    const first = records[0]
    const last = records[records.length - 1]

    const firstNeighbors = tasteNeighbors(first.slug, TASTE_WORKS, 'zh')
    expect(firstNeighbors.prev?.slug).toBe(last.slug)
    expect(firstNeighbors.next?.slug).toBe(records[1].slug)
    expect(firstNeighbors.next?.title).toBe(records[1].title.zh)
    expect(firstNeighbors.prev?.kind).toBe('music')
    expect(firstNeighbors.next?.kind).toBe('music')

    const lastNeighbors = tasteNeighbors(last.slug, TASTE_WORKS, 'en')
    expect(lastNeighbors.next?.slug).toBe(first.slug)
    expect(lastNeighbors.prev?.title).toBe(records[records.length - 2].title.en)

    for (const work of TASTE_WORKS) {
      const { prev, next } = tasteNeighbors(work.slug, TASTE_WORKS, 'en')
      if (prev) expect(prev.kind).toBe(work.kind)
      if (next) expect(next.kind).toBe(work.kind)
    }

    const screens = TASTE_WORKS.filter((work) => work.kind === 'screen')
    expect(screens.length).toBeGreaterThan(1)
    const firstScreen = screens[0]
    const lastScreen = screens[screens.length - 1]
    const firstScreenNeighbors = tasteNeighbors(firstScreen.slug, TASTE_WORKS, 'en')
    expect(firstScreenNeighbors.prev?.slug).toBe(lastScreen.slug)
    expect(firstScreenNeighbors.next?.slug).toBe(screens[1].slug)
    expect(firstScreenNeighbors.prev?.kind).toBe('screen')
    expect(firstScreenNeighbors.next?.kind).toBe('screen')
    expect(tasteNeighbors(lastScreen.slug, TASTE_WORKS, 'zh').next?.slug).toBe(firstScreen.slug)

    const books = TASTE_WORKS.filter((work) => work.kind === 'book')
    expect(books.length).toBeGreaterThan(1)
    const firstBook = books[0]
    const firstBookNeighbors = tasteNeighbors(firstBook.slug, TASTE_WORKS, 'en')
    expect(firstBookNeighbors.prev?.slug).toBe(books[books.length - 1].slug)
    expect(firstBookNeighbors.next?.slug).toBe(books[1].slug)
    expect(firstBookNeighbors.prev?.kind).toBe('book')
    expect(firstBookNeighbors.next?.kind).toBe('book')

    // A category with a single work has no prev/next rather than jumping into the other wing.
    const soloArchive = [records[0], firstScreen]
    expect(tasteNeighbors(firstScreen.slug, soloArchive, 'en')).toEqual({ prev: null, next: null })
    const twin = { ...firstScreen, slug: 'second-screen' }
    const pair = [...soloArchive, twin]
    expect(tasteNeighbors(firstScreen.slug, pair, 'en').prev?.slug).toBe('second-screen')
    expect(tasteNeighbors(firstScreen.slug, pair, 'en').next?.slug).toBe('second-screen')
    expect(tasteNeighbors(firstScreen.slug, pair, 'en').prev?.kind).toBe('screen')
    expect(tasteNeighbors(firstBook.slug, [firstBook, firstScreen], 'en')).toEqual({ prev: null, next: null })

    expect(tasteNeighbors('missing', TASTE_WORKS, 'en')).toEqual({ prev: null, next: null })
    expect(tasteNeighbors(first.slug, [first], 'en')).toEqual({ prev: null, next: null })
  })

  it('moves taste category tabs with arrow, Home, and End keys', () => {
    expect(tasteTabTarget(0, 'ArrowRight', 3)).toBe(1)
    expect(tasteTabTarget(2, 'ArrowRight', 3)).toBe(0)
    expect(tasteTabTarget(0, 'ArrowLeft', 3)).toBe(2)
    expect(tasteTabTarget(1, 'Home', 3)).toBe(0)
    expect(tasteTabTarget(0, 'End', 3)).toBe(2)
    expect(tasteTabTarget(0, 'Enter', 3)).toBeNull()
    expect(tasteTabTarget(0, 'ArrowRight', 0)).toBeNull()
  })

  it('keeps taste threads in their own comment namespace with AI replies off', () => {
    for (const work of TASTE_WORKS) {
      const slug = tasteCommentSlug(work.slug)
      expect(slug).toBe(`taste:${work.slug}`)
      expect(commentAllowsAiReplies(slug)).toBe(false)
      if (work.kind === 'screen') {
        for (const member of work.cast) {
          const castSlug = tasteCastCommentSlug(work.slug, member.id)
          expect(castSlug).toBe(`taste:${work.slug}:cast:${member.id}`)
          expect(commentAllowsAiReplies(castSlug)).toBe(false)
        }
      }
    }
    expect(commentAllowsAiReplies('some-article-slug')).toBe(true)
    expect(tasteHref('homeland')).toBe('/taste/homeland')
  })

  it('credits screen posters to TMDB, cast plates to TMDB and Douban, and book covers to Douban', () => {
    for (const work of TASTE_WORKS) {
      if (work.kind === 'book') {
        expect(work.coverCredit).toBe('Douban')
        expect(work.coverAlt.zh).toBeTruthy()
        expect(work.coverAlt.en).toBeTruthy()
        continue
      }
      if (work.kind !== 'screen') continue
      expect(work.coverCredit).toBe('TMDB')
      for (const member of work.cast) {
        expect(member.role).toBeTruthy()
        for (const photo of member.photos) {
          expect(['TMDB', 'Douban']).toContain(photo.credit)
          expect(photo.alt.zh).toBe(member.name.zh)
          expect(photo.alt.en).toBe(member.name.en)
          expect('note' in photo).toBe(false)
        }
      }
    }
  })
})
