import { Pause, Play } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils'
import { formatClock } from '../model'

interface RecordStageProps {
  cover: string
  coverAlt: string
  previewSrc?: string
  coverCredit: string
}

/**
 * Album sleeve with the vinyl half exposed. The 30-second preview clip drives
 * both the progress hairline and the disc rotation: playing spins the record,
 * pausing freezes it at its current angle.
 */
export function RecordStage({ cover, coverAlt, previewSrc, coverCredit }: RecordStageProps) {
  const t = useTranslations('TasteDetail')
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(30)
  const [failed, setFailed] = useState(false)

  const toggle = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      setFailed(false)
      void audio.play().catch(() => setFailed(true))
    } else {
      audio.pause()
    }
  }, [])

  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0

  return (
    <div className={cn('ni-taste-record', playing && 'is-playing')}>
      <div className="ni-record-stage">
        <span className="ni-record-disc" aria-hidden="true">
          <span className="ni-record-vinyl" />
        </span>
        <span className="ni-record-frame">
          <img src={cover} alt={coverAlt} />
        </span>
      </div>

      {previewSrc && (
        <div className="ni-record-audio">
          <audio
            ref={audioRef}
            src={previewSrc}
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false)
              setCurrent(0)
            }}
            onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
            onLoadedMetadata={(event) => {
              const value = event.currentTarget.duration
              if (Number.isFinite(value) && value > 0) setDuration(value)
            }}
            onError={() => {
              setFailed(true)
              setPlaying(false)
            }}
          />
          <button
            type="button"
            className="ni-record-play"
            onClick={toggle}
            aria-label={playing ? t('record.pause') : t('record.play')}
          >
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
          <div className="ni-record-track">
            <div className="ni-record-bar" aria-hidden="true">
              <span style={{ width: progress + '%' }} />
            </div>
            <div className="ni-record-times ni-mono">
              <span>{formatClock(current)}</span>
              <span>{t('record.preview', { duration: formatClock(duration) })}</span>
            </div>
          </div>
        </div>
      )}

      {failed && <p className="ni-record-failed ni-mono">{t('record.previewFailed')}</p>}

      <p className="ni-record-credit ni-mono">{t('record.coverCredit', { credit: coverCredit })}</p>
    </div>
  )
}
