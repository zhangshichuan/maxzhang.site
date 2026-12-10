'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx } from './motion/tones'
import { InstrumentControls, SegmentedControl } from './instruments/controls'
import { formatPercent } from './instruments/format'

interface RagChunk {
  label: string
  score: number
  used: boolean
  text?: string
}

interface RagScenario {
  name: string
  query: string
  chunks: readonly RagChunk[]
  answer: string
  note?: string
}

interface RAGInspectorProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  scenarios: readonly RagScenario[]
}

/**
 * Retrieval quality is not visible in the final answer; this figure keeps the
 * query, the ranked chunks and the answer on one screen. Switching the scenario
 * shows how the same question degrades when the wrong chunks are retrieved.
 */
export function RAGInspector({ label, caption, kicker, title, scenarios }: RAGInspectorProps) {
  const t = useTranslations('Mdx')
  const [active, setActive] = useState(0)
  const [selected, setSelected] = useState(0)

  if (scenarios.length === 0) return null

  const scenario = scenarios[Math.min(active, scenarios.length - 1)]
  const chunks = [...scenario.chunks].sort((left, right) => right.score - left.score)
  const selectedChunk = chunks[Math.min(selected, chunks.length - 1)]

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-rag-figure"
    >
      <div className="mdx-rag">
        {scenarios.length > 1 ? (
          <InstrumentControls label={t('scenario')}>
            <SegmentedControl
              label={t('scenario')}
              value={String(active)}
              options={scenarios.map((item, index) => ({ value: String(index), label: item.name }))}
              onChange={(value) => {
                setActive(Number(value))
                setSelected(0)
              }}
            />
          </InstrumentControls>
        ) : null}

        <div className="mdx-rag-query">
          <span className="mdx-rag-label">{t('query')}</span>
          <p>{scenario.query}</p>
        </div>

        <div className="mdx-rag-chunks">
          <span className="mdx-rag-label">{t('retrievedChunks')}</span>
          <ol>
            {chunks.map((chunk, index) => (
              <li key={`${chunk.label}-${index}`}>
                <button
                  type="button"
                  className={cx('mdx-rag-chunk', !chunk.used && 'is-unused', selected === index && 'is-selected')}
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
                >
                  <span className="mdx-rag-rank">{String(index + 1).padStart(2, '0')}</span>
                  <span className="mdx-rag-chunk-main">
                    <span className="mdx-rag-chunk-label">{chunk.label}</span>
                    <span className="mdx-rag-score">
                      <span className="mdx-rag-score-track">
                        <span
                          className="mdx-rag-score-fill"
                          style={{ width: `${Math.min(Math.max(chunk.score, 0), 1) * 100}%` }}
                        />
                      </span>
                      <span>{formatPercent(chunk.score)}</span>
                    </span>
                  </span>
                  <span className={cx('mdx-rag-used', chunk.used ? 'is-used' : 'is-unused')}>
                    {chunk.used ? t('used') : t('unused')}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {selectedChunk?.text ? (
          <div className="mdx-rag-chunk-text">
            <span className="mdx-rag-label">{selectedChunk.label}</span>
            <p>{selectedChunk.text}</p>
          </div>
        ) : null}

        <div className="mdx-rag-answer">
          <span className="mdx-rag-label">{t('answer')}</span>
          <p>{scenario.answer}</p>
          {scenario.note ? <span className="mdx-rag-note">{scenario.note}</span> : null}
        </div>

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableRank')}</th>
              <th scope="col">{t('tableChunk')}</th>
              <th scope="col">{t('tableScore')}</th>
              <th scope="col">{t('tableUsed')}</th>
            </tr>
          </thead>
          <tbody>
            {chunks.map((chunk, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <th scope="row">{chunk.label}</th>
                <td>{formatPercent(chunk.score)}</td>
                <td>{chunk.used ? 'yes' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
