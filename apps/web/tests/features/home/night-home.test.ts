import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/src/i18n/client', () => ({
  useTranslations: () => ({
    raw: (key: string) =>
      key === 'hero'
        ? { titleLead: 'BUILD HARDER.', titleAccent: 'GLITCH LOUDER.', contactCta: 'Contact' }
        : {
            live: 'Based in Chengdu',
            fig: 'Fig. 01',
            name: 'Max Zhang',
            role: 'AI Product Manager',
            location: 'Chengdu, China',
            tag: 'Open to AI PM roles',
          },
  }),
}))

describe('NightHome hero', () => {
  it('renders the slogan as a two-line editorial title with a hidden echo layer', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome))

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
    const html = renderToStaticMarkup(createElement(NightHome))

    expect(html).toContain('Fig. 01')
    expect(html).toContain('Open to AI PM roles')
    expect(html).toContain('Chengdu, China')
    expect(html).toContain('ni-personnel-photo')
    expect(html).toContain('ni-hero-cta-icon')
    expect(html).toContain('aria-label="Max Zhang"')
  })
})
