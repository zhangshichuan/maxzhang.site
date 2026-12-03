'use client'

import { useInView } from 'framer-motion'
import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { polar } from './motion/geometry'
import { PlaybackControls } from './motion/playback-controls'
import { cx, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface LoopProps {
  label: string
  center: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  autoLoop?: boolean
  children: ReactNode
}

interface LoopNodeProps {
  title: string
  note?: ReactNode
  tone?: string
}

const MAX_NODES = 6
const CX = 360
const CY = 210
const RADIUS = 130

/** Marker child for `Loop`. */
export function LoopNode({ title }: LoopNodeProps) {
  return <>{title}</>
}

function collectNodes(children: ReactNode): Array<ReactElement<LoopNodeProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<LoopNodeProps> => isValidElement<LoopNodeProps>(child))
    .filter((child) => 'title' in child.props)
    .slice(0, MAX_NODES)
}

/**
 * A feedback cycle. The ring draws once, nodes settle in order, and a single
 * mint point makes one revolution. Continuous motion is opt-in with `autoLoop`.
 */
export function Loop({ label, center, caption, kicker, title, autoLoop = false, children }: LoopProps) {
  const scene = useSceneMotion()
  const nodes = collectNodes(children)
  const [playing, setPlaying] = useState(true)
  const visible = useInView(scene.ref, { amount: 0.1 })

  if (nodes.length === 0) return null

  const positions = nodes.map((_, index) => polar(CX, CY, RADIUS, -90 + (360 * index) / nodes.length))
  const orbitDot = polar(CX, CY, RADIUS, -90 + 180 / nodes.length)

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
      toolbar={
        <PlaybackControls
          onReplay={scene.replay}
          playing={autoLoop ? playing : undefined}
          onPlayPause={autoLoop ? () => setPlaying((value) => !value) : undefined}
        />
      }
      className="mdx-loop-figure"
    >
      <div className="mdx-loop">
        <svg className="mdx-loop-svg" viewBox="0 0 720 420" aria-hidden="true">
          <circle className="mdx-loop-ring" cx={CX} cy={CY} r={RADIUS} />
          <circle className="mdx-loop-inner" cx={CX} cy={CY} r={RADIUS - 42} />

          <g
            className={cx(
              'mdx-orbit-spin',
              autoLoop && 'is-looping',
              autoLoop && (!playing || !visible) && 'is-paused',
            )}
          >
            <circle className="mdx-orbit-dot" cx={orbitDot.x} cy={orbitDot.y} r={5} />
          </g>

          {nodes.map((node, index) => {
            const position = positions[index]
            return (
              <g
                key={index}
                className={cx(toneClass('mdx-loop-node', node.props.tone), 'mdx-reveal')}
                style={stagger(index)}
              >
                <rect x={position.x - 43} y={position.y - 15} width={86} height={30} />
                <text x={position.x} y={position.y + 4} textAnchor="middle">
                  {node.props.title}
                </text>
              </g>
            )
          })}

          <text className="mdx-loop-center" x={CX} y={CY + 4} textAnchor="middle">
            {center}
          </text>
          <text className="mdx-loop-center-note" x={CX} y={CY + 22} textAnchor="middle">
            feedback loop
          </text>
        </svg>

        <ul className="mdx-anim-legend">
          {nodes.map((node, index) => (
            <li key={index}>
              <span className="mdx-anim-legend-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="mdx-anim-legend-main">
                <strong>{node.props.title}</strong>
                {node.props.note ? <span>{node.props.note}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </AnimatedFigure>
  )
}
