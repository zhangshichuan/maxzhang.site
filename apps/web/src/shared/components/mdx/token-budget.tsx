'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx, toneClass } from './motion/tones'
import { InstrumentControls, RangeControl } from './instruments/controls'
import { formatNumber } from './instruments/format'

interface BudgetItem {
  label: string
  tokens: number
  score?: number
}

interface TokenBudgetProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  limit: number
  system?: number
  tools?: number
  outputReserve?: number
  history?: readonly BudgetItem[]
  retrieval?: readonly BudgetItem[]
}

type SegmentTone = 'neutral' | 'mint' | 'amber' | 'reserve'

interface Segment {
  key: string
  label: string
  tokens: number
  tone: SegmentTone
}

/**
 * The context window as a zero-sum budget.
 *
 * The reader adds conversation turns and retrieved chunks and watches the
 * window fill up. When it overflows, the component names what gets evicted
 * first instead of pretending the window is an infinite bucket.
 */
export function TokenBudget({
  label,
  caption,
  kicker,
  title,
  limit,
  system = 0,
  tools = 0,
  outputReserve = 0,
  history = [],
  retrieval = [],
}: TokenBudgetProps) {
  const t = useTranslations('Mdx')
  const safeLimit = Math.max(limit, 1)
  const [turns, setTurns] = useState(history.length)
  const [chunks, setChunks] = useState(retrieval.length)

  const rankedRetrieval = useMemo(
    () => [...retrieval].sort((left, right) => (right.score ?? 0) - (left.score ?? 0)),
    [retrieval],
  )
  const keptHistory = history.slice(Math.max(history.length - turns, 0))
  const keptRetrieval = rankedRetrieval.slice(0, chunks)

  const allSegments: Segment[] = [
    { key: 'system', label: t('systemPrompt'), tokens: system, tone: 'neutral' },
    { key: 'tools', label: t('toolSchemas'), tokens: tools, tone: 'neutral' },
    { key: 'output', label: t('outputReserve'), tokens: outputReserve, tone: 'reserve' },
    {
      key: 'history',
      label: t('conversation'),
      tokens: keptHistory.reduce((sum, item) => sum + item.tokens, 0),
      tone: 'mint',
    },
    {
      key: 'retrieval',
      label: t('retrievedContext'),
      tokens: keptRetrieval.reduce((sum, item) => sum + item.tokens, 0),
      tone: 'amber',
    },
  ]

  const segments = allSegments.filter((segment) => segment.tokens > 0)

  const total = segments.reduce((sum, segment) => sum + segment.tokens, 0)
  const scale = Math.max(total, safeLimit)
  const over = total > safeLimit
  const limitPercent = (safeLimit / scale) * 100

  const evictedHistory = history.slice(0, Math.max(history.length - turns, 0))
  const evictedRetrieval = rankedRetrieval.slice(chunks)

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-token-budget-figure"
    >
      <div className="mdx-token-budget">
        <div className="mdx-token-summary">
          <span className="mdx-token-total">
            {formatNumber(total)} <span>/ {formatNumber(safeLimit)}</span>
          </span>
          <span className={cx('mdx-token-status', over ? 'is-over' : 'is-ok')} role="status">
            {over ? t('overWindow', { tokens: formatNumber(total - safeLimit) }) : t('withinWindow')}
          </span>
        </div>

        <div className="mdx-token-bar" aria-hidden="true">
          {segments.map((segment) => (
            <span
              key={segment.key}
              className={toneClass('mdx-token-seg', segment.tone)}
              style={{ width: `${(segment.tokens / scale) * 100}%` }}
              title={`${segment.label}: ${formatNumber(segment.tokens)}`}
            />
          ))}
          <span className="mdx-token-limit" style={{ left: `${limitPercent}%` }} />
          {over ? <span className="mdx-token-overflow" style={{ left: `${limitPercent}%` }} /> : null}
        </div>

        <ul className="mdx-token-legend">
          {segments.map((segment) => (
            <li key={segment.key}>
              <span className={toneClass('mdx-token-dot', segment.tone)} aria-hidden="true" />
              <span>{segment.label}</span>
              <span className="mdx-token-count">{formatNumber(segment.tokens)}</span>
            </li>
          ))}
        </ul>

        <InstrumentControls label={t('animationControls')}>
          {history.length > 0 ? (
            <RangeControl
              label={t('recentTurns')}
              value={turns}
              min={0}
              max={history.length}
              onChange={setTurns}
              format={(value) => `${value} / ${history.length}`}
            />
          ) : null}
          {retrieval.length > 0 ? (
            <RangeControl
              label={t('topChunks')}
              value={chunks}
              min={0}
              max={retrieval.length}
              onChange={setChunks}
              format={(value) => `${value} / ${retrieval.length}`}
            />
          ) : null}
        </InstrumentControls>

        {evictedHistory.length > 0 || evictedRetrieval.length > 0 ? (
          <div className="mdx-token-evicted">
            <span className="mdx-token-evicted-label">{t('evicted')}</span>
            <ul>
              {evictedHistory.map((item) => (
                <li key={`history-${item.label}`}>{item.label}</li>
              ))}
              {evictedRetrieval.map((item) => (
                <li key={`retrieval-${item.label}`}>{item.label}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableSegment')}</th>
              <th scope="col">{t('tableTokens')}</th>
            </tr>
          </thead>
          <tbody>
            {segments.map((segment) => (
              <tr key={segment.key}>
                <th scope="row">{segment.label}</th>
                <td>{formatNumber(segment.tokens)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">{t('tableTotal')}</th>
              <td>{formatNumber(total)}</td>
            </tr>
            <tr>
              <th scope="row">{t('tableWindow')}</th>
              <td>{formatNumber(safeLimit)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
