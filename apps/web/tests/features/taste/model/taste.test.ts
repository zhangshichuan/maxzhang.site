import { describe, expect, it } from 'vitest'
import { commentAllowsAiReplies } from '@/src/features/engagement/model'
import { TASTE_WORKS } from '@/src/features/taste/data/works'
import {
  archiveSpan,
  countCastPhotos,
  formatClock,
  padTwo,
  splitTasteWorks,
  tasteCommentSlug,
  tasteHref,
  tasteNeighbors,
  tasteWingLabel,
} from '@/src/features/taste/model'

describe('taste archive model', () => {
  it('splits records and screen works without losing any entry', () => {
    const { records, screens } = splitTasteWorks(TASTE_WORKS)
    expect(records.length).toBeGreaterThan(0)
    expect(screens.length).toBeGreaterThan(0)
    expect(records.length + screens.length).toBe(TASTE_WORKS.length)
    expect(records.every((work) => work.kind === 'music')).toBe(true)
    expect(screens.every((work) => work.kind === 'screen')).toBe(true)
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
        if (work.preview) expect(work.preview.startsWith(`/media/taste/${work.slug}/`)).toBe(true)
        continue
      }
      for (const member of work.cast) {
        expect(member.photos.length).toBeGreaterThan(0)
        for (const photo of member.photos) {
          expect(photo.src.startsWith(`/media/taste/${work.slug}/`)).toBe(true)
          expect(photo.alt.zh).toBeTruthy()
          expect(photo.alt.en).toBeTruthy()
        }
      }
    }
  })

  it('labels wings in archive order', () => {
    expect(tasteWingLabel(TASTE_WORKS[0], TASTE_WORKS)).toBe('A-01')
    expect(tasteWingLabel(TASTE_WORKS[1], TASTE_WORKS)).toBe('A-02')
    const screen = TASTE_WORKS.find((work) => work.kind === 'screen')
    expect(screen).toBeDefined()
    if (screen) expect(tasteWingLabel(screen, TASTE_WORKS)).toBe('B-01')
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

  it('wraps prev/next around the whole archive', () => {
    const first = TASTE_WORKS[0]
    const last = TASTE_WORKS[TASTE_WORKS.length - 1]
    expect(TASTE_WORKS.length).toBeGreaterThan(1)

    const firstNeighbors = tasteNeighbors(first.slug, TASTE_WORKS, 'zh')
    expect(firstNeighbors.prev?.slug).toBe(last.slug)
    expect(firstNeighbors.next?.slug).toBe(TASTE_WORKS[1].slug)
    expect(firstNeighbors.next?.title).toBe(TASTE_WORKS[1].title.zh)

    const lastNeighbors = tasteNeighbors(last.slug, TASTE_WORKS, 'en')
    expect(lastNeighbors.next?.slug).toBe(first.slug)
    expect(lastNeighbors.prev?.title).toBe(TASTE_WORKS[TASTE_WORKS.length - 2].title.en)

    expect(tasteNeighbors('missing', TASTE_WORKS, 'en')).toEqual({ prev: null, next: null })
    expect(tasteNeighbors(first.slug, [first], 'en')).toEqual({ prev: null, next: null })
  })

  it('keeps taste threads in their own comment namespace with AI replies off', () => {
    for (const work of TASTE_WORKS) {
      const slug = tasteCommentSlug(work.slug)
      expect(slug).toBe(`taste:${work.slug}`)
      expect(commentAllowsAiReplies(slug)).toBe(false)
    }
    expect(commentAllowsAiReplies('some-article-slug')).toBe(true)
    expect(tasteHref('homeland')).toBe('/taste/homeland')
  })
})
