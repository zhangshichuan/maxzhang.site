'use client'

import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { useTranslations } from '@/src/i18n/client'
import { AnimatedFigure } from './motion/animated-figure'
import { clamp, monotonePath } from './motion/geometry'
import { pad, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface CurveProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  xLabel?: string
  yLabel?: string
  children: ReactNode
}

interface CurvePointProps {
  x: number
  y: number
  label?: string
  note?: ReactNode
  tone?: string
}

const MAX_POINTS = 8
const WIDTH = 720
const HEIGHT = 320
const PAD = { top: 28, right: 24, bottom: 48, left: 58 }

export function CurvePoint({ x, y, label }: CurvePointProps) {
  return <span>{label ?? `${x}, ${y}`}</span>
}

function collectPoints(children: ReactNode): Array<ReactElement<CurvePointProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<CurvePointProps> => isValidElement<CurvePointProps>(child))
    .filter((child) => 'x' in child.props && 'y' in child.props)
    .slice(0, MAX_POINTS)
}

/**
 * A quiet line chart for trends and diminishing returns.
 *
 * The path uses monotone cubic interpolation so it never overshoots between
 * sparse points. Precise tabular data belongs in a Markdown table; this figure
 * is for the shape of a relationship.
 */
export function Curve({ label, caption, kicker, title, xLabel, yLabel, children }: CurveProps) {
  const t = useTranslations('Mdx')
  const scene = useSceneMotion()
  const rawPoints = collectPoints(children).map((point) => point.props)
  const points = rawPoints
    .map((point) => ({
      ...point,
      x: clamp(point.x, 0, 1),
      y: clamp(point.y, 0, 1),
    }))
    .sort((a, b) => a.x - b.x)

  if (points.length < 2) return null

  const plotWidth = WIDTH - PAD.left - PAD.right
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const mapped = points.map((point) => ({
    ...point,
    cx: PAD.left + point.x * plotWidth,
    cy: HEIGHT - PAD.bottom - point.y * plotHeight,
  }))
  const path = monotonePath(mapped.map((point) => ({ x: point.cx, y: point.cy })))
  const grid = [0, 0.33, 0.66, 1]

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
      className="mdx-curve-figure"
    >
      <div className="mdx-curve">
        <svg className="mdx-curve-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
          {grid.map((tick) => {
            const y = PAD.top + tick * plotHeight
            return <line key={tick} className="mdx-curve-grid" x1={PAD.left} y1={y} x2={WIDTH - PAD.right} y2={y} />
          })}

          <line
            className="mdx-curve-axis mdx-draw-x"
            x1={PAD.left}
            y1={HEIGHT - PAD.bottom}
            x2={WIDTH - PAD.right}
            y2={HEIGHT - PAD.bottom}
          />
          <line
            className="mdx-curve-axis mdx-draw-y"
            x1={PAD.left}
            y1={PAD.top}
            x2={PAD.left}
            y2={HEIGHT - PAD.bottom}
          />

          <path className="mdx-curve-path mdx-draw-path" d={path} pathLength={1} />

          {mapped.map((point, index) => (
            <g key={index} className="mdx-reveal" style={stagger(index)}>
              <circle className={toneClass('mdx-curve-dot', point.tone)} cx={point.cx} cy={point.cy} r={4} />
              {point.label ? (
                <text
                  className="mdx-curve-point-label"
                  x={point.cx}
                  y={point.cy - 12}
                  textAnchor={point.x > 0.82 ? 'end' : point.x < 0.18 ? 'start' : 'middle'}
                >
                  {point.label}
                </text>
              ) : null}
            </g>
          ))}

          {xLabel ? (
            <text className="mdx-curve-axis-label" x={WIDTH - PAD.right} y={HEIGHT - 12} textAnchor="end">
              {xLabel}
            </text>
          ) : null}
          {yLabel ? (
            <text className="mdx-curve-axis-label" x={PAD.left} y={PAD.top - 10} textAnchor="start">
              {yLabel}
            </text>
          ) : null}
        </svg>

        {points.some((point) => point.label || point.note) ? (
          <ul className="mdx-anim-legend">
            {points.map((point, index) =>
              point.label || point.note ? (
                <li key={index}>
                  <span className="mdx-anim-legend-index">{pad(index + 1)}</span>
                  <span className="mdx-anim-legend-main">
                    {point.label ? <strong>{point.label}</strong> : null}
                    {point.note ? <span>{point.note}</span> : null}
                  </span>
                </li>
              ) : null,
            )}
          </ul>
        ) : null}

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableX')}</th>
              <th scope="col">{t('tableY')}</th>
              <th scope="col">{t('tableLabel')}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point, index) => (
              <tr key={index}>
                <td>{point.x.toFixed(2)}</td>
                <td>{point.y.toFixed(2)}</td>
                <td>
                  {point.label ?? ''}
                  {point.note ? ` — ${point.note}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
