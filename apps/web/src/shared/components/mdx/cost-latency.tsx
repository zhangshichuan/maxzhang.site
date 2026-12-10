'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { toneClass } from './motion/tones'
import { InstrumentControls, SegmentedControl } from './instruments/controls'
import { formatCurrency, formatSeconds } from './instruments/format'

type CostTone = 'neutral' | 'mint' | 'amber' | 'danger'

interface CostSegment {
  label: string
  cost: number
  latency: number
  tone?: CostTone
}

interface CostScenario {
  name: string
  segments: readonly CostSegment[]
  p95?: number
}

interface CostLatencyProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  scenarios: readonly CostScenario[]
}

/**
 * Where the money and the milliseconds go for one request.
 *
 * Cost and latency share a legend but not a scale: cost is dollars, latency is
 * seconds. The two bars are compositions, so the reader can see that the
 * cheapest model is not always the fastest request.
 */
export function CostLatency({ label, caption, kicker, title, scenarios }: CostLatencyProps) {
  const t = useTranslations('Mdx')
  const [active, setActive] = useState(0)

  if (scenarios.length === 0) return null

  const scenario = scenarios[Math.min(active, scenarios.length - 1)]
  const totalCost = scenario.segments.reduce((sum, segment) => sum + segment.cost, 0)
  const totalLatency = scenario.segments.reduce((sum, segment) => sum + segment.latency, 0)

  const width = (value: number, total: number) => (total > 0 ? (value / total) * 100 : 0)

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-cost-figure"
    >
      <div className="mdx-cost">
        {scenarios.length > 1 ? (
          <InstrumentControls label={t('scenario')}>
            <SegmentedControl
              label={t('scenario')}
              value={String(active)}
              options={scenarios.map((item, index) => ({ value: String(index), label: item.name }))}
              onChange={(value) => setActive(Number(value))}
            />
          </InstrumentControls>
        ) : null}

        <div className="mdx-cost-block">
          <div className="mdx-cost-head">
            <span>{t('cost')}</span>
            <strong>{formatCurrency(totalCost)}</strong>
          </div>
          <div className="mdx-cost-bar" aria-hidden="true">
            {scenario.segments.map((segment, index) => (
              <span
                key={`${segment.label}-${index}`}
                className={toneClass('mdx-cost-seg', segment.tone)}
                style={{ width: `${width(segment.cost, totalCost)}%` }}
                title={`${segment.label}: ${formatCurrency(segment.cost)}`}
              />
            ))}
          </div>
        </div>

        <div className="mdx-cost-block">
          <div className="mdx-cost-head">
            <span>{t('latency')}</span>
            <strong>
              {formatSeconds(totalLatency)}
              {scenario.p95 ? <span className="mdx-cost-p95">P95 {formatSeconds(scenario.p95)}</span> : null}
            </strong>
          </div>
          <div className="mdx-cost-bar" aria-hidden="true">
            {scenario.segments.map((segment, index) => (
              <span
                key={`${segment.label}-${index}`}
                className={toneClass('mdx-cost-seg', segment.tone)}
                style={{ width: `${width(segment.latency, totalLatency)}%` }}
                title={`${segment.label}: ${formatSeconds(segment.latency)}`}
              />
            ))}
          </div>
        </div>

        <ul className="mdx-cost-legend">
          {scenario.segments.map((segment, index) => (
            <li key={`${segment.label}-${index}`}>
              <span className={toneClass('mdx-cost-dot', segment.tone)} aria-hidden="true" />
              <span>{segment.label}</span>
              <span className="mdx-cost-values">
                {formatCurrency(segment.cost)} · {formatSeconds(segment.latency)}
              </span>
            </li>
          ))}
        </ul>

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableSegment')}</th>
              <th scope="col">{t('cost')}</th>
              <th scope="col">{t('latency')}</th>
            </tr>
          </thead>
          <tbody>
            {scenario.segments.map((segment, index) => (
              <tr key={index}>
                <th scope="row">{segment.label}</th>
                <td>{formatCurrency(segment.cost)}</td>
                <td>{formatSeconds(segment.latency)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">{t('tableTotal')}</th>
              <td>{formatCurrency(totalCost)}</td>
              <td>{formatSeconds(totalLatency)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
