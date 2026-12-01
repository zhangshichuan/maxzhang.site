/**
 * 语音播报组件
 *
 * 中文文章 → xiaoxiao.mp3，英文文章 → jenny.mp3
 */

'use client'

import { cn } from '@/src/shared/utils'
import { useTranslations } from '@/src/i18n/client'
import { Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

interface AudioPlayerProps {
  slug: string
  lang: string
  className?: string
}

export function AudioPlayer({ slug, lang, className }: AudioPlayerProps) {
  const t = useTranslations('AudioPlayer')
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [rate, setRate] = useState(1)
  const [hasError, setHasError] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const durationSet = useRef(false)
  const retriedRef = useRef(false)

  // 处理路由跳转或参数变化时重置播放器状态
  // 用 key 属性让 React 重建 audio 元素，避免旧源残留。
  useEffect(() => {
    setIsPlaying(false)
    setIsLoading(false)
    setCurrentTime(0)
    setDuration(0)
    setHasError(false)
    durationSet.current = false
    retriedRef.current = false
  }, [slug, lang])

  const handleError = useCallback(() => {
    // TTS 首次生成较慢/服务重启会中断流，不隐藏播放器，允许用户重试
    setIsPlaying(false)
    setIsLoading(false)
    setHasError(true)
  }, [])
  const handleLoadedMetadata = useCallback(() => {
    const audio = audioRef.current
    if (audio && audio.duration && isFinite(audio.duration)) {
      durationSet.current = true
      setDuration(audio.duration)
    }
  }, [])

  // 兜底：有些 MP3 不触发 onLoadedMetadata，在首次 timeupdate 或 canplay 时捕获时长
  const handleCanPlay = useCallback(() => {
    const audio = audioRef.current
    if (audio && !durationSet.current && audio.duration && isFinite(audio.duration)) {
      durationSet.current = true
      setDuration(audio.duration)
    }
  }, [])
  const handleTimeUpdate = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    setCurrentTime(audio.currentTime)
    if (!durationSet.current && audio.duration && isFinite(audio.duration)) {
      durationSet.current = true
      setDuration(audio.duration)
    }
  }, [])
  const handleEnded = useCallback(() => setIsPlaying(false), [])

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || isLoading) return
    if (audio.paused) {
      audio.playbackRate = rate
      setIsLoading(true)
      setHasError(false)
      retriedRef.current = false
      try {
        await audio.play()
        setIsPlaying(true)
      } catch (error) {
        // 首次失败：重载资源（源可能已被服务重启打断），再试一次
        if (!retriedRef.current) {
          retriedRef.current = true
          audio.load()
          audio.playbackRate = rate
          try {
            await audio.play()
            setIsPlaying(true)
          } catch (retryError) {
            console.error('Audio play failed after retry:', retryError)
            setIsPlaying(false)
            setHasError(true)
          }
        } else {
          console.error('Audio play failed:', error)
          setIsPlaying(false)
          setHasError(true)
        }
      } finally {
        setIsLoading(false)
      }
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }, [rate, isLoading])

  const handleRateChange = useCallback((newRate: number) => {
    setRate(newRate)
    if (audioRef.current) audioRef.current.playbackRate = newRate
  }, [])

  const skip = useCallback((seconds: number) => {
    const audio = audioRef.current
    if (audio) {
      audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, audio.duration || 0))
    }
  }, [])

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60)
    const s = Math.floor(t % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className={cn('audio-player', className)}>
      <button
        type="button"
        onClick={togglePlay}
        disabled={isLoading}
        className={cn('audio-play', isPlaying && 'is-playing')}
        aria-label={isPlaying ? t('pause') : t('listen')}
        title={isPlaying ? t('pause') : t('listen')}
      >
        {isLoading ? (
          <span
            className="size-3 animate-spin rounded-full border border-current border-r-transparent"
            aria-hidden="true"
          />
        ) : isPlaying ? (
          <Pause className="size-3" aria-hidden="true" />
        ) : (
          <Volume2 className="size-3" aria-hidden="true" />
        )}
        <span>{isLoading ? t('loading') : isPlaying ? t('pause') : t('listen')}</span>
      </button>

      {hasError && (
        <span className="audio-error" role="status">
          {t('failed')}
        </span>
      )}

      {duration > 0 && (
        <div className="audio-progress">
          <span className="audio-time">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={currentTime}
            onChange={(e) => {
              const t = parseFloat(e.target.value)
              setCurrentTime(t)
              if (audioRef.current) audioRef.current.currentTime = t
            }}
            className="audio-seek"
            aria-label={t('seek')}
          />
          <span className="audio-time">{formatTime(duration)}</span>
          <div className="audio-skip">
            <button type="button" onClick={() => skip(-10)} title={t('back10')} aria-label={t('back10')}>
              <SkipBack className="size-3" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => skip(10)} title={t('forward10')} aria-label={t('forward10')}>
              <SkipForward className="size-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <select
        value={rate}
        onChange={(e) => handleRateChange(parseFloat(e.target.value))}
        className="audio-rate"
        aria-label={t('rate')}
        title={t('rate')}
      >
        <option value={0.75}>0.75x</option>
        <option value={1}>1x</option>
        <option value={1.25}>1.25x</option>
        <option value={1.5}>1.5x</option>
        <option value={2}>2x</option>
      </select>

      <audio
        ref={audioRef}
        key={`${slug}-${lang}`}
        src={`/api/tts/${lang}/${slug}`}
        preload="none"
        onError={handleError}
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlay={handleCanPlay}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
    </div>
  )
}
