export type RoundTableOrbitPose = {
  x: number
  y: number
  scale: number
  opacity: number
  z: number
}

export type RoundTableOrbitOptions = {
  stage: HTMLElement
  seats: HTMLElement[]
  beam: SVGLineElement | null
  initialIndex: number
  activeIndex: number | null
  onFocusChange: (index: number) => void
}

export type RoundTableOrbitController = {
  setActive: (index: number | null) => void
  dispose: () => void
}

export const ORBIT_CENTER_X = 50
export const ORBIT_CENTER_Y = 43
export const ORBIT_RX = 41
export const ORBIT_RY = 28.5

const TWO_PI = Math.PI * 2
const FRONT_ANGLE = Math.PI / 2
const MIN_SCALE = 0.67
const MAX_SCALE = 1.17
const MIN_OPACITY = 0.38
const MAX_OPACITY = 1
const DRAG_TURNS_PER_WIDTH = 1 / 2.2
const CLICK_SLOP = 6
const MAX_VELOCITY = 7
const INERTIA_FRICTION = 2.4
const INERTIA_FLOOR = 0.55
const INERTIA_MAX_SECONDS = 1.6
const TWEEN_BASE_SECONDS = 0.42
const TWEEN_SPAN_SECONDS = 0.23

export function orbitStep(count: number): number {
  return TWO_PI / count
}

export function orbitRotationFor(index: number, count: number): number {
  return FRONT_ANGLE - index * orbitStep(count)
}

export function orbitPose(index: number, count: number, rotation: number): RoundTableOrbitPose {
  const angle = index * orbitStep(count) + rotation
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const depth = (sin + 1) / 2
  const fade = Math.pow(depth, 1.15)
  return {
    x: ORBIT_CENTER_X + cos * ORBIT_RX,
    y: ORBIT_CENTER_Y + sin * ORBIT_RY,
    scale: MIN_SCALE + (MAX_SCALE - MIN_SCALE) * depth,
    opacity: MIN_OPACITY + (MAX_OPACITY - MIN_OPACITY) * fade,
    z: Math.round(10 + depth * 100),
  }
}

export function orbitFocusIndex(rotation: number, count: number): number {
  const raw = Math.round((FRONT_ANGLE - rotation) / orbitStep(count))
  return ((raw % count) + count) % count
}

function nearestRotationFor(index: number, count: number, rotation: number): number {
  const base = orbitRotationFor(index, count)
  return base + Math.round((rotation - base) / TWO_PI) * TWO_PI
}

function modulo(value: number, count: number): number {
  return ((value % count) + count) % count
}

/**
 * 圆桌轨道控制器：二十个座位沿椭圆轨道排布，拖拽带惯性并吸附到最近座位，
 * 点击座位或切换发言者时转到正前方；发言者变化时更新从轨道中心连向座位
 * 的信号线。几何全部用百分比，控制器只写 DOM 样式，React 重渲染不会覆盖。
 */
export function createRoundTableOrbit(options: RoundTableOrbitOptions): RoundTableOrbitController {
  const { stage, seats, beam, initialIndex, onFocusChange } = options
  const count = seats.length
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

  let reduced = motionQuery.matches
  let rotation = orbitRotationFor(initialIndex, count)
  let focusIndex = modulo(initialIndex, count)
  let activeIndex = options.activeIndex
  let velocity = 0
  let mode: 'idle' | 'drag' | 'inertia' | 'tween' = 'idle'
  let tweenFrom = rotation
  let tweenTo = rotation
  let tweenStart = 0
  let tweenDuration = 0.5
  let inertiaElapsed = 0
  let raf = 0
  let lastFrame = 0
  let pendingFocus: number | null = null
  let dragPointer: number | null = null
  let dragging = false
  let dragStartX = 0
  let dragStartY = 0
  let dragLastX = 0
  let dragLastTime = 0
  let dragTravel = 0
  let dragRadPerPx = 0.0025
  let pressedSeat: number | null = null
  let px = 0
  let py = 0

  const updateBeam = () => {
    if (!beam || activeIndex === null || activeIndex < 0 || activeIndex >= count) return
    const pose = orbitPose(activeIndex, count, rotation)
    beam.setAttribute('x2', pose.x.toFixed(2))
    beam.setAttribute('y2', pose.y.toFixed(2))
  }

  const render = () => {
    for (let index = 0; index < count; index += 1) {
      const element = seats[index]
      if (!element) continue
      const pose = orbitPose(index, count, rotation)
      element.style.left = pose.x.toFixed(2) + '%'
      element.style.top = pose.y.toFixed(2) + '%'
      element.style.opacity = pose.opacity.toFixed(3)
      element.style.zIndex = String(pose.z)
      element.style.transform = 'translate(-50%, -50%) scale(' + pose.scale.toFixed(3) + ')'
    }
    const nextFocus = orbitFocusIndex(rotation, count)
    if (nextFocus !== focusIndex) {
      focusIndex = nextFocus
      onFocusChange(focusIndex)
    }
    updateBeam()
  }

  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    lastFrame = 0
  }

  const setDragging = (value: boolean) => {
    dragging = value
    if (value) stage.dataset.dragging = 'true'
    else delete stage.dataset.dragging
  }

  const startTween = (target: number, duration: number) => {
    stopLoop()
    tweenFrom = rotation
    tweenTo = target
    tweenStart = performance.now()
    tweenDuration = Math.max(duration, 0.01)
    velocity = 0
    mode = 'tween'
    startLoop()
  }

  const tick = (now: number) => {
    raf = 0
    if (mode !== 'inertia' && mode !== 'tween') return
    if (!lastFrame) lastFrame = now
    const elapsed = Math.min((now - lastFrame) / 1000, 0.05)
    lastFrame = now

    if (mode === 'inertia') {
      inertiaElapsed += elapsed
      rotation += velocity * elapsed
      velocity *= Math.exp(-INERTIA_FRICTION * elapsed)
      if (Math.abs(velocity) < INERTIA_FLOOR || inertiaElapsed > INERTIA_MAX_SECONDS) {
        const target = nearestRotationFor(orbitFocusIndex(rotation, count), count, rotation)
        tweenFrom = rotation
        tweenTo = target
        tweenStart = now
        tweenDuration = TWEEN_BASE_SECONDS
        velocity = 0
        mode = 'tween'
      }
    } else {
      const progress = Math.min(1, (now - tweenStart) / (tweenDuration * 1000))
      const eased = 1 - Math.pow(1 - progress, 3)
      rotation = tweenFrom + (tweenTo - tweenFrom) * eased
      if (progress >= 1) {
        rotation = tweenTo
        velocity = 0
        mode = 'idle'
        render()
        return
      }
    }

    render()
    raf = requestAnimationFrame(tick)
  }

  const startLoop = () => {
    if (raf || mode === 'idle') return
    lastFrame = 0
    raf = requestAnimationFrame(tick)
  }

  const focusOn = (index: number, immediate: boolean) => {
    const targetIndex = modulo(index, count)
    const target = nearestRotationFor(targetIndex, count, rotation)
    stopLoop()
    if (reduced || immediate) {
      rotation = target
      velocity = 0
      mode = 'idle'
      render()
      return
    }
    const delta = Math.abs(target - rotation)
    if (delta < 0.0008) {
      velocity = 0
      mode = 'idle'
      render()
      return
    }
    const duration = TWEEN_BASE_SECONDS + Math.min(1, delta / Math.PI) * TWEEN_SPAN_SECONDS
    startTween(target, duration)
  }

  const settleAfterDrag = (carryVelocity: boolean) => {
    if (pendingFocus !== null) {
      const target = pendingFocus
      pendingFocus = null
      focusOn(target, false)
      return
    }
    if (reduced) {
      focusOn(orbitFocusIndex(rotation, count), true)
      return
    }
    if (carryVelocity && Math.abs(velocity) >= 0.25) {
      stopLoop()
      mode = 'inertia'
      inertiaElapsed = 0
      velocity = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, velocity))
      startLoop()
      return
    }
    focusOn(orbitFocusIndex(rotation, count), false)
  }

  const onPointerDown = (event: PointerEvent) => {
    if (dragPointer !== null) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragPointer = event.pointerId
    pressedSeat = null
    const target = event.target as Element | null
    const seatElement = target?.closest<HTMLElement>('[data-seat-index]')
    if (seatElement) {
      const parsed = Number(seatElement.dataset.seatIndex)
      if (Number.isInteger(parsed)) pressedSeat = parsed
    }
    dragStartX = event.clientX
    dragStartY = event.clientY
    dragLastX = event.clientX
    dragLastTime = performance.now()
    dragTravel = 0
    velocity = 0
    pendingFocus = null
    dragRadPerPx = (TWO_PI * DRAG_TURNS_PER_WIDTH) / Math.max(stage.clientWidth, 1)
    try {
      stage.setPointerCapture(event.pointerId)
    } catch {
      // pointer capture can fail on synthetic events; drag still works inside the stage
    }
    if (reduced) return
    setDragging(true)
    stopLoop()
    mode = 'drag'
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && finePointerQuery.matches && !reduced) {
      const rect = stage.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        px = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1))
        py = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1))
        stage.style.setProperty('--rt-px', px.toFixed(3))
        stage.style.setProperty('--rt-py', py.toFixed(3))
      }
    }
    if (event.pointerId !== dragPointer || reduced) return
    const now = performance.now()
    const dx = event.clientX - dragLastX
    const totalX = event.clientX - dragStartX
    const totalY = event.clientY - dragStartY
    dragTravel = Math.max(dragTravel, Math.hypot(totalX, totalY))
    const dt = now - dragLastTime
    if (dt > 0 && dx !== 0) {
      const instant = (-dx * dragRadPerPx) / (dt / 1000)
      velocity = velocity * 0.55 + instant * 0.45
    }
    dragLastX = event.clientX
    dragLastTime = now
    if (dx !== 0) {
      rotation -= dx * dragRadPerPx
      render()
    }
  }

  const releasePointer = () => {
    const pointer = dragPointer
    dragPointer = null
    if (pointer === null) return
    if (!reduced && stage.hasPointerCapture(pointer)) {
      try {
        stage.releasePointerCapture(pointer)
      } catch {
        // ignore capture release failures during teardown
      }
    }
  }

  const finishPointer = (cancelled: boolean) => {
    const wasDragging = dragging
    if (wasDragging) setDragging(false)
    const seat = pressedSeat
    const travel = dragTravel
    pressedSeat = null
    releasePointer()
    if (!wasDragging) {
      if (!cancelled && !reduced && seat !== null && travel <= CLICK_SLOP) focusOn(seat, false)
      else if (!cancelled && reduced && seat !== null && travel <= CLICK_SLOP) focusOn(seat, true)
      return
    }
    if (!cancelled && seat !== null && travel <= CLICK_SLOP) {
      velocity = 0
      focusOn(seat, false)
      return
    }
    const recent = performance.now() - dragLastTime < 90
    if (cancelled || !recent) velocity = 0
    settleAfterDrag(!cancelled)
  }

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== dragPointer) return
    finishPointer(false)
  }

  const onPointerCancel = (event: PointerEvent) => {
    if (event.pointerId !== dragPointer) return
    finishPointer(true)
  }

  const onPointerLeave = () => {
    if (reduced) return
    px = 0
    py = 0
    stage.style.setProperty('--rt-px', '0')
    stage.style.setProperty('--rt-py', '0')
  }

  const onMotionChange = () => {
    reduced = motionQuery.matches
    if (reduced) {
      stopLoop()
      velocity = 0
      pendingFocus = null
      if (dragging) {
        setDragging(false)
        releasePointer()
      }
      px = 0
      py = 0
      stage.style.setProperty('--rt-px', '0')
      stage.style.setProperty('--rt-py', '0')
      mode = 'idle'
      rotation = nearestRotationFor(focusIndex, count, rotation)
      render()
    }
  }

  const controller = new AbortController()
  const listenerOptions: AddEventListenerOptions = { signal: controller.signal }
  stage.addEventListener('pointerdown', onPointerDown, listenerOptions)
  stage.addEventListener('pointermove', onPointerMove, listenerOptions)
  stage.addEventListener('pointerup', onPointerUp, listenerOptions)
  stage.addEventListener('pointercancel', onPointerCancel, listenerOptions)
  stage.addEventListener('pointerleave', onPointerLeave, listenerOptions)
  motionQuery.addEventListener('change', onMotionChange, listenerOptions)

  rotation = nearestRotationFor(initialIndex, count, rotation)
  render()

  return {
    setActive(index) {
      const next = index !== null && index >= 0 && index < count ? index : null
      activeIndex = next
      if (next === null) {
        updateBeam()
        return
      }
      updateBeam()
      if (dragging) {
        pendingFocus = next
        return
      }
      if (next !== focusIndex) focusOn(next, false)
      else updateBeam()
    },
    dispose() {
      stopLoop()
      controller.abort()
      if (dragPointer !== null) {
        try {
          if (stage.hasPointerCapture(dragPointer)) stage.releasePointerCapture(dragPointer)
        } catch {
          // ignore teardown capture failures
        }
      }
      setDragging(false)
      delete stage.dataset.dragging
      stage.style.removeProperty('--rt-px')
      stage.style.removeProperty('--rt-py')
    },
  }
}
