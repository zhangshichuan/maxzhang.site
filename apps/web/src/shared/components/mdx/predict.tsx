'use client'

import { useTranslations } from '@/src/i18n/client'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { useMemo, useRef, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { clamp, monotonePath } from './motion/geometry'
import { ActionButton } from './instruments/controls'
import { formatPercent } from './instruments/format'

interface PredictPoint {
  x: number
  y: number
  label?: string
}

interface PredictProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  points: readonly PredictPoint[]
  xLabel?: string
  yLabel?: string
}

const WIDTH = 720
const HEIGHT = 320
const PAD = { top: 24, right: 24, bottom: 48, left: 56 }

/**
 * Predict-before-reveal: the reader drags the points to guess the trend, then
 * reveals the actual series and the error. The guesses are deliberately not
 * seeded from the data; committing to a prior is the point.
 */
export function Predict({ label, caption, kicker, title, points, xLabel, yLabel }: PredictProps) {
  const t = useTranslations('Mdx')
  const [guesses, setGuesses] = useState<number[]>(() => points.map(() => 0.5))
  const [revealed, setRevealed] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const dragging = useRef<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const sorted = useMemo(
    () => points.map((point, index) => ({ ...point, index })).sort((left, right) => left.x - right.x),
    [points],
  )

  if (points.length < 2) return null

  const plotWidth = WIDTH - PAD.left - PAD.right
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const x = (value: number) => PAD.left + clamp(value, 0, 1) * plotWidth
  const y = (value: number) => HEIGHT - PAD.bottom - clamp(value, 0, 1) * plotHeight

  const guessPath = monotonePath(sorted.map((point) => ({ x: x(point.x), y: y(guesses[point.index]) })))
  const actualPath = monotonePath(sorted.map((point) => ({ x: x(point.x), y: y(point.y) })))

  const error = revealed
    ? points.reduce((sum, point, index) => sum + Math.abs(guesses[index] - point.y), 0) / points.length
    : null

  const updateFromPointer = (index: number, event: PointerEvent<SVGCircleElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const viewY = ((event.clientY - rect.top) / rect.height) * HEIGHT
    const value = 1 - (viewY - PAD.top) / plotHeight
    setGuesses((current) => current.map((guess, item) => (item === index ? clamp(value, 0, 1) : guess)))
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<SVGCircleElement>) => {
    const step = 0.02
    let next = guesses[index]
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next += step
    else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next -= step
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = 1
    else return

    event.preventDefault()
    setGuesses((current) => current.map((guess, item) => (item === index ? clamp(next, 0, 1) : guess)))
  }

  const reset = () => {
    setGuesses(points.map(() => 0.5))
    setRevealed(false)
    setActive(null)
  }

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-predict-figure"
      toolbar={
        <div className="mdx-predict-actions">
          <ActionButton onClick={() => setRevealed(true)} disabled={revealed}>
            {t('reveal')}
          </ActionButton>
          <ActionButton onClick={reset}>{t('reset')}</ActionButton>
        </div>
      }
    >
      <div className="mdx-predict">
        <div className="mdx-predict-head">
          <span>{t('guessHint')}</span>
          {error !== null ? (
            <span className="mdx-predict-error">{t('meanError', { value: formatPercent(error, 1) })}</span>
          ) : null}
        </div>

        <svg
          ref={svgRef}
          className="mdx-predict-svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="group"
          aria-label={label}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <line
              key={tick}
              className="mdx-predict-grid"
              x1={PAD.left}
              y1={PAD.top + tick * plotHeight}
              x2={WIDTH - PAD.right}
              y2={PAD.top + tick * plotHeight}
            />
          ))}
          <line
            className="mdx-predict-axis"
            x1={PAD.left}
            y1={HEIGHT - PAD.bottom}
            x2={WIDTH - PAD.right}
            y2={HEIGHT - PAD.bottom}
          />
          <line className="mdx-predict-axis" x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={HEIGHT - PAD.bottom} />

          <path className="mdx-predict-guess" d={guessPath} />
          {revealed ? <path className="mdx-predict-actual" d={actualPath} /> : null}

          {revealed
            ? sorted.map((point) => (
                <circle
                  key={`actual-${point.index}`}
                  className="mdx-predict-actual-dot"
                  cx={x(point.x)}
                  cy={y(point.y)}
                  r={4}
                />
              ))
            : null}

          {sorted.map((point) => {
            const guess = guesses[point.index]
            return (
              <g className="mdx-predict-handle" key={point.index} transform={`translate(${x(point.x)} ${y(guess)})`}>
                <circle
                  className="mdx-predict-hit"
                  r={16}
                  role="slider"
                  tabIndex={0}
                  aria-label={point.label ?? `${label} ${point.index + 1}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(guess * 100)}
                  onPointerDown={(event) => {
                    event.preventDefault()
                    dragging.current = point.index
                    setActive(point.index)
                    event.currentTarget.setPointerCapture(event.pointerId)
                    updateFromPointer(point.index, event)
                  }}
                  onPointerMove={(event) => {
                    if (dragging.current === point.index) updateFromPointer(point.index, event)
                  }}
                  onPointerUp={(event) => {
                    dragging.current = null
                    setActive(null)
                    event.currentTarget.releasePointerCapture(event.pointerId)
                  }}
                  onFocus={() => setActive(point.index)}
                  onBlur={() => setActive(null)}
                  onKeyDown={(event) => handleKeyDown(point.index, event)}
                />
                <circle className="mdx-predict-dot" r={active === point.index ? 8 : 6} />
                {point.label ? (
                  <text className="mdx-predict-label" x={0} y={-14} textAnchor="middle">
                    {point.label}
                  </text>
                ) : null}
              </g>
            )
          })}

          {xLabel ? (
            <text className="mdx-predict-axis-label" x={WIDTH - PAD.right} y={HEIGHT - 12} textAnchor="end">
              {xLabel}
            </text>
          ) : null}
          {yLabel ? (
            <text className="mdx-predict-axis-label" x={PAD.left} y={PAD.top - 8} textAnchor="start">
              {yLabel}
            </text>
          ) : null}
        </svg>

        <div className="mdx-predict-legend">
          <span className="mdx-predict-legend-item is-guess">{t('yourGuess')}</span>
          {revealed ? <span className="mdx-predict-legend-item is-actual">{t('actual')}</span> : null}
        </div>

        {revealed ? (
          <table className="mdx-sr-only">
            <caption>{label}</caption>
            <thead>
              <tr>
                <th scope="col">{t('tablePoint')}</th>
                <th scope="col">{t('actual')}</th>
                <th scope="col">{t('tableGuess')}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point, index) => (
                <tr key={index}>
                  <th scope="row">{point.label ?? index + 1}</th>
                  <td>{formatPercent(point.y)}</td>
                  <td>{formatPercent(guesses[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </AnimatedFigure>
  )
}
