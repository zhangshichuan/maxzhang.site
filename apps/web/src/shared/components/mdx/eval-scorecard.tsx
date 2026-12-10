'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx, variantClass } from './motion/tones'
import { InstrumentControls, SegmentedControl } from './instruments/controls'
import { formatNumber } from './instruments/format'

type Severity = 'high' | 'medium' | 'low'

interface EvalCase {
  category: string
  severity: Severity
  count: number
  example?: string
}

interface EvalScorecardProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  average: number
  threshold?: number
  defaultView?: 'average' | 'distribution'
  cases: readonly EvalCase[]
}

const severities: Severity[] = ['high', 'medium', 'low']

/**
 * The average score and the failure distribution, side by side.
 *
 * A single pass rate can hide a cluster of high-severity failures. The reader
 * toggles between the headline number and the shape of the failures, then opens
 * one cell to read an example.
 */
export function EvalScorecard({
  label,
  caption,
  kicker,
  title,
  average,
  threshold = 80,
  defaultView = 'average',
  cases,
}: EvalScorecardProps) {
  const t = useTranslations('Mdx')
  const [mode, setMode] = useState<'average' | 'distribution'>(defaultView)
  const [selected, setSelected] = useState<string | null>(() => {
    const first = cases.find((item) => item.example)
    return first ? `${first.category}-${first.severity}` : null
  })

  const categories = useMemo(() => [...new Set(cases.map((item) => item.category))], [cases])
  const total = cases.reduce((sum, item) => sum + item.count, 0)
  const high = cases.filter((item) => item.severity === 'high').reduce((sum, item) => sum + item.count, 0)
  const passed = average >= threshold
  const selectedCase = cases.find((item) => `${item.category}-${item.severity}` === selected)

  if (cases.length === 0) return null

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-eval-figure"
    >
      <div className="mdx-eval">
        <div className="mdx-eval-summary">
          <span className={cx('mdx-eval-score', passed ? 'is-pass' : 'is-fail')}>
            {average}
            <span>/100</span>
          </span>
          <span className={cx('mdx-eval-chip', passed ? 'is-pass' : 'is-fail')}>
            {passed ? t('passedThreshold') : t('belowThreshold')}
          </span>
          <span className="mdx-eval-chip">{t('highSeverityCount', { count: high })}</span>
          <span className="mdx-eval-chip">{t('totalCases', { count: formatNumber(total) })}</span>
        </div>

        <InstrumentControls label={t('animationControls')}>
          <SegmentedControl
            label={t('view')}
            value={mode}
            options={[
              { value: 'average', label: t('average') },
              { value: 'distribution', label: t('distribution') },
            ]}
            onChange={setMode}
          />
        </InstrumentControls>

        {mode === 'average' ? (
          <div className="mdx-eval-average">
            <p>{t('averageExplanation')}</p>
            {passed && high > 0 ? <p className="mdx-eval-warning">{t('averageHidesHigh', { count: high })}</p> : null}
          </div>
        ) : (
          <div className="mdx-eval-distribution">
            <div className="mdx-eval-table-wrap">
              <table className="mdx-eval-table">
                <caption className="mdx-sr-only">{label}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t('category')}</th>
                    {severities.map((severity) => (
                      <th scope="col" key={severity}>
                        {t(`severity_${severity}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category}>
                      <th scope="row">{category}</th>
                      {severities.map((severity) => {
                        const item = cases.find((entry) => entry.category === category && entry.severity === severity)
                        const id = `${category}-${severity}`
                        return (
                          <td key={severity}>
                            <button
                              type="button"
                              className={cx(
                                variantClass('mdx-eval-cell', severity),
                                item && item.count > 0 && 'has-count',
                                selected === id && 'is-selected',
                              )}
                              aria-pressed={selected === id}
                              onClick={() => setSelected(selected === id ? null : id)}
                              disabled={!item || item.count === 0}
                            >
                              {item ? item.count : 0}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedCase ? (
              <div className="mdx-eval-detail">
                <span className="mdx-eval-detail-label">
                  {selectedCase.category} / {t(`severity_${selectedCase.severity}`)}
                </span>
                <p>{selectedCase.example ?? t('noExample')}</p>
              </div>
            ) : null}
          </div>
        )}

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('category')}</th>
              <th scope="col">{t('tableSeverity')}</th>
              <th scope="col">{t('tableCount')}</th>
              <th scope="col">{t('tableExample')}</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((item, index) => (
              <tr key={index}>
                <th scope="row">{item.category}</th>
                <td>{item.severity}</td>
                <td>{item.count}</td>
                <td>{item.example ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
