'use client'

import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface BarsProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  max?: number
  children: ReactNode
}

interface BarProps {
  label: ReactNode
  value: number
  unit?: ReactNode
  note?: ReactNode
  tone?: string
}

const MAX_BARS = 8

/** Marker child for `Bars`. */
export function Bar({ label, value, unit }: BarProps) {
  return (
    <span>
      {label}: {value}
      {unit ? ` ${unit}` : ''}
    </span>
  )
}

function collectBars(children: ReactNode): Array<ReactElement<BarProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<BarProps> => isValidElement<BarProps>(child))
    .filter((child) => 'label' in child.props && 'value' in child.props)
    .slice(0, MAX_BARS)
}

/**
 * A small magnitude comparison. Bars grow once on entry; the exact numbers
 * also live in a visually hidden table so the chart is never the only source.
 */
export function Bars({ label, caption, kicker, title, max, children }: BarsProps) {
  const scene = useSceneMotion()
  const bars = collectBars(children)

  if (bars.length === 0) return null

  const values = bars.map((bar) => (Number.isFinite(bar.props.value) ? Math.max(bar.props.value, 0) : 0))
  const computedMax = max ?? Math.max(...values, 1) * 1.08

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
      className="mdx-bars-figure"
    >
      <div className="mdx-bars" aria-hidden="true">
        {bars.map((bar, index) => {
          const value = values[index]
          const width = computedMax > 0 ? Math.min((value / computedMax) * 100, 100) : 0
          return (
            <div className="mdx-bar-row" key={index}>
              <div className="mdx-bar-meta">
                <span className="mdx-bar-label">{bar.props.label}</span>
                {bar.props.note ? <span className="mdx-bar-note">{bar.props.note}</span> : null}
              </div>
              <div className="mdx-bar-track">
                <span
                  className={cx(toneClass('mdx-bar-fill', bar.props.tone), 'mdx-bar-grow')}
                  style={stagger(index, { '--mdx-w': `${width}%` })}
                />
              </div>
              <span className="mdx-bar-value">
                {value}
                {bar.props.unit ? <span className="mdx-bar-unit">{bar.props.unit}</span> : null}
              </span>
            </div>
          )
        })}
      </div>

      <table className="mdx-sr-only">
        <caption>{label}</caption>
        <tbody>
          {bars.map((bar, index) => (
            <tr key={index}>
              <th scope="row">{bar.props.label}</th>
              <td>
                {values[index]}
                {bar.props.unit ? ` ${bar.props.unit}` : ''}
                {bar.props.note ? ` — ${bar.props.note}` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AnimatedFigure>
  )
}
