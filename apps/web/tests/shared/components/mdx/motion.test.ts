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

describe('MDX animated components', () => {
  it('computes monotone paths and clamps chart coordinates', async () => {
    const { clamp, monotonePath, polar } = await import('@/src/shared/components/mdx/motion/geometry')

    expect(clamp(1.4, 0, 1)).toBe(1)
    expect(clamp(-0.2, 0, 1)).toBe(0)
    expect(polar(0, 0, 10, 0)).toEqual({ x: 10, y: 0 })

    const path = monotonePath([
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 10 },
    ])
    expect(path).toMatch(/^M 0\.00 0\.00 C /)
    expect(path).toContain('C')
  })

  it('renders flow steps, tones and a replay control on the server', async () => {
    const { Flow, FlowStep } = await import('@/src/shared/components/mdx/flow')

    const html = render(
      h(
        Flow,
        withChildren({ label: 'Path', kicker: 'Fig. 01', caption: 'Caption' }, [
          h(FlowStep, { key: 'a', title: 'Gateway', note: 'Auth' }),
          h(FlowStep, { key: 'b', title: 'Service', note: 'Orchestration', tone: 'mint' }),
        ]),
      ),
    )

    expect(html).toContain('aria-label="Path"')
    expect(html).toContain('mdx-flow-node--mint')
    expect(html).toContain('Gateway')
    expect(html).toContain('mdx-anim-control')
    expect(html).toContain('Caption')
  })

  it('renders nested tree branches', async () => {
    const { Tree, TreeNode } = await import('@/src/shared/components/mdx/tree')

    const html = render(
      h(
        Tree,
        withChildren({ root: 'Root', label: 'Decision tree' }, [
          h(TreeNode, { key: 'a', title: 'Branch', tone: 'mint' }, [
            h(TreeNode, { key: 'a1', title: 'Leaf one', note: 'Note one' }),
            h(TreeNode, { key: 'a2', title: 'Leaf two' }),
          ]),
        ]),
      ),
    )

    expect(html).toContain('mdx-tree-root')
    expect(html).toContain('Branch')
    expect(html).toContain('Leaf one')
    expect(html).toContain('mdx-tree-node--mint')
  })

  it('renders matrix coordinates and legend notes', async () => {
    const { Matrix, MatrixItem } = await import('@/src/shared/components/mdx/matrix')

    const html = render(
      h(
        Matrix,
        withChildren({ label: 'Map', xLabel: 'X', yLabel: 'Y' }, [
          h(MatrixItem, { key: 'a', x: 0.8, y: 0.7, title: 'Eval', note: 'High value', tone: 'mint' }),
          h(MatrixItem, { key: 'b', x: 0.2, y: 0.3, title: 'Research' }),
        ]),
      ),
    )

    expect(html).toContain('left:80%')
    expect(html).toContain('bottom:70%')
    expect(html).toContain('High value')
    expect(html).toContain('mdx-matrix-item--mint')
  })

  it('renders bars with a hidden data table', async () => {
    const { Bar, Bars } = await import('@/src/shared/components/mdx/bars')

    const html = render(
      h(
        Bars,
        withChildren({ label: 'Context windows', max: 200 }, [
          h(Bar, { key: 'a', label: 'Model A', value: 128, unit: 'k' }),
          h(Bar, { key: 'b', label: 'Model B', value: 200, unit: 'k', tone: 'mint' }),
        ]),
      ),
    )

    expect(html).toContain('mdx-sr-only')
    expect(html).toContain('Context windows')
    expect(html).toContain('Model A')
    expect(html).toContain('--mdx-w')
    expect(html).toContain('mdx-bar-fill--mint')
  })

  it('renders curve points and a monotone SVG path', async () => {
    const { Curve, CurvePoint } = await import('@/src/shared/components/mdx/curve')

    const html = render(
      h(
        Curve,
        withChildren({ label: 'Trend', xLabel: 'Scale', yLabel: 'Loss' }, [
          h(CurvePoint, { key: 'a', x: 0.1, y: 0.8, label: 'Early' }),
          h(CurvePoint, { key: 'b', x: 0.9, y: 0.3, label: 'Late', tone: 'amber' }),
        ]),
      ),
    )

    expect(html).toContain('mdx-curve-path')
    expect(html).toContain('mdx-curve-dot--amber')
    expect(html).toContain('Early')
    expect(html).toContain('Trend')
  })

  it('switches before/after content and keeps the wipe variant keyboard-accessible', async () => {
    const { After, Before, BeforeAfter } = await import('@/src/shared/components/mdx/before-after')

    const content = [
      h(Before, { children: h('ul', null, h('li', null, 'Old')) }),
      h(After, { children: h('ul', null, h('li', null, 'New')) }),
    ]

    const switchHtml = render(h(BeforeAfter, withChildren({ label: 'Compare' }, content)))
    expect(switchHtml).toContain('aria-pressed="true"')
    expect(switchHtml).toContain('Old')
    expect(switchHtml).toContain('New')

    const wipeHtml = render(h(BeforeAfter, withChildren({ label: 'Compare', variant: 'wipe' as const }, content)))
    expect(wipeHtml).toContain('type="range"')
    expect(wipeHtml).toContain('mdx-ba-divider')
  })

  it('renders sequence steps with aria-current and the active note', async () => {
    const { Sequence, SequenceItem } = await import('@/src/shared/components/mdx/sequence')

    const html = render(
      h(
        Sequence,
        withChildren({ label: 'Roadmap' }, [
          h(SequenceItem, { key: 'a', date: '2024', title: 'Research', note: 'Define the task' }),
          h(SequenceItem, { key: 'b', date: '2025', title: 'Pilot', note: 'Small traffic' }),
        ]),
      ),
    )

    expect(html).toContain('aria-current="step"')
    expect(html).toContain('Research')
    expect(html).toContain('Define the task')
    expect(html).toContain('01')
  })
})
