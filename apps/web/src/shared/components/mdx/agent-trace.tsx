'use client'

import { useTranslations } from '@/src/i18n/client'
import type { KeyboardEvent, ReactNode } from 'react'
import { useRef, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { cx, variantClass } from './motion/tones'
import { StepButtons } from './instruments/controls'
import { formatNumber } from './instruments/format'

type TraceStatus = 'ok' | 'retry' | 'fail' | 'human'

interface TraceStep {
  type: string
  title: string
  detail?: string
  duration?: string
  tokens?: number
  status?: TraceStatus
}

interface AgentTraceProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  steps: readonly TraceStep[]
}

/**
 * A step-through agent trace: plan, tool call, observation, retry, answer.
 *
 * The list is the accessible representation; the active step drives the
 * highlight and the detail panel. Arrow keys, Home, and End move through the
 * trace without taking over the page's scroll.
 */
export function AgentTrace({ label, caption, kicker, title, steps }: AgentTraceProps) {
  const t = useTranslations('Mdx')
  const [active, setActive] = useState(0)
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  if (steps.length === 0) return null

  const select = (index: number, focus = false) => {
    const next = Math.min(Math.max(index, 0), steps.length - 1)
    setActive(next)
    if (focus) refs.current[next]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault()
        select(active + 1, true)
        break
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault()
        select(active - 1, true)
        break
      case 'Home':
        event.preventDefault()
        select(0, true)
        break
      case 'End':
        event.preventDefault()
        select(steps.length - 1, true)
        break
    }
  }

  const activeStep = steps[active]

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      toolbar={
        <StepButtons
          index={active}
          count={steps.length}
          onPrevious={() => select(active - 1)}
          onNext={() => select(active + 1)}
          previousLabel={t('previous')}
          nextLabel={t('next')}
        />
      }
      className="mdx-instrument mdx-trace-figure"
    >
      <div className="mdx-trace">
        <ol className="mdx-trace-list" onKeyDown={handleKeyDown} aria-label={label}>
          {steps.map((step, index) => {
            const status = step.status ?? 'ok'
            return (
              <li className="mdx-trace-item" key={`${step.type}-${index}`}>
                <span className={variantClass('mdx-trace-dot', status)} aria-hidden="true" />
                <button
                  ref={(node) => {
                    refs.current[index] = node
                  }}
                  type="button"
                  className={cx('mdx-trace-step', index === active && 'is-active')}
                  aria-current={index === active ? 'step' : undefined}
                  onClick={() => select(index)}
                >
                  <span className="mdx-trace-meta">
                    <span className="mdx-trace-type">{step.type}</span>
                    {step.duration ? <span>{step.duration}</span> : null}
                    {typeof step.tokens === 'number' ? <span>{formatNumber(step.tokens)} tok</span> : null}
                    {status !== 'ok' ? (
                      <span className={variantClass('mdx-trace-status', status)}>{status}</span>
                    ) : null}
                  </span>
                  <span className="mdx-trace-title">{step.title}</span>
                  {step.detail ? <span className="mdx-trace-detail">{step.detail}</span> : null}
                </button>
              </li>
            )
          })}
        </ol>

        <div className="mdx-trace-note" aria-live="polite">
          <span className="mdx-trace-note-index">
            {String(active + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
          </span>
          <p>{activeStep.detail ?? activeStep.title}</p>
        </div>

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableStep')}</th>
              <th scope="col">{t('tableType')}</th>
              <th scope="col">{t('tableStatus')}</th>
              <th scope="col">{t('tableDuration')}</th>
              <th scope="col">{t('tableTokens')}</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step, index) => (
              <tr key={index}>
                <th scope="row">{step.title}</th>
                <td>{step.type}</td>
                <td>{step.status ?? 'ok'}</td>
                <td>{step.duration ?? ''}</td>
                <td>{step.tokens ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
