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

describe('MDX reading affordances', () => {
  it('wraps code blocks in a copy shell without changing the pre attributes', async () => {
    const { CodeBlock } = await import('@/src/shared/components/mdx/code-block')

    const html = render(
      h(CodeBlock, withChildren({ 'data-language': 'json', tabIndex: 0 } as never, h('code', null, '{"ok":true}'))),
    )

    expect(html).toContain('class="ni-code-shell"')
    expect(html).toContain('class="ni-code-copy"')
    expect(html).toContain('data-language="json"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('copyCode')
  })

  it('adds an anchor to headings that have an id', async () => {
    const { HeadingAnchor } = await import('@/src/shared/components/mdx/heading-anchor')

    const html = render(h(HeadingAnchor, { id: 'section-one' }, 'Section one'))

    expect(html).toContain('<h2 id="section-one">')
    expect(html).toContain('href="#section-one"')
    expect(html).toContain('headingLink')
  })

  it('leaves headings without an id unchanged', async () => {
    const { HeadingAnchor } = await import('@/src/shared/components/mdx/heading-anchor')

    const html = render(h(HeadingAnchor, null, 'No anchor'))

    expect(html).toBe('<h2>No anchor</h2>')
  })
})
