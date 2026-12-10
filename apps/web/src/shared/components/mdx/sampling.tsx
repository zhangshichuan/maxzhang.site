'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx } from './motion/tones'
import { ActionButton, InstrumentControls, RangeControl } from './instruments/controls'
import { formatPercent } from './instruments/format'
import { sampleFrom, samplingDistribution, type SamplingCandidate } from './instruments/math'

interface SamplingProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  candidates: readonly SamplingCandidate[]
  defaultTemperature?: number
  defaultTopK?: number
  defaultTopP?: number
}

/**
 * A small next-token distribution with the three controls that actually change
 * it: temperature, top-k, and top-p. The probabilities are computed from the
 * supplied logits, so the figure behaves like a tiny model instead of a
 * decorative bar chart.
 */
export function Sampling({
  label,
  caption,
  kicker,
  title,
  candidates,
  defaultTemperature = 0.8,
  defaultTopK,
  defaultTopP = 1,
}: SamplingProps) {
  const t = useTranslations('Mdx')
  const [temperature, setTemperature] = useState(defaultTemperature)
  const [topK, setTopK] = useState(defaultTopK ?? candidates.length)
  const [topP, setTopP] = useState(defaultTopP)
  const [sampled, setSampled] = useState<number | null>(null)

  const distribution = useMemo(
    () => samplingDistribution(candidates, temperature, topK, topP),
    [candidates, temperature, topK, topP],
  )

  if (candidates.length === 0) return null

  const maxBase = Math.max(...distribution.base, 0.0001)
  // Fixed precision keeps SSR markup and client hydration identical; raw float
  // percentages differ in their last digits between runtimes.
  const barWidth = (value: number) => `${((value / maxBase) * 100).toFixed(3)}%`
  const sampledToken = sampled === null ? null : candidates[sampled]?.token

  const sample = () => {
    const index = sampleFrom(distribution.kept, distribution.argmax)
    setSampled(index)
  }

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-sampling-figure"
    >
      <div className="mdx-sampling">
        <div className="mdx-sampling-head">
          <span className="mdx-sampling-prompt">{label}</span>
          <span className="mdx-sampling-result" role="status">
            {sampledToken ? t('sampledToken', { token: sampledToken }) : t('sampleHint')}
          </span>
        </div>

        <div className="mdx-sampling-rows" aria-hidden="true">
          {candidates.map((candidate, index) => {
            const kept = distribution.keptSet[index]
            return (
              <div
                className={cx('mdx-sampling-row', !kept && 'is-filtered', sampled === index && 'is-sampled')}
                key={candidate.token}
              >
                <span className="mdx-sampling-token">{candidate.token}</span>
                <span className="mdx-sampling-track">
                  <span className="mdx-sampling-base" style={{ width: barWidth(distribution.base[index]) }} />
                  <span className="mdx-sampling-fill" style={{ width: barWidth(distribution.kept[index]) }} />
                </span>
                <span className="mdx-sampling-value">{kept ? formatPercent(distribution.kept[index], 1) : '—'}</span>
              </div>
            )
          })}
        </div>

        <InstrumentControls label={t('animationControls')}>
          <RangeControl
            label={t('temperature')}
            value={temperature}
            min={0}
            max={2}
            step={0.05}
            onChange={setTemperature}
            format={(value) => value.toFixed(2)}
          />
          <RangeControl label={t('topK')} value={topK} min={1} max={candidates.length} onChange={setTopK} />
          <RangeControl
            label={t('topP')}
            value={topP}
            min={0.05}
            max={1}
            step={0.05}
            onChange={setTopP}
            format={(value) => formatPercent(value)}
          />
          <ActionButton onClick={sample}>{t('sample')}</ActionButton>
        </InstrumentControls>

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableToken')}</th>
              <th scope="col">{t('tableProbability')}</th>
              <th scope="col">{t('tableKept')}</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate, index) => (
              <tr key={candidate.token}>
                <th scope="row">{candidate.token}</th>
                <td>{formatPercent(distribution.kept[index], 1)}</td>
                <td>{distribution.keptSet[index] ? 'yes' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
