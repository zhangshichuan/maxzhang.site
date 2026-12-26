import { Pause, Play } from 'lucide-react'
import { useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils'
import { formatClock } from '../model'

interface RecordStageProps {
  cover: string
  coverAlt: string
  coverCredit: string
  /** Title of the track the audio strip is cued to. */
  trackTitle?: string
  hasPreview: boolean
  playing: boolean
  current: number
  duration: number
  failed: boolean
  onToggle: () => void
}

/**
 * Album sleeve with the vinyl half exposed. The active track's preview drives
 * both the progress hairline and the disc rotation: playing spins the record,
 * pausing freezes it at its current angle.
 */
export function RecordStage({
  cover,
  coverAlt,
  coverCredit,
  trackTitle,
  hasPreview,
  playing,
  current,
  duration,
  failed,
  onToggle,
}: RecordStageProps) {
  const t = useTranslations('TasteDetail')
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

      {hasPreview && (
        <div className="ni-record-audio">
          <button
            type="button"
            className="ni-record-play"
            onClick={onToggle}
            aria-label={playing ? t('record.pause') : t('record.play')}
          >
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
          <div className="ni-record-track">
            {trackTitle && <span className="ni-record-track-title ni-mono">{trackTitle}</span>}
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
