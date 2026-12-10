'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx, toneClass } from './motion/tones'
import { clamp } from './motion/geometry'
import { InstrumentControls, RangeControl } from './instruments/controls'
import { formatCurrency } from './instruments/format'

type ModelTone = 'mint' | 'amber' | 'neutral'

interface FrontierModel {
  name: string
  quality: number
  cost: number
  tone?: ModelTone
}

interface ModelFrontierProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  models: readonly FrontierModel[]
  defaultThreshold?: number
  xLabel?: string
  yLabel?: string
}

const WIDTH = 720
const HEIGHT = 340
const PAD = { top: 24, right: 28, bottom: 48, left: 58 }

/**
 * Cost vs quality, with a quality threshold. The threshold turns a passive
 * model comparison into a product decision: which models clear the bar, and
 * which is the cheapest one that does?
 */
export function ModelFrontier(props: ModelFrontierProps) {
  const t = useTranslations('Mdx')
  const {
    label,
    caption,
    kicker,
    title,
    models,
    defaultThreshold = 70,
    xLabel = t('axisCost'),
    yLabel = t('quality'),
  } = props
  const [threshold, setThreshold] = useState(clamp(defaultThreshold, 0, 100))

  if (models.length === 0) return null

  const maxCost = Math.max(...models.map((model) => model.cost), 1) * 1.1
  const minQuality = Math.max(0, Math.min(...models.map((model) => model.quality)) - 10)
  const maxQuality = 100
  const plotWidth = WIDTH - PAD.left - PAD.right
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const x = (cost: number) => PAD.left + (cost / maxCost) * plotWidth
  const y = (quality: number) =>
    HEIGHT -
    PAD.bottom -
    ((clamp(quality, minQuality, maxQuality) - minQuality) / (maxQuality - minQuality)) * plotHeight
  const thresholdY = y(threshold)

  const qualified = models.filter((model) => model.quality >= threshold)
  const cheapest = qualified.reduce<FrontierModel | null>(
    (best, model) => (!best || model.cost < best.cost ? model : best),
    null,
  )

  const pareto = [...models]
    .sort((left, right) => left.cost - right.cost)
    .reduce<FrontierModel[]>((frontier, model) => {
      const previous = frontier[frontier.length - 1]
      if (!previous || model.quality > previous.quality) frontier.push(model)
      return frontier
    }, [])

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-frontier-figure"
    >
      <div className="mdx-frontier">
        <div className="mdx-frontier-head">
          <span>
            {qualified.length} / {models.length} {t('qualified')}
          </span>
          <span className="mdx-frontier-cheapest">
            {cheapest ? `${t('cheapest')}: ${cheapest.name} · ${formatCurrency(cheapest.cost)}` : t('noneQualified')}
          </span>
        </div>

        <svg className="mdx-frontier-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <line
              key={tick}
              className="mdx-frontier-grid"
              x1={PAD.left}
              y1={PAD.top + tick * plotHeight}
              x2={WIDTH - PAD.right}
              y2={PAD.top + tick * plotHeight}
            />
          ))}

          <line
            className="mdx-frontier-axis"
            x1={PAD.left}
            y1={HEIGHT - PAD.bottom}
            x2={WIDTH - PAD.right}
            y2={HEIGHT - PAD.bottom}
          />
          <line className="mdx-frontier-axis" x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={HEIGHT - PAD.bottom} />

          <line
            className="mdx-frontier-threshold"
            x1={PAD.left}
            y1={thresholdY}
            x2={WIDTH - PAD.right}
            y2={thresholdY}
          />
          <text className="mdx-frontier-threshold-label" x={WIDTH - PAD.right} y={thresholdY - 8} textAnchor="end">
            {t('threshold')} {threshold}
          </text>

          {pareto.length > 1 ? (
            <polyline
              className="mdx-frontier-pareto"
              points={pareto.map((model) => `${x(model.cost)},${y(model.quality)}`).join(' ')}
            />
          ) : null}

          {models.map((model) => {
            const isQualified = model.quality >= threshold
            return (
              <g
                key={model.name}
                className={cx(toneClass('mdx-frontier-point', model.tone), !isQualified && 'is-muted')}
              >
                <circle cx={x(model.cost)} cy={y(model.quality)} r={isQualified ? 6 : 4.5} />
                <text x={x(model.cost)} y={y(model.quality) - 11} textAnchor="middle">
                  {model.name}
                </text>
                <title>{`${model.name}: ${model.quality}/100, ${formatCurrency(model.cost)}`}</title>
              </g>
            )
          })}

          <text className="mdx-frontier-axis-label" x={WIDTH - PAD.right} y={HEIGHT - 12} textAnchor="end">
            {xLabel}
          </text>
          <text className="mdx-frontier-axis-label" x={PAD.left} y={PAD.top - 8} textAnchor="start">
            {yLabel}
          </text>
        </svg>

        <InstrumentControls label={t('animationControls')}>
          <RangeControl
            label={t('threshold')}
            value={threshold}
            min={0}
            max={100}
            onChange={setThreshold}
            format={(value) => `${value}`}
          />
        </InstrumentControls>

        <ul className="mdx-frontier-legend">
          {models.map((model) => (
            <li key={model.name} className={cx(model.quality < threshold && 'is-muted')}>
              <span className={toneClass('mdx-frontier-dot', model.tone)} aria-hidden="true" />
              <span>{model.name}</span>
              <span className="mdx-frontier-values">
                {model.quality} · {formatCurrency(model.cost)}
              </span>
            </li>
          ))}
        </ul>

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableModel')}</th>
              <th scope="col">{t('quality')}</th>
              <th scope="col">{t('cost')}</th>
              <th scope="col">{t('tableQualified')}</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.name}>
                <th scope="row">{model.name}</th>
                <td>{model.quality}</td>
                <td>{formatCurrency(model.cost)}</td>
                <td>{model.quality >= threshold ? 'yes' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
