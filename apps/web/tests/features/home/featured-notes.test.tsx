import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { PostSummary } from '@/src/features/posts/model'

vi.mock('@/src/i18n/client', async () => {
  const { createElement } = await import('react')
  const messages: Record<string, Record<string, string>> = {
    HomePage: {
      'sections.notesIndex': '02',
      'sections.notesTitle': 'Selected notes',
      'sections.notesAll': 'All notes',
      'sections.notesRead': 'Read note',
      'sections.notesCount': '{count} entries',
    },
    PostsPage: {
      readingTime: '{minutes} min',
    },
  }
  return {
    Link: ({ href, children, ...props }: { href: string; children?: unknown; [key: string]: unknown }) =>
      createElement('a', { href, ...props }, children as never),
    useTranslations: (namespace: string) => (key: string, params?: Record<string, string | number>) =>
      (messages[namespace]?.[key] ?? key).replace(/\{(\w+)\}/g, (match, name: string) =>
        params && name in params ? String(params[name]) : match,
      ),
  }
})

const readTime = (minutes: number) => ({
  text: `${minutes} min read`,
  minutes,
  time: minutes * 60000,
  words: Math.round(minutes * 200),
})

const leadPost: PostSummary = {
  slug: 'lead-note',
  title: 'Lead note: evaluation first',
  date: '2026-12-20',
  summary: 'A lead summary that explains how evaluation loops keep AI products honest.',
  readTime: readTime(7.2),
  tags: ['ai', 'product'],
  author: 'Max Zhang',
  category: 'ai',
}

const rowPosts: PostSummary[] = [
  {
    slug: 'row-note-1',
    title: 'Second note title',
    date: '2026-12-18',
    summary: 'Second summary.',
    readTime: readTime(4.1),
    tags: ['ai'],
    author: 'Max Zhang',
    category: 'ai',
  },
  {
    slug: 'row-note-2',
    title: 'Third note title',
    date: '2026-12-16',
    summary: 'Third summary.',
    readTime: readTime(2.1),
    tags: ['ai'],
    author: 'Max Zhang',
    category: 'ai',
  },
  {
    slug: 'row-note-3',
    title: 'Fourth note title',
    date: '2026-12-14',
    summary: 'Fourth summary.',
    readTime: readTime(5.9),
    tags: ['ai'],
    author: 'Max Zhang',
    category: 'ai',
  },
  {
    slug: 'row-note-4',
    title: 'Fifth note title',
    date: '2026-12-12',
    summary: 'Fifth summary.',
    readTime: readTime(3),
    tags: ['ai'],
    author: 'Max Zhang',
    category: 'ai',
  },
  {
    slug: 'row-note-5',
    title: 'Sixth note title',
    date: '2026-12-10',
    summary: 'Sixth summary.',
    readTime: readTime(6.2),
    tags: ['ai'],
    author: 'Max Zhang',
    category: 'ai',
  },
]

const posts = [leadPost, ...rowPosts]

const render = (FeaturedNotes: (props: { posts: PostSummary[] }) => ReactNode, items: PostSummary[]) =>
  renderToStaticMarkup(createElement(FeaturedNotes, { posts: items }))

describe('FeaturedNotes', () => {
  it('renders the section header with index, count, and all-notes link', async () => {
    const { FeaturedNotes } = await import('@/src/features/home/components/featured-notes')
    const html = render(FeaturedNotes, posts)

    expect(html).toContain(
      '<section class="ni-section ni-home-notes" id="notes" aria-labelledby="ni-home-notes-title">',
    )
    expect(html).toContain('<header class="ni-section-head">')
    expect(html).toContain('<span class="ni-index ni-mono">02</span>')
    expect(html).toContain('<h2 id="ni-home-notes-title">Selected notes</h2>')
    expect(html).toContain('<span class="ni-section-count ni-mono">6 entries</span>')
    expect(html).toContain('<a href="/posts" class="ni-section-link">All notes ↗</a>')
    expect(html).not.toContain('ni-list')
    expect(html).not.toContain('ni-entry')
  })

  it('renders the first post as the lead story with meta, summary, and read link', async () => {
    const { FeaturedNotes } = await import('@/src/features/home/components/featured-notes')
    const html = render(FeaturedNotes, posts)

    expect(html).toContain('<ol class="ni-home-notes-list">')
    expect(html.match(/class="ni-home-lead"/g)).toHaveLength(1)
    expect(html).toContain('class="ni-home-lead-meta ni-mono"')
    expect(html).toContain('<span class="ni-home-lead-index">01</span>')
    expect(html).toContain('2026-12-20')
    expect(html).toContain('8 min')
    expect(html).toContain('<span class="ni-home-lead-title">Lead note: evaluation first</span>')
    expect(html).toContain(
      '<span class="ni-home-lead-summary">A lead summary that explains how evaluation loops keep AI products honest.</span>',
    )
    expect(html).toContain('<span class="ni-home-lead-more ni-mono">Read note ↗</span>')
    expect(html).toContain('<span class="ni-home-lead-arrow" aria-hidden="true">↗</span>')
    expect(html.match(/href="\/posts\/lead-note"/g)).toHaveLength(1)
    expect(html).toContain('href="/posts/lead-note" class="ni-home-lead-link"')
    expect(html.indexOf('ni-home-lead')).toBeLessThan(html.indexOf('ni-home-row'))
    expect(html.match(/Lead note: evaluation first/g)).toHaveLength(1)
  })

  it('renders remaining posts as numbered index rows 02 through 06', async () => {
    const { FeaturedNotes } = await import('@/src/features/home/components/featured-notes')
    const html = render(FeaturedNotes, posts)

    expect(html.match(/<li class="ni-home-row">/g)).toHaveLength(5)
    const indices = [...html.matchAll(/class="ni-home-(?:lead-index|row-index ni-mono)">(\d\d)</g)].map(
      (match) => match[1],
    )
    expect(indices).toEqual(['01', '02', '03', '04', '05', '06'])
    expect(html.match(/class="ni-home-row-index ni-mono"/g)).toHaveLength(5)

    expect(html).toContain('href="/posts/row-note-1" class="ni-home-row-link"')
    expect(html).toContain('<span class="ni-home-row-title">Second note title</span>')
    expect(html).toContain('2026-12-18 · 5 min')
    expect(html).toContain('href="/posts/row-note-2" class="ni-home-row-link"')
    expect(html).toContain('2026-12-16 · 3 min')
    expect(html).toContain('href="/posts/row-note-3" class="ni-home-row-link"')
    expect(html).toContain('2026-12-14 · 6 min')
    expect(html).toContain('href="/posts/row-note-4" class="ni-home-row-link"')
    expect(html).toContain('2026-12-12 · 3 min')
    expect(html).toContain('href="/posts/row-note-5" class="ni-home-row-link"')
    expect(html).toContain('<span class="ni-home-row-title">Sixth note title</span>')
    expect(html).toContain('2026-12-10 · 7 min')
    expect(html).toContain('<span class="ni-home-row-arrow" aria-hidden="true">↗</span>')
    expect(html.match(/Lead note: evaluation first|A lead summary/g)).toHaveLength(2)
    expect(html.match(/Second note title/g)).toHaveLength(1)
  })

  it('returns null when there are no posts', async () => {
    const { FeaturedNotes } = await import('@/src/features/home/components/featured-notes')
    const html = render(FeaturedNotes, [])

    expect(html).toBe('')
    expect(html).not.toContain('ni-home-notes')
  })
})
