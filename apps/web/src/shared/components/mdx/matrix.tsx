'use client'

import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { clamp } from './motion/geometry'
import { ReplayButton } from './motion/playback-controls'
import { cx, pad, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface MatrixProps {
  label: string
  xLabel?: ReactNode
  yLabel?: ReactNode
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  children: ReactNode
}

interface MatrixItemProps {
  x: number
  y: number
  title: ReactNode
  note?: ReactNode
  tone?: string
}

const MAX_ITEMS = 6

/** Marker child for `Matrix`. */
export function MatrixItem({ title }: MatrixItemProps) {
  return <>{title}</>
}

function collectItems(children: ReactNode): Array<ReactElement<MatrixItemProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<MatrixItemProps> => isValidElement<MatrixItemProps>(child))
    .filter((child) => 'x' in child.props && 'y' in child.props && 'title' in child.props)
    .slice(0, MAX_ITEMS)
}

/**
 * A 2x2 positioning map. Coordinates are normalized to 0–1; the component
 * clamps them so a label never falls off the plot.
 */
export function Matrix({ label, xLabel, yLabel, caption, kicker, title, children }: MatrixProps) {
  const scene = useSceneMotion()
  const items = collectItems(children)

  if (items.length === 0) return null

  return (
    <AnimatedFigure
      ref={scene.ref}
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      motion={scene.motion}
      state={scene.state}
      replayKey={scene.replayKey}
      toolbar={<ReplayButton onClick={scene.replay} />}
      className="mdx-matrix-figure"
    >
      <div className="mdx-matrix">
        {yLabel ? (
          <div className="mdx-matrix-axes mdx-matrix-axes--top" aria-hidden="true">
            <span className="mdx-matrix-y-label">{yLabel}</span>
          </div>
        ) : null}

        <div className="mdx-matrix-plot" aria-hidden="true">
          <span className="mdx-matrix-axis mdx-matrix-axis--x mdx-draw-x" />
          <span className="mdx-matrix-axis mdx-matrix-axis--y mdx-draw-y" />
          <span className="mdx-matrix-cross mdx-matrix-cross--x" />
          <span className="mdx-matrix-cross mdx-matrix-cross--y" />

          {items.map((item, index) => {
            const x = clamp(item.props.x, 0.08, 0.92)
            const y = clamp(item.props.y, 0.08, 0.92)
            return (
              <div
                key={index}
                className={cx(toneClass('mdx-matrix-item', item.props.tone), 'mdx-fade')}
                style={stagger(index, { left: `${x * 100}%`, bottom: `${y * 100}%` })}
              >
                <span className="mdx-matrix-index">{pad(index + 1)}</span>
                <span className="mdx-matrix-title">{item.props.title}</span>
              </div>
            )
          })}
        </div>

        {xLabel ? (
          <div className="mdx-matrix-axes mdx-matrix-axes--bottom" aria-hidden="true">
            <span className="mdx-matrix-x-label">{xLabel}</span>
          </div>
        ) : null}

        <ul className="mdx-anim-legend">
          {items.map((item, index) => (
            <li key={index}>
              <span className="mdx-anim-legend-index">{pad(index + 1)}</span>
              <span className="mdx-anim-legend-main">
                <strong>{item.props.title}</strong>
                {item.props.note ? <span>{item.props.note}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </AnimatedFigure>
  )
}
