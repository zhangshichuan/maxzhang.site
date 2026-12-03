import type { ReactNode } from 'react'
import { AnimatedFigure } from './motion/animated-figure'

interface SketchProps {
  src: string
  title: string
  label?: string
  caption?: ReactNode
  height?: number
  kicker?: ReactNode
  figureTitle?: ReactNode
}

/**
 * The escape hatch for a bespoke, per-article demo.
 *
 * The iframe is sandboxed without `allow-same-origin`, so the demo cannot read
 * the site's cookies, storage or DOM. Keep the demo's assets inline or load
 * them from an absolute URL; the iframe starts with an opaque origin.
 */
export function Sketch({ src, title, label, caption, height = 420, kicker, figureTitle }: SketchProps) {
  return (
    <AnimatedFigure
      kicker={kicker}
      title={figureTitle}
      label={label ?? title}
      caption={caption}
      className="mdx-instrument mdx-sketch-figure"
    >
      <div className="mdx-sketch">
        <iframe src={src} title={title} sandbox="allow-scripts" loading="lazy" style={{ height }} />
      </div>
    </AnimatedFigure>
  )
}
