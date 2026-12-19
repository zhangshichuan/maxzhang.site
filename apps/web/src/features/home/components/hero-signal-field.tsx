'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  z: number
  speed: number
  driftX: number
  driftY: number
  radius: number
  tone: 0 | 1 | 2
}

const FALLBACK_PALETTE = ['#8fe3c0', '#ffb35c', '#ff6b5a'] as const
const Z_NEAR = 0.1
const Z_FAR = 1.04

function readPalette(): [string, string, string] {
  const styles = getComputedStyle(document.documentElement)
  return [
    styles.getPropertyValue('--ni-mint').trim() || FALLBACK_PALETTE[0],
    styles.getPropertyValue('--ni-amber').trim() || FALLBACK_PALETTE[1],
    styles.getPropertyValue('--ni-red').trim() || FALLBACK_PALETTE[2],
  ]
}

function createParticle(initial: boolean): Particle {
  const roll = Math.random()
  const tone: Particle['tone'] = roll < 0.62 ? 0 : roll < 0.9 ? 1 : 2
  const z = initial ? Z_NEAR + Math.pow(Math.random(), 0.55) * (Z_FAR - Z_NEAR) : Z_FAR - Math.random() * 0.1
  return {
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z,
    speed: 0.045 + Math.random() * 0.06,
    driftX: (Math.random() - 0.5) * 0.035,
    driftY: (Math.random() - 0.5) * 0.035,
    radius: 0.7 + Math.random() * 1.8,
    tone,
  }
}

/**
 * 首页口号背后的局部信号场：3D 粒子 + 指针视差 + 扫描线与噪点。
 * 颜色读取 Night Instrument 的 CSS 变量并跟随亮/暗主题；
 * 减少动态偏好时只画一帧静态星点，离屏或标签页隐藏时暂停。
 */
export function HeroSignalField() {
  const fieldRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const field = fieldRef.current
    const canvas = canvasRef.current
    if (!field || !canvas) return
    const fieldEl = field
    const canvasEl = canvas
    const context = canvas.getContext('2d')
    if (!context) return

    const ctx = context
    let width = 0
    let height = 0
    let dpr = 1
    let palette = readPalette()
    let themeScale = document.documentElement.dataset.theme === 'light' ? 0.66 : 1
    let particles: Particle[] = []
    let animationFrame = 0
    let running = false
    let lastTime = 0
    let inView = true

    const pointer = { x: 0, y: 0 }
    const pointerTarget = { x: 0, y: 0 }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionQuery.matches

    function paintParticle(particle: Particle, px: number, py: number) {
      const nearness = Math.min(1, Math.max(0, 1 - (particle.z - Z_NEAR) / (Z_FAR - Z_NEAR)))
      const radius = particle.radius * (0.42 + nearness * 1.2)
      const alpha = Math.min(0.9, (0.17 + nearness * 0.68) * themeScale)

      ctx.fillStyle = palette[particle.tone]
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(px, py, radius, 0, Math.PI * 2)
      ctx.fill()

      if (nearness > 0.45) {
        ctx.globalAlpha = alpha * 0.2
        ctx.beginPath()
        ctx.arc(px, py, radius * 2.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    function resetParticle(particle: Particle) {
      const next = createParticle(false)
      particle.x = next.x
      particle.y = next.y
      particle.z = next.z
      particle.speed = next.speed
      particle.driftX = next.driftX
      particle.driftY = next.driftY
      particle.radius = next.radius
      particle.tone = next.tone
    }

    function drawStatic() {
      if (width === 0 || height === 0) return
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
      const originX = width / 2
      const originY = height / 2
      for (const particle of particles) {
        const px = originX + (particle.x * width * 0.5) / particle.z
        const py = originY + (particle.y * height * 0.5) / particle.z
        if (px < -width * 0.1 || px > width * 1.1 || py < -height * 0.1 || py > height * 1.1) continue
        paintParticle(particle, px, py)
      }
    }

    function step(dt: number) {
      const ease = Math.min(1, dt * 5)
      pointer.x += (pointerTarget.x - pointer.x) * ease
      pointer.y += (pointerTarget.y - pointer.y) * ease

      const originX = width / 2 + pointer.x * width * 0.045
      const originY = height / 2 + pointer.y * height * 0.045

      // Transparent trails: fade out previous pixels instead of painting an opaque background.
      const fade = 1 - Math.pow(0.9, dt * 60)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0, 0, 0, ${fade})`
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'

      const marginX = width * 0.32
      const marginY = height * 0.32
      for (const particle of particles) {
        particle.x += particle.driftX * dt
        particle.y += particle.driftY * dt
        if (particle.x > 1.06 || particle.x < -1.06) particle.driftX *= -1
        if (particle.y > 1.06 || particle.y < -1.06) particle.driftY *= -1
        particle.z -= particle.speed * dt

        const px = originX + (particle.x * width * 0.5) / particle.z
        const py = originY + (particle.y * height * 0.5) / particle.z
        if (particle.z <= Z_NEAR || px < -marginX || px > width + marginX || py < -marginY || py > height + marginY) {
          resetParticle(particle)
          continue
        }
        paintParticle(particle, px, py)
      }
    }

    function frame(now: number) {
      if (!running) return
      if (!lastTime) lastTime = now
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      step(dt)
      animationFrame = requestAnimationFrame(frame)
    }

    function startLoop() {
      if (running || reducedMotion || !inView || document.hidden || width === 0 || height === 0) return
      running = true
      lastTime = 0
      animationFrame = requestAnimationFrame(frame)
    }

    function stopLoop() {
      running = false
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
        animationFrame = 0
      }
    }

    function syncLoop() {
      if (reducedMotion || !inView || document.hidden) {
        stopLoop()
        if (reducedMotion && inView) drawStatic()
      } else {
        startLoop()
      }
    }

    function resize() {
      const rect = fieldEl.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvasEl.width = Math.round(width * dpr)
      canvasEl.height = Math.round(height * dpr)
      canvasEl.style.width = '100%'
      canvasEl.style.height = '100%'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const count = width < 520 ? 42 : 96
      if (particles.length !== count) {
        particles = Array.from({ length: count }, () => createParticle(true))
      }
      if (reducedMotion) drawStatic()
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch' || reducedMotion) return
      const rect = fieldEl.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      pointerTarget.x = Math.max(-1.4, Math.min(1.4, nx))
      pointerTarget.y = Math.max(-1.4, Math.min(1.4, ny))
    }

    function onPointerLeave() {
      pointerTarget.x = 0
      pointerTarget.y = 0
    }

    function onVisibilityChange() {
      syncLoop()
    }

    function onMotionChange() {
      reducedMotion = motionQuery.matches
      if (reducedMotion) {
        stopLoop()
        pointerTarget.x = 0
        pointerTarget.y = 0
        pointer.x = 0
        pointer.y = 0
        drawStatic()
      } else {
        syncLoop()
      }
    }

    function syncTheme() {
      palette = readPalette()
      themeScale = document.documentElement.dataset.theme === 'light' ? 0.66 : 1
      ctx.clearRect(0, 0, width, height)
      if (reducedMotion) drawStatic()
    }

    const resizeObserver = new ResizeObserver(() => {
      resize()
      syncLoop()
    })
    const themeObserver = new MutationObserver(syncTheme)
    const intersectionObserver =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
              syncLoop()
            },
            { rootMargin: '120px 0px' },
          )

    resize()
    resizeObserver.observe(fieldEl)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    intersectionObserver?.observe(fieldEl)
    motionQuery.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)

    if (reducedMotion) {
      drawStatic()
    } else {
      startLoop()
    }

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      themeObserver.disconnect()
      intersectionObserver?.disconnect()
      motionQuery.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
    }
  }, [])

  return (
    <div ref={fieldRef} className="ni-hero-field" aria-hidden="true">
      <canvas ref={canvasRef} className="ni-hero-canvas" />
      <span className="ni-hero-scan" />
      <span className="ni-hero-noise" />
    </div>
  )
}
