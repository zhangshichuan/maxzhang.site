import { Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils'
import { formatClock, localized, padTwo, type TasteAlbum } from '../model'
import { RecordStage } from './record-stage'

interface RecordDetailProps {
  work: TasteAlbum
}

/** Record page: album stage on the left, album notes on the right, then the track list. */
export function RecordDetail({ work }: RecordDetailProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const tracks = work.tracks
  const firstPreviewIndex = tracks.findIndex((track) => track.preview)
  const [activeIndex, setActiveIndex] = useState(firstPreviewIndex)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(30)
  const [failed, setFailed] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const pendingPlayRef = useRef(false)
  const activeTrack = activeIndex >= 0 ? tracks[activeIndex] : undefined
  const previewSrc = activeTrack?.preview

  const toggleActive = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !previewSrc) return
    if (audio.paused) {
      setFailed(false)
      void audio.play().catch(() => setFailed(true))
    } else {
      audio.pause()
    }
  }, [previewSrc])

  const playTrack = useCallback(
    (index: number) => {
      const track = tracks[index]
      if (!track?.preview) return
      if (index === activeIndex) {
        toggleActive()
        return
      }
      pendingPlayRef.current = true
      setFailed(false)
      setCurrent(0)
      setActiveIndex(index)
    },
    [activeIndex, toggleActive, tracks],
  )

  // The <audio> src is owned by React; play the new source once it has been committed.
  useEffect(() => {
    if (!pendingPlayRef.current) return
    pendingPlayRef.current = false
    const audio = audioRef.current
    if (!audio) return
    void audio.play().catch(() => setFailed(true))
  }, [activeIndex])

  const artist = localized(work.artist, locale)

  return (
    <>
      {previewSrc && (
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
      )}

      <div className="ni-taste-spread">
        <div>
          <RecordStage
            cover={work.cover}
            coverAlt={localized(work.coverAlt, locale)}
            coverCredit={work.coverCredit}
            trackTitle={activeTrack ? localized(activeTrack.title, locale) : undefined}
            hasPreview={Boolean(previewSrc)}
            playing={playing}
            current={current}
            duration={duration}
            failed={failed}
            onToggle={toggleActive}
          />
        </div>

        <div className="ni-taste-notes ni-taste-quotable">
          <p className="ni-kicker ni-mono">{t('record.kicker', { year: work.year })}</p>
          <h1 className="ni-page-title ni-taste-title">{localized(work.title, locale)}</h1>
          <p className="ni-taste-byline">{artist}</p>
          <p className="ni-taste-note">{localized(work.note, locale)}</p>

          <dl className="ni-taste-facts">
            <div>
              <dt>{t('record.artist')}</dt>
              <dd>{artist}</dd>
            </div>
            <div>
              <dt>{t('record.year')}</dt>
              <dd>{work.year}</dd>
            </div>
            <div>
              <dt>{t('record.tracksTitle')}</dt>
              <dd>
                {t(tracks.length === 1 ? 'record.trackCountOne' : 'record.trackCount', {
                  count: tracks.length,
                })}
              </dd>
            </div>
            <div>
              <dt>{t('record.genre')}</dt>
              <dd>{localized(work.genre, locale)}</dd>
            </div>
          </dl>

          {work.tags.length > 0 && (
            <ul className="ni-taste-tags" aria-label={t('tagsLabel')}>
              {work.tags.map((tag) => (
                <li className="ni-tag" key={tag.en}>
                  {localized(tag, locale)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {tracks.length > 0 && (
        <section className="ni-section ni-tracks" aria-labelledby="taste-tracks">
          <header className="ni-section-head">
            <span className="ni-index ni-mono" aria-hidden="true">
              01
            </span>
            <h2 id="taste-tracks">{t('record.tracksTitle')}</h2>
            <span className="ni-taste-wing-label ni-mono">
              {t(tracks.length === 1 ? 'record.trackCountOne' : 'record.trackCount', {
                count: tracks.length,
              })}
            </span>
          </header>

          <ol className="ni-tracklist">
            {tracks.map((track, index) => {
              const isActive = index === activeIndex
              const trackTitle = localized(track.title, locale)
              const isPlaying = isActive && playing
              return (
                <li key={track.id} className={cn('ni-track-row', isActive && 'is-active')}>
                  <span className="ni-track-no ni-mono" aria-hidden="true">
                    {padTwo(track.trackNo)}
                  </span>
                  <div className="ni-track-main">
                    <p className="ni-track-title">{trackTitle}</p>
                    {track.lyric && (
                      <blockquote className="ni-track-lyric">
                        <p>{localized(track.lyric, locale)}</p>
                      </blockquote>
                    )}
                    {track.note && <p className="ni-track-note">{localized(track.note, locale)}</p>}
                  </div>
                  <span className="ni-track-duration ni-mono">{formatClock(track.durationSeconds)}</span>
                  {track.preview ? (
                    <button
                      type="button"
                      className="ni-track-play"
                      onClick={() => playTrack(index)}
                      aria-label={
                        isPlaying
                          ? t('record.pauseTrack', { title: trackTitle })
                          : t('record.playTrack', { title: trackTitle })
                      }
                    >
                      {isPlaying ? (
                        <Pause className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    <span className="ni-track-play-slot" aria-hidden="true" />
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      )}
    </>
  )
}
