'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Locale } from '@/i18n/routing'
import { useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'
import { getGuest, GUESTS, guestName, localizedText, type GuestId } from '../model/guests'
import {
  createRoundTableOrbit,
  ORBIT_CENTER_X,
  ORBIT_CENTER_Y,
  ORBIT_RX,
  ORBIT_RY,
  orbitPose,
  orbitRotationFor,
  type RoundTableOrbitController,
} from './round-table-orbit'

type RoundTableStageProps = {
  activeGuestId: GuestId | null
  locale: Locale
}

const SEAT_COUNT = GUESTS.length
const TWO_PI = Math.PI * 2

const TICKS = GUESTS.map((_, index) => {
  const angle = ((index + 0.5) / SEAT_COUNT) * TWO_PI
  const major = index % 5 === 0
  const inner = 1.022
  const outer = major ? 1.085 : 1.055
  return {
    major,
    x1: (ORBIT_CENTER_X + Math.cos(angle) * ORBIT_RX * inner).toFixed(2),
    y1: (ORBIT_CENTER_Y + Math.sin(angle) * ORBIT_RY * inner).toFixed(2),
    x2: (ORBIT_CENTER_X + Math.cos(angle) * ORBIT_RX * outer).toFixed(2),
    y2: (ORBIT_CENTER_Y + Math.sin(angle) * ORBIT_RY * outer).toFixed(2),
  }
})

const DIAL_TICKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * TWO_PI - Math.PI / 2
  const major = index % 3 === 0
  const inner = major ? 40.5 : 43
  const outer = 46
  return {
    major,
    x1: (50 + Math.cos(angle) * inner).toFixed(2),
    y1: (50 + Math.sin(angle) * inner).toFixed(2),
    x2: (50 + Math.cos(angle) * outer).toFixed(2),
    y2: (50 + Math.sin(angle) * outer).toFixed(2),
  }
})

function guestIndex(id: GuestId | null): number {
  if (!id) return -1
  return GUESTS.findIndex((guest) => guest.id === id)
}

function seatInitialStyle(index: number, rotation: number): CSSProperties {
  const pose = orbitPose(index, SEAT_COUNT, rotation)
  return {
    left: pose.x.toFixed(2) + '%',
    top: pose.y.toFixed(2) + '%',
    opacity: pose.opacity,
    zIndex: pose.z,
    transform: 'translate(-50%, -50%) scale(' + pose.scale.toFixed(3) + ')',
  }
}

/**
 * 圆桌舞台：椭圆轨道、固定刻度环与中央哑光信号盘组成轨道圆桌，二十位
 * 宾客是轨道上的圆形字标。信号盘是扁平墨色圆盘加同心细线、十二道刻度与
 * 中心薄荷指示灯，不依赖高光或立体渐变。SSR 渲染首屏座位位置，客户端
 * 控制器负责拖拽惯性、吸附、点击聚焦、发言者自动转到前排与信号连线；
 * 舞台本身对辅助技术隐藏，下方 strip 继续播报当前发言者与在座人数。
 */
export function RoundTableStage({ activeGuestId, locale }: RoundTableStageProps) {
  const t = useTranslations('Chat')
  const [initialIndex] = useState(() => {
    const index = guestIndex(activeGuestId)
    return index >= 0 ? index : 0
  })
  const [initialRotation] = useState(() => orbitRotationFor(initialIndex, SEAT_COUNT))
  const [initialBeam] = useState(() => {
    const index = guestIndex(activeGuestId)
    const pose = orbitPose(index >= 0 ? index : initialIndex, SEAT_COUNT, initialRotation)
    return { x2: pose.x.toFixed(2), y2: pose.y.toFixed(2) }
  })
  const [focusedIndex, setFocusedIndex] = useState(initialIndex)

  const stageRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<SVGLineElement>(null)
  const seatRefs = useRef<Array<HTMLSpanElement | null>>([])
  const controllerRef = useRef<RoundTableOrbitController | null>(null)

  const activeIndex = guestIndex(activeGuestId)
  const activeRef = useRef(activeIndex)
  activeRef.current = activeIndex

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const seats = seatRefs.current.slice(0, SEAT_COUNT)
    if (seats.some((seat) => !seat)) return
    const controller = createRoundTableOrbit({
      stage,
      seats: seats as HTMLSpanElement[],
      beam: beamRef.current,
      initialIndex,
      activeIndex: activeRef.current >= 0 ? activeRef.current : null,
      onFocusChange: setFocusedIndex,
    })
    controllerRef.current = controller
    return () => {
      controller.dispose()
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }, [initialIndex])

  useEffect(() => {
    controllerRef.current?.setActive(activeIndex >= 0 ? activeIndex : null)
  }, [activeIndex])

  const activeGuest = activeGuestId ? getGuest(activeGuestId) : null
  const focusedGuest = GUESTS[focusedIndex] ?? GUESTS[0]
  const focusCount = String(focusedIndex + 1).padStart(2, '0')
  const stripValue = activeGuest
    ? t('stripActive', {
        name: guestName(activeGuest, locale, true),
        field: localizedText(activeGuest.field, locale),
      })
    : t('seated', { count: GUESTS.length })

  return (
    <div className="rt-stage-wrap">
      <div ref={stageRef} className={cn('rt-stage', activeGuestId && 'is-speaking')} aria-hidden="true">
        <svg className="rt-stage-orbit" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse className="rt-orbit-ring" cx={ORBIT_CENTER_X} cy={ORBIT_CENTER_Y} rx={ORBIT_RX} ry={ORBIT_RY} />
          <ellipse
            className="rt-orbit-ring rt-orbit-ring--inner"
            cx={ORBIT_CENTER_X}
            cy={ORBIT_CENTER_Y}
            rx={(ORBIT_RX * 0.74).toFixed(2)}
            ry={(ORBIT_RY * 0.74).toFixed(2)}
          />
          {TICKS.map((tick, index) => (
            <line
              key={index}
              className={cn('rt-orbit-tick', tick.major && 'is-major')}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
            />
          ))}
        </svg>

        <svg className="rt-stage-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line ref={beamRef} x1={ORBIT_CENTER_X} y1={ORBIT_CENTER_Y} x2={initialBeam.x2} y2={initialBeam.y2} />
        </svg>

        <div className="rt-orb">
          <span className="rt-orb-wash" />
          <span className="rt-orb-ripples">
            <i className="rt-orb-ripple" />
            <i className="rt-orb-ripple" />
          </span>
          <span className="rt-orb-body">
            <svg className="rt-orb-dial" viewBox="0 0 100 100" aria-hidden="true">
              <circle className="rt-orb-groove" cx="50" cy="50" r="36" />
              {DIAL_TICKS.map((tick, index) => (
                <line
                  key={index}
                  className={cn('rt-orb-tick', tick.major && 'is-major')}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                />
              ))}
              <circle className="rt-orb-label" cx="50" cy="50" r="22" />
              <circle className="rt-orb-lamp-ring" cx="50" cy="50" r="9" />
              <circle className="rt-orb-lamp" cx="50" cy="50" r="3.5" />
            </svg>
          </span>
        </div>

        <div className="rt-stage-seats">
          {GUESTS.map((guest, index) => (
            <span
              key={guest.id}
              ref={(element) => {
                seatRefs.current[index] = element
              }}
              className={cn('rt-seat', activeGuestId === guest.id && 'is-active', focusedIndex === index && 'is-focus')}
              style={seatInitialStyle(index, initialRotation)}
              data-seat-index={index}
            >
              <span className="rt-seat-disc">
                <span className="rt-seat-initials">{guest.initials}</span>
              </span>
            </span>
          ))}
        </div>

        <div className="rt-focus">
          <span className="rt-focus-count">
            <b>{focusCount}</b> / {SEAT_COUNT}
          </span>
          <span className="rt-focus-name">{guestName(focusedGuest, locale, true)}</span>
          <span className="rt-focus-field">{localizedText(focusedGuest.field, locale)}</span>
        </div>
      </div>

      <div className="rt-stage-strip">
        <span className="ch-mono rt-strip-label">{t('stripRound')}</span>
        <span className="rt-strip-value" aria-live="polite">
          {stripValue}
        </span>
        <span className="ch-mono rt-strip-hint" aria-hidden="true">
          {t('stageHint')}
        </span>
      </div>
    </div>
  )
}
