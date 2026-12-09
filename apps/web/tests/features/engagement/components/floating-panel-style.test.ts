import { afterEach, describe, expect, it, vi } from 'vitest'
import { quotePanelStyle } from '@/src/features/engagement/components/floating-panel-style'

function anchorAt(top: number, height = 24): DOMRect {
  return {
    x: 100,
    y: top,
    top,
    bottom: top + height,
    height,
    left: 100,
    right: 900,
    width: 800,
    toJSON: () => ({}),
  } as DOMRect
}

function setViewport(width: number, height: number) {
  vi.stubGlobal('window', { innerWidth: width, innerHeight: height })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('quotePanelStyle', () => {
  it('sizes the discussion panel from the viewport and centers it', () => {
    setViewport(1440, 900)

    const style = quotePanelStyle(anchorAt(400))

    expect(style).toMatchObject({ width: 1320, height: 852, left: 60, top: 24 })
  })

  it('caps the discussion panel on very large screens', () => {
    setViewport(1920, 1080)

    const style = quotePanelStyle(anchorAt(400))

    expect(style).toMatchObject({ width: 1320, height: 980, left: 300, top: 50 })
  })

  it('nearly fills a narrow viewport without horizontal overflow', () => {
    setViewport(390, 844)

    const style = quotePanelStyle(anchorAt(400))

    expect(style).toMatchObject({ width: 374, height: 828, left: 8, top: 8 })
  })

  it('keeps the first quote composer anchored and smaller than the discussion panel', () => {
    setViewport(1440, 900)

    const style = quotePanelStyle(anchorAt(400), true)

    expect(style).toMatchObject({ width: 760, height: 438, top: 438, left: 120 })
  })
})
