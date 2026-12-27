import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { CollectionPreviewItem } from '@/src/features/taste'

vi.mock('@/src/i18n/client', async () => {
  const { createElement } = await import('react')
  const messages: Record<string, Record<string, string>> = {
    HomePage: {
      'sections.collectionIndex': '04',
      'sections.collectionTitle': 'Collection',
      'sections.collectionCount': '{count} works',
      'sections.collectionAll': 'Browse collection',
    },
    TasteDetail: {
      'kind.music': 'Record',
      'kind.film': 'Film',
      'kind.series': 'Series',
      'kind.book': 'Book',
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

const items: CollectionPreviewItem[] = [
  {
    slug: 'hei-se-liu-ding',
    kind: 'music',
    title: 'Black See-Through',
    meta: 'Crowd Lu · 2013',
    cover: '/media/taste/hei-se-liu-ding.jpg',
    coverAlt: 'Black See-Through album cover',
  },
  {
    slug: 'robot-dreams',
    kind: 'screen',
    title: 'Robot Dreams',
    meta: 'Pablo Berger · 2023',
    cover: '/media/taste/robot-dreams.jpg',
    coverAlt: 'Robot Dreams poster',
  },
  {
    slug: 'fellowship-of-the-ring',
    kind: 'screen',
    title: 'The Lord of the Rings: The Fellowship of the Ring',
    meta: 'Peter Jackson · 2001',
    cover: '/media/taste/fellowship-of-the-ring.jpg',
    coverAlt: 'The Fellowship of the Ring poster',
  },
  {
    slug: 'huo-zhe',
    kind: 'book',
    title: 'To Live',
    meta: 'Yu Hua · 2017',
    cover: '/media/taste/huo-zhe.jpg',
    coverAlt: 'To Live cover',
  },
  {
    slug: 'data-intensive-applications',
    kind: 'book',
    title: 'Designing Data-Intensive Applications',
    meta: 'Martin Kleppmann · 2018',
    cover: '/media/taste/data-intensive-applications.jpg',
    coverAlt: 'Designing Data-Intensive Applications cover',
  },
]

const render = (
  HomeCollection: (props: { items: CollectionPreviewItem[] }) => ReactNode,
  list: CollectionPreviewItem[],
) => renderToStaticMarkup(createElement(HomeCollection, { items: list }))

describe('HomeCollection', () => {
  it('renders the section header with index, count, and browse link', async () => {
    const { HomeCollection } = await import('@/src/features/home/components/home-collection')
    const html = render(HomeCollection, items)

    expect(html).toContain(
      '<section class="ni-section ni-home-collection" id="collection" aria-labelledby="ni-home-collection-title">',
    )
    expect(html).toContain('<header class="ni-section-head">')
    expect(html).toContain('<span class="ni-index ni-mono">04</span>')
    expect(html).toContain('<h2 id="ni-home-collection-title">Collection</h2>')
    expect(html).toContain('<span class="ni-section-count ni-mono">5 works</span>')
    expect(html).toContain('<a href="/taste" class="ni-section-link">Browse collection ↗</a>')
    expect(html.indexOf('ni-section-count')).toBeLessThan(html.indexOf('ni-section-link'))
  })

  it('renders five works with head row index, kind label, mat cover, title, and meta', async () => {
    const { HomeCollection } = await import('@/src/features/home/components/home-collection')
    const html = render(HomeCollection, items)

    expect(html).toContain('<div class="ni-home-shelf">')
    expect(html.match(/class="ni-home-work"/g)).toHaveLength(5)
    expect(html.match(/class="ni-home-work-head ni-mono"/g)).toHaveLength(5)
    expect(html.match(/class="ni-home-work-mat"/g)).toHaveLength(5)

    const indices = [...html.matchAll(/class="ni-home-work-index">(\d\d)</g)].map((match) => match[1])
    expect(indices).toEqual(['01', '02', '03', '04', '05'])

    expect(html).toContain('<span class="ni-home-work-kind">Record</span>')
    expect(html).toContain('<span class="ni-home-work-kind">Film</span>')
    expect(html).toContain('<span class="ni-home-work-kind">Book</span>')
    expect(html.match(/class="ni-home-work-kind">Film</g)).toHaveLength(2)
    expect(html.match(/class="ni-home-work-kind">Book</g)).toHaveLength(2)
    expect(html).not.toContain('kind.screen')

    // head 行位于 mat 之上，标题与 meta 位于 mat 之下
    expect(html.indexOf('ni-home-work-head')).toBeLessThan(html.indexOf('ni-home-work-mat'))
    expect(html.indexOf('ni-home-work-mat')).toBeLessThan(html.indexOf('ni-home-work-title'))

    expect(html).toContain('href="/taste/hei-se-liu-ding"')
    expect(html).toContain('href="/taste/robot-dreams"')
    expect(html).toContain('href="/taste/fellowship-of-the-ring"')
    expect(html).toContain('href="/taste/huo-zhe"')
    expect(html).toContain('href="/taste/data-intensive-applications"')

    expect(html).toContain('<span class="ni-home-work-title">Robot Dreams</span>')
    expect(html).toContain('<span class="ni-home-work-meta">Pablo Berger · 2023</span>')
    expect(html.match(/class="ni-home-work-title"/g)).toHaveLength(5)
    expect(html.match(/class="ni-home-work-meta"/g)).toHaveLength(5)
  })

  it('renders lazy-loading cover images with src and alt inside the mat', async () => {
    const { HomeCollection } = await import('@/src/features/home/components/home-collection')
    const html = render(HomeCollection, items)

    expect(html.match(/<img /g)).toHaveLength(5)
    expect(html.match(/loading="lazy"/g)).toHaveLength(5)
    expect(html).toMatch(/<img src="\/media\/taste\/robot-dreams\.jpg" alt="Robot Dreams poster" loading="lazy"\s*\/?>/)
    expect(html).toContain('alt="Black See-Through album cover"')
    expect(html).toContain('alt="Designing Data-Intensive Applications cover"')
    expect(html).toMatch(/<span class="ni-home-work-mat"><img [^>]*\/><\/span>/)
  })

  it('returns null when there are no items', async () => {
    const { HomeCollection } = await import('@/src/features/home/components/home-collection')
    const html = render(HomeCollection, [])

    expect(html).toBe('')
    expect(html).not.toContain('ni-home-collection')
    expect(html).not.toContain('ni-home-shelf')
  })
})
