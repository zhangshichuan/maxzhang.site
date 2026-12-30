import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/src/i18n/client', () => {
  const messages: Record<string, string> = {
    'hero.indexLabel': 'Homepage contents',
    'sections.notesIndex': '02',
    'sections.notesTitle': 'Selected notes',
    'sections.notesCount': '{count} entries',
    'sections.newsIndex': '03',
    'sections.newsTitle': 'Latest dispatches',
    'sections.newsCount': '{count} items',
    'sections.collectionIndex': '04',
    'sections.collectionTitle': 'Collection',
    'sections.collectionCount': '{count} works',
  }
  const raw: Record<string, unknown> = {
    hero: { titleLead: 'BUILD HARDER.', titleAccent: 'GLITCH LOUDER.', contactCta: 'Contact' },
    personnel: {
      live: 'Based in Chengdu',
      fig: 'Fig. 01',
      name: 'Max Zhang',
      role: 'Product Manager & Full-Stack Engineer',
      location: 'Chengdu, China',
      tag: 'Open to Product Manager, Full-Stack Engineer & FDE roles',
    },
  }
  return {
    useTranslations: () => {
      const t = (key: string, params?: Record<string, string | number>) =>
        (messages[key] ?? key).replace(/\{(\w+)\}/g, (match, name: string) =>
          params && name in params ? String(params[name]) : match,
        )
      t.raw = (key: string) => raw[key]
      return t
    },
  }
})

describe('NightHome hero', () => {
  it('renders the slogan as a two-line editorial title with a hidden echo layer', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome, {}))

    expect(html).toContain('aria-label="BUILD HARDER. GLITCH LOUDER."')
    expect(html).toContain('id="ni-hero-title"')
    expect(html).toContain('ni-hero-title')
    expect(html).toContain('ni-hero-copy')
    expect(html).not.toContain('ni-hero-body')
    expect(html).toContain('ni-hero-line--accent')
    expect(html).toContain('ni-hero-echo" aria-hidden="true"')
    expect(html.match(/GLITCH LOUDER\./g)).toHaveLength(3)
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('ni-hero-field')
    expect(html).not.toContain('ni-glitch-line')
    expect(html).toContain('href="mailto:zsc.guru@qq.com"')
    expect(html.match(/data-text=/g)).toBeNull()
  })

  it('keeps the personnel metadata over the portrait', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome, {}))

    expect(html).toContain('Fig. 01')
    expect(html).toContain('Open to Product Manager, Full-Stack Engineer &amp; FDE roles')
    expect(html).toContain('Chengdu, China')
    expect(html).toContain('ni-personnel-photo')
    expect(html).toContain('ni-hero-cta-icon')
    expect(html).toContain('aria-label="Max Zhang"')
  })

  it('renders the identity kicker above the slogan and wraps the portrait', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome, {}))

    expect(html).toContain(
      '<p class="ni-kicker ni-mono">Product Manager &amp; Full-Stack Engineer · Chengdu, China</p>',
    )
    expect(html.indexOf('<p class="ni-kicker ni-mono">')).toBeLessThan(html.indexOf('<h1'))
    expect(html).toContain('ni-personnel-wrap')
    expect(html.indexOf('ni-personnel-wrap')).toBeLessThan(html.indexOf('class="ni-personnel"'))
  })

  it('renders a labelled contents index with real counts', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome, { index: { notes: 6, news: 5, works: 8 } }))

    expect(html).toContain('<nav class="ni-hero-index" aria-label="Homepage contents">')
    expect(html).toContain('href="#notes"')
    expect(html).toContain('href="#dispatches"')
    expect(html).toContain('href="#collection"')
    expect(html).toContain('>02<')
    expect(html).toContain('>Selected notes<')
    expect(html).toContain('>6 entries<')
    expect(html).toContain('>03<')
    expect(html).toContain('>Latest dispatches<')
    expect(html).toContain('>5 items<')
    expect(html).toContain('>04<')
    expect(html).toContain('>Collection<')
    expect(html).toContain('>8 works<')
    expect(html.match(/class="ni-hero-index-cell"/g)).toHaveLength(3)
  })

  it('omits contents-index cells with zero or missing counts', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome, { index: { notes: 4, news: 0, works: 3 } }))

    expect(html).toContain('href="#notes"')
    expect(html).not.toContain('href="#dispatches"')
    expect(html).toContain('href="#collection"')
    expect(html).toContain('>4 entries<')
    expect(html).not.toContain('0 items')
    expect(html.match(/class="ni-hero-index-cell"/g)).toHaveLength(2)

    const bare = renderToStaticMarkup(createElement(NightHome, {}))
    expect(bare).toContain('<nav class="ni-hero-index" aria-label="Homepage contents">')
    expect(bare).not.toContain('href="#notes"')
    expect(bare).not.toContain('href="#dispatches"')
    expect(bare).not.toContain('href="#collection"')
    expect(bare.match(/class="ni-hero-index-cell"/g)).toBeNull()
  })
})
