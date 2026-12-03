'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx } from './motion/tones'
import { estimateTokens, formatNumber } from './instruments/format'
import { diffWords } from './instruments/math'

interface PromptDiffProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  before: string
  after: string
  beforeTokens?: number
  afterTokens?: number
}

/**
 * A two-column, word-level diff of two prompts. Token counts are exact only
 * when the author supplies them; otherwise they are labelled as estimates.
 */
export function PromptDiff({
  label,
  caption,
  kicker,
  title,
  before,
  after,
  beforeTokens,
  afterTokens,
}: PromptDiffProps) {
  const t = useTranslations('Mdx')
  const tokens = useMemo(() => diffWords(before, after), [before, after])
  const estimated = beforeTokens === undefined || afterTokens === undefined
  const beforeCount = beforeTokens ?? estimateTokens(before)
  const afterCount = afterTokens ?? estimateTokens(after)
  const delta = afterCount - beforeCount
  const beforeParts = tokens.filter((token) => token.type !== 'add')
  const afterParts = tokens.filter((token) => token.type !== 'remove')

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-diff-figure"
    >
      <div className="mdx-diff">
        <div className="mdx-diff-summary">
          <span>
            {t('before')} {estimated ? '≈' : ''}
            {formatNumber(beforeCount)} tok
          </span>
          <span aria-hidden="true">→</span>
          <span>
            {t('after')} {estimated ? '≈' : ''}
            {formatNumber(afterCount)} tok
          </span>
          <span className={cx('mdx-diff-delta', delta > 0 ? 'is-add' : delta < 0 ? 'is-remove' : 'is-same')}>
            {delta > 0 ? '+' : ''}
            {formatNumber(delta)}
          </span>
        </div>

        <div className="mdx-diff-grid">
          <div className="mdx-diff-col">
            <span className="mdx-diff-col-head">{t('before')}</span>
            <pre className="mdx-diff-code" aria-label={`${label} — ${t('before')}`}>
              {beforeParts.map((token, index) =>
                token.type === 'remove' ? <del key={index}>{token.text}</del> : <span key={index}>{token.text}</span>,
              )}
            </pre>
          </div>
          <div className="mdx-diff-col">
            <span className="mdx-diff-col-head">{t('after')}</span>
            <pre className="mdx-diff-code" aria-label={`${label} — ${t('after')}`}>
              {afterParts.map((token, index) =>
                token.type === 'add' ? <ins key={index}>{token.text}</ins> : <span key={index}>{token.text}</span>,
              )}
            </pre>
          </div>
        </div>

        <div className="mdx-diff-legend">
          <span className="mdx-diff-legend-item is-remove">{t('removed')}</span>
          <span className="mdx-diff-legend-item is-add">{t('added')}</span>
          {estimated ? <span className="mdx-diff-estimate">{t('tokenEstimate')}</span> : null}
        </div>
      </div>
    </AnimatedFigure>
  )
}
