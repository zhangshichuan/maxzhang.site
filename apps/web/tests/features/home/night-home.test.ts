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
  it('renders the slogan as two glitch lines without an extra subtitle', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome))

    expect(html).toContain('aria-label="BUILD HARDER. GLITCH LOUDER."')
    expect(html).toContain('data-text="BUILD HARDER."')
    expect(html).toContain('data-text="GLITCH LOUDER."')
    expect(html).toContain('ni-hero-field')
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('ni-hero-canvas')
    expect(html).toContain('href="mailto:zsc.guru@qq.com"')
    expect(html).not.toContain('ni-cn-line')
    expect(html.match(/data-text=/g)).toHaveLength(2)
  })

  it('keeps the personnel card intact', async () => {
    const { NightHome } = await import('@/src/features/home/components/night-home')
    const html = renderToStaticMarkup(createElement(NightHome))

    expect(html).toContain('Fig. 01')
    expect(html).toContain('Open to AI PM roles')
    expect(html).toContain('Chengdu, China')
  })
})
