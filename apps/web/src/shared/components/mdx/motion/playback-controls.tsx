'use client'

import { useTranslations } from '@/src/i18n/client'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'

interface ControlButtonProps {
  label: string
  onClick: () => void
  disabled?: boolean
  pressed?: boolean
  children: ReactNode
}

export function ControlButton({ label, onClick, disabled, pressed, children }: ControlButtonProps) {
  return (
    <button
      type="button"
      className="mdx-anim-control"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
    >
      {children}
    </button>
  )
}

export function ReplayButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations('Mdx')
  return (
    <ControlButton label={t('replay')} onClick={onClick}>
      <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
    </ControlButton>
  )
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations('Mdx')
  return (
    <ControlButton label={t('reset')} onClick={onClick}>
      <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
    </ControlButton>
  )
}

interface PlaybackControlsProps {
  onReplay: () => void
  playing?: boolean
  onPlayPause?: () => void
  onPrevious?: () => void
  onNext?: () => void
  previousDisabled?: boolean
  nextDisabled?: boolean
  counter?: ReactNode
}

export function PlaybackControls({
  onReplay,
  playing,
  onPlayPause,
  onPrevious,
  onNext,
  previousDisabled,
  nextDisabled,
  counter,
}: PlaybackControlsProps) {
  const t = useTranslations('Mdx')

  return (
    <div className="mdx-anim-controls" role="group" aria-label={t('animationControls')}>
      {counter ? <span className="mdx-anim-counter">{counter}</span> : null}
      {onPrevious ? (
        <ControlButton label={t('previous')} onClick={onPrevious} disabled={previousDisabled}>
          <ChevronLeft size={14} strokeWidth={1.75} aria-hidden="true" />
        </ControlButton>
      ) : null}
      {onPlayPause ? (
        <ControlButton label={playing ? t('pause') : t('play')} onClick={onPlayPause} pressed={playing}>
          {playing ? (
            <Pause size={13} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Play size={13} strokeWidth={1.75} aria-hidden="true" />
          )}
        </ControlButton>
      ) : null}
      <ControlButton label={t('replay')} onClick={onReplay}>
        <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
      </ControlButton>
      {onNext ? (
        <ControlButton label={t('next')} onClick={onNext} disabled={nextDisabled}>
          <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </ControlButton>
      ) : null}
    </div>
  )
}
