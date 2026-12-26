'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Locale } from '@/i18n/routing'
import { useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'
import { getGuest, GUESTS, guestName, localizedText, type GuestId } from '../model/guests'
import type { RoundTableProjection, RoundTableSceneController } from './round-table-scene'

type RoundTableStageProps = {
  activeGuestId: GuestId | null
  locale: Locale
}

const LABEL_RX_2D = 42
const LABEL_RY_2D = 33
const TABLE_RX_2D = 35.3
const TABLE_RY_2D = 27.75
const SOCKET_RATIO = 1.6 / 1.9

function seatAngle(index: number): number {
  return (index / GUESTS.length) * Math.PI * 2 - Math.PI / 2
}

function seatStyle2d(index: number): CSSProperties {
  const angle = seatAngle(index)
  const x = 50 + Math.cos(angle) * LABEL_RX_2D
  const y = 50 + Math.sin(angle) * LABEL_RY_2D
  const depth = (Math.sin(angle) + 1) / 2
  return {
    '--rt-x2d': x.toFixed(2),
    '--rt-y2d': y.toFixed(2),
    '--rt-scale2d': (0.86 + depth * 0.14).toFixed(3),
    '--rt-z2d': String(Math.round(depth * 50)),
  } as CSSProperties
}

function socketStyle2d(index: number): CSSProperties {
  const angle = seatAngle(index)
  return {
    '--rt-sx': (50 + Math.cos(angle) * TABLE_RX_2D * SOCKET_RATIO).toFixed(2),
    '--rt-sy': (50 + Math.sin(angle) * TABLE_RY_2D * SOCKET_RATIO).toFixed(2),
  } as CSSProperties
}

function indicatorLine2d(activeIndex: number): { x1: string; y1: string; x2: string; y2: string } | null {
  if (activeIndex < 0) return null
  const angle = seatAngle(activeIndex)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const start = 0.34 / 1.9
  const end = 1.5 / 1.9
  return {
    x1: (50 + cos * TABLE_RX_2D * start).toFixed(2),
    y1: (50 + sin * TABLE_RY_2D * start).toFixed(2),
    x2: (50 + cos * TABLE_RX_2D * end).toFixed(2),
    y2: (50 + sin * TABLE_RY_2D * end).toFixed(2),
  }
}

/**
 * 圆桌舞台：SSR 和降级时渲染 CSS 仪表桌、刻度环、嵌线、中心枢纽与 20 个
 * 字母标牌；客户端在支持 WebGL 且未开启减少动态效果时动态加载 Three.js
 * 场景，隐藏 CSS 桌体与座位环，只保留 HTML 标牌层。
 */
export function RoundTableStage({ activeGuestId, locale }: RoundTableStageProps) {
  const t = useTranslations('Chat')
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const sceneRef = useRef<RoundTableSceneController | null>(null)
  const activeRef = useRef<GuestId | null>(activeGuestId)
  const [mode, setMode] = useState<'2d' | '3d'>('2d')

  activeRef.current = activeGuestId

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cancelled = false
    let controller: RoundTableSceneController | null = null

    import('./round-table-scene')
      .then(({ createRoundTableScene }) => {
        if (cancelled) return
        controller = createRoundTableScene({
          container: host,
          seats: GUESTS.map((guest) => ({ id: guest.id })),
          activeId: activeRef.current,
          onProject: ({ id, x, y, scale, z }: RoundTableProjection) => {
            const element = labelRefs.current[id]
            if (!element) return
            element.style.left = x.toFixed(2) + '%'
            element.style.top = y.toFixed(2) + '%'
            element.style.setProperty('--rt-scale3d', scale.toFixed(3))
            element.style.setProperty('--rt-z', String(z))
          },
        })
        sceneRef.current = controller
        setMode('3d')
      })
      .catch(() => {
        if (!cancelled) setMode('2d')
      })

    return () => {
      cancelled = true
      controller?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setActive(activeGuestId)
  }, [activeGuestId])

  const activeGuest = activeGuestId ? getGuest(activeGuestId) : null
  const activeIndex = activeGuestId ? GUESTS.findIndex((guest) => guest.id === activeGuestId) : -1
  const line = indicatorLine2d(activeIndex)
  const stripValue = activeGuest
    ? t('stripActive', {
        name: guestName(activeGuest, locale, true),
        field: localizedText(activeGuest.field, locale),
      })
    : t('seated', { count: GUESTS.length })

  return (
    <div className={cn('rt-stage-wrap', mode === '3d' && 'is-3d')}>
      <div className="rt-stage">
        <div ref={canvasHostRef} className="rt-stage-canvas" aria-hidden="true" />
        <div className="rt-stage-ring" aria-hidden="true">
          <span className="rt-stage-ticks rt-stage-ticks-minor" />
          <span className="rt-stage-ticks rt-stage-ticks-major" />
          <span className="rt-stage-inlay rt-stage-inlay-outer" />
          <span className="rt-stage-inlay rt-stage-inlay-mid" />
          <span className="rt-stage-inlay rt-stage-inlay-inner" />
          <span className="rt-stage-hub" />
        </div>
        <div className="rt-stage-sockets" aria-hidden="true">
          {GUESTS.map((guest, index) => (
            <span
              key={guest.id}
              className={cn('rt-stage-socket', activeGuestId === guest.id && 'is-active')}
              style={socketStyle2d(index)}
            />
          ))}
        </div>
        {line ? (
          <svg className="rt-stage-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
          </svg>
        ) : null}
        <div className="rt-stage-seats">
          {GUESTS.map((guest, index) => (
            <span
              key={guest.id}
              ref={(element) => {
                labelRefs.current[guest.id] = element
              }}
              className={cn('rt-seat', activeGuestId === guest.id && 'is-active')}
              style={seatStyle2d(index)}
              aria-hidden="true"
            >
              <span className="rt-seat-plate">
                <span className="rt-seat-initials">{guest.initials}</span>
                <span className="rt-seat-name">{guestName(guest, locale, true)}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="rt-stage-strip">
        <span className="ch-mono rt-strip-label">{t('stripRound')}</span>
        <span className="rt-strip-value" aria-live="polite">
          {stripValue}
        </span>
      </div>
    </div>
  )
}
