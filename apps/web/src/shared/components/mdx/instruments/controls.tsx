'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useId } from 'react'
import type { ReactNode } from 'react'
import { cx } from '../motion/tones'

export function InstrumentControls({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cx('mdx-instrument-controls', className)} role="group" aria-label={label}>
      {children}
    </div>
  )
}

interface RangeControlProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  format?: (value: number) => string
}

export function RangeControl({ label, value, min, max, step = 1, onChange, format }: RangeControlProps) {
  const id = useId()

  return (
    <div className="mdx-range">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format ? format(value) : String(value)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output htmlFor={id}>{format ? format(value) : value}</output>
    </div>
  )
}

interface SegmentedControlProps<T extends string> {
  label: string
  value: T
  options: Array<{ value: T; label: ReactNode }>
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="mdx-segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="mdx-segmented-button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function ToggleControl({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" className="mdx-toggle" aria-pressed={pressed} onClick={onClick}>
      {label}
    </button>
  )
}

export function StepButtons({
  index,
  count,
  onPrevious,
  onNext,
  previousLabel,
  nextLabel,
}: {
  index: number
  count: number
  onPrevious: () => void
  onNext: () => void
  previousLabel: string
  nextLabel: string
}) {
  return (
    <div className="mdx-step-buttons">
      <button type="button" aria-label={previousLabel} onClick={onPrevious} disabled={index <= 0}>
        <ChevronLeft size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <span className="mdx-step-counter">
        {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
      </span>
      <button type="button" aria-label={nextLabel} onClick={onNext} disabled={index >= count - 1}>
        <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  )
}

export function ActionButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button type="button" className="mdx-action" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}
