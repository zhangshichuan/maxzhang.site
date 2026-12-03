'use client'

import { useInView } from 'framer-motion'
import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { polar } from './motion/geometry'
import { PlaybackControls } from './motion/playback-controls'
import { cx, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface OrbitProps {
  label: string
  center: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  autoLoop?: boolean
  children: ReactNode
}

interface OrbitItemProps {
  title: string
  note?: ReactNode
  tone?: string
}

const MAX_ITEMS = 6
const CX = 360
const CY = 210
const RADIUS = 150

/** Marker child for `Orbit`. */
export function OrbitItem({ title }: OrbitItemProps) {
  return <>{title}</>
}

function collectItems(children: ReactNode): Array<ReactElement<OrbitItemProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<OrbitItemProps> => isValidElement<OrbitItemProps>(child))
    .filter((child) => 'title' in child.props)
    .slice(0, MAX_ITEMS)
}

/**
 * A hub with its surrounding parts. Spokes draw, satellites settle, and one
 * point travels around the boundary. This is composition, not a feedback loop.
 */
export function Orbit({ label, center, caption, kicker, title, autoLoop = false, children }: OrbitProps) {
  const scene = useSceneMotion()
  const items = collectItems(children)
  const [playing, setPlaying] = useState(true)
  const visible = useInView(scene.ref, { amount: 0.1 })

  if (items.length === 0) return null

  const positions = items.map((_, index) => polar(CX, CY, RADIUS, -90 + (360 * index) / items.length))
  const orbitDot = polar(CX, CY, RADIUS, -90 + 180 / items.length)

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
      className="mdx-orbit-figure"
    >
      <div className="mdx-orbit">
        <svg className="mdx-orbit-svg" viewBox="0 0 720 420" aria-hidden="true">
          <circle className="mdx-orbit-ring" cx={CX} cy={CY} r={RADIUS} />

          {positions.map((position, index) => (
            <line
              key={`spoke-${index}`}
              className="mdx-orbit-spoke mdx-draw-line"
              style={stagger(index)}
              x1={CX}
              y1={CY}
              x2={position.x}
              y2={position.y}
            />
          ))}

          <g
            className={cx(
              'mdx-orbit-spin',
              autoLoop && 'is-looping',
              autoLoop && (!playing || !visible) && 'is-paused',
            )}
          >
            <circle className="mdx-orbit-dot" cx={orbitDot.x} cy={orbitDot.y} r={5} />
          </g>

          <rect className="mdx-orbit-core" x={CX - 64} y={CY - 28} width={128} height={56} />
          <text className="mdx-orbit-center" x={CX} y={CY - 2} textAnchor="middle">
            {center}
          </text>
          <text className="mdx-orbit-center-note" x={CX} y={CY + 16} textAnchor="middle">
            center
          </text>

          {items.map((item, index) => {
            const position = positions[index]
            return (
              <g
                key={index}
                className={cx(toneClass('mdx-orbit-item', item.props.tone), 'mdx-reveal')}
                style={stagger(index)}
              >
                <rect x={position.x - 46} y={position.y - 15} width={92} height={30} />
                <text x={position.x} y={position.y + 4} textAnchor="middle">
                  {item.props.title}
                </text>
              </g>
            )
          })}
        </svg>

        <ul className="mdx-anim-legend">
          {items.map((item, index) => (
            <li key={index}>
              <span className="mdx-anim-legend-index">{String(index + 1).padStart(2, '0')}</span>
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
