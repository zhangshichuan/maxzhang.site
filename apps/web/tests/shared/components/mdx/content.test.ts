import { createElement as h, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/src/i18n/client', () => ({
  useTranslations: () => {
    const t = (key: string) => key
    return Object.assign(t, {
      raw: () => undefined,
      has: () => true,
    })
  },
}))

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element)
const withChildren = <P>(props: P, children: ReactNode) => ({ ...props, children })

describe('MDX content components', () => {
  it('renders each callout type and falls back to note for an unknown type', async () => {
    const { Callout } = await import('@/src/shared/components/mdx/callout')

    const warning = render(h(Callout, withChildren({ type: 'warning', title: 'Watch out' }, 'Body')))
    expect(warning).toContain('mdx-callout--warning')
    expect(warning).toContain('role="note"')
    expect(warning).toContain('Watch out')

    const unknown = render(h(Callout, withChildren({ type: 'notice' }, 'Body')))
    expect(unknown).toContain('mdx-callout--note')
    expect(unknown).not.toContain('mdx-callout--notice')
  })

  it('renders every tab panel and selects defaultTab', async () => {
    const { Tab, Tabs } = await import('@/src/shared/components/mdx/tabs')

    const html = render(
      h(
        Tabs,
        withChildren({ defaultTab: 'npm' }, [
          h(Tab, withChildren({ label: 'pnpm' }, 'pnpm install')),
          h(Tab, withChildren({ label: 'npm' }, 'npm install')),
        ]),
      ),
    )

    expect(html.match(/role="tabpanel"/g)).toHaveLength(2)
    expect(html.match(/role="tab"/g)).toHaveLength(2)
    expect(html).toMatch(/aria-selected="true"[^>]*>npm/)
    expect(html.match(/hidden=""/g)).toHaveLength(1)
  })

  it('starts the first tab when defaultTab does not match a label', async () => {
    const { Tab, Tabs } = await import('@/src/shared/components/mdx/tabs')

    const html = render(
      h(
        Tabs,
        withChildren({ defaultTab: 'missing' }, [
          h(Tab, withChildren({ label: 'one' }, 'one')),
          h(Tab, withChildren({ label: 'two' }, 'two')),
        ]),
      ),
    )

    expect(html).toMatch(/aria-selected="true"[^>]*>one/)
  })

  it('maps compare and stat tones to static classes', async () => {
    const [{ Compare, CompareItem }, { Stat, Stats }] = await Promise.all([
      import('@/src/shared/components/mdx/compare'),
      import('@/src/shared/components/mdx/stats'),
    ])

    const compare = render(
      h(
        Compare,
        withChildren({ label: 'Options' }, [
          h(CompareItem, withChildren({ title: 'Before' }, 'A')),
          h(CompareItem, withChildren({ title: 'After', tone: 'mint' as const }, 'B')),
        ]),
      ),
    )
    expect(compare).toContain('mdx-compare-item--neutral')
    expect(compare).toContain('mdx-compare-item--mint')
    expect(compare).toContain('role="group"')

    const stats = render(
      h(
        Stats,
        withChildren({}, [
          h(Stat, { value: '0.004', unit: 'USD', label: 'Cost' }),
          h(Stat, { value: '92', unit: '%', label: 'Success', tone: 'neutral' as const }),
        ]),
      ),
    )
    expect(stats).toContain('mdx-stat--mint')
    expect(stats).toContain('mdx-stat--neutral')
    expect(stats).toContain('0.004')
  })

  it('keeps details uncontrolled by default and can start open', async () => {
    const { Details } = await import('@/src/shared/components/mdx/details')

    const closed = render(h(Details, withChildren({ title: 'More' }, 'Body')))
    expect(closed).not.toMatch(/<details[^>]*\sopen/)

    const open = render(h(Details, withChildren({ title: 'More', defaultOpen: true }, 'Body')))
    expect(open).toMatch(/<details[^>]*\sopen/)
  })

  it('only renders the figure dialog when zoom is enabled', async () => {
    const { Figure } = await import('@/src/shared/components/mdx/figure')

    const plain = render(h(Figure, { src: '/x.png', alt: 'X', caption: 'Caption', zoomable: false }))
    expect(plain).toContain('src="/x.png"')
    expect(plain).not.toContain('mdx-figure-dialog')

    const zoomable = render(h(Figure, { src: '/x.png', alt: 'X', caption: 'Caption' }))
    expect(zoomable).toContain('mdx-figure-dialog')
    expect(zoomable).toContain('Caption')
  })

  it('marks external link cards as new-tab links', async () => {
    const { LinkCard } = await import('@/src/shared/components/mdx/link-card')

    const external = render(h(LinkCard, { href: 'https://example.com', title: 'Reference' }))
    expect(external).toContain('target="_blank"')
    expect(external).toContain('rel="noreferrer noopener"')

    const internal = render(h(LinkCard, { href: '/zh/posts/next', title: 'Next' }))
    expect(internal).not.toContain('target="_blank"')
  })

  it('renders the attention article figures in both languages without invalid numbers', async () => {
    const figures = await import('@/src/shared/components/mdx/attention-figures')
    const names = [
      'AttnSequenceFigure',
      'AttnArchitectureFigure',
      'AttnQkvFigure',
      'AttnMultiHeadFigure',
      'AttnPositionFigure',
      'AttnBlockFigure',
      'AttnMaskFigure',
      'AttnTrainInferFigure',
      'AttnComplexityFigure',
      'AttnRoutesFigure',
      'AttnTimelineFigure',
      'AttnFlywheelFigure',
    ] as const

    for (const name of names) {
      for (const lang of ['zh', 'en'] as const) {
        const html = render(h(figures[name], { lang }))
        expect(html, `${name}/${lang}`).toContain('class="attn-fig"')
        expect(html, `${name}/${lang}`).toContain('<figcaption')
        expect(html, `${name}/${lang}`).not.toContain('NaN')
        expect(html, `${name}/${lang}`).not.toContain('undefined')
      }
    }
  })
})
