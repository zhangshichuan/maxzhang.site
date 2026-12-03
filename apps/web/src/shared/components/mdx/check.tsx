'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx } from './motion/tones'
import { ActionButton } from './instruments/controls'

interface CheckOption {
  text: string
  correct?: boolean
  explanation?: string
}

interface CheckProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  question: string
  options: readonly CheckOption[]
}

/**
 * Low-stakes retrieval practice. The reader commits to an answer, gets an
 * explanation, and can retry. Nothing is stored.
 */
export function Check({ label, caption, kicker, title, question, options }: CheckProps) {
  const t = useTranslations('Mdx')
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  if (options.length === 0) return null

  const correctIndex = options.findIndex((option) => option.correct)
  const isCorrect = submitted && selected === correctIndex
  const feedback = selected === null ? null : (options[selected]?.explanation ?? options[correctIndex]?.explanation)

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-check-figure"
    >
      <div className="mdx-check">
        <p className="mdx-check-question">{question}</p>

        <div className="mdx-check-options" role="group" aria-label={question}>
          {options.map((option, index) => {
            const chosen = selected === index
            const state = submitted && chosen ? (option.correct ? 'correct' : 'incorrect') : undefined
            return (
              <button
                key={index}
                type="button"
                className={cx(
                  'mdx-check-option',
                  chosen && 'is-selected',
                  state === 'correct' && 'is-correct',
                  state === 'incorrect' && 'is-incorrect',
                )}
                aria-pressed={chosen}
                onClick={() => {
                  setSelected(index)
                  setSubmitted(false)
                }}
              >
                <span className="mdx-check-index" aria-hidden="true">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option.text}</span>
              </button>
            )
          })}
        </div>

        <div className="mdx-check-actions">
          <ActionButton onClick={() => setSubmitted(true)} disabled={selected === null || submitted}>
            {t('check')}
          </ActionButton>
          {submitted ? (
            <ActionButton
              onClick={() => {
                setSelected(null)
                setSubmitted(false)
              }}
            >
              {t('tryAgain')}
            </ActionButton>
          ) : null}
        </div>

        {submitted && selected !== null ? (
          <div className={cx('mdx-check-feedback', isCorrect ? 'is-correct' : 'is-incorrect')} role="status">
            <strong>{isCorrect ? t('correct') : t('incorrect')}</strong>
            {feedback ? <p>{feedback}</p> : null}
          </div>
        ) : null}
      </div>
    </AnimatedFigure>
  )
}
