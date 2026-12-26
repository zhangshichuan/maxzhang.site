import * as THREE from 'three'

export type RoundTableSeat = {
  id: string
}

export type RoundTableProjection = {
  id: string
  x: number
  y: number
  scale: number
  z: number
}

export type RoundTableSceneOptions = {
  container: HTMLElement
  seats: RoundTableSeat[]
  activeId: string | null
  onProject: (projection: RoundTableProjection) => void
}

export type RoundTableSceneController = {
  setActive: (id: string | null) => void
  dispose: () => void
}

const TABLE_RADIUS = 2.1
const SEAT_RADIUS = 2.44
const TABLE_TOP_Y = 0.18
const CAMERA_BASE = new THREE.Vector3(0, 6.2, 5.5)
const CAMERA_TARGET = new THREE.Vector3(0, 0.12, 0.2)

function readToken(name: string, fallback: string): string {
  try {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    return value || fallback
  } catch {
    return fallback
  }
}

function toColor(value: string, fallback: string): THREE.Color {
  try {
    return new THREE.Color(value)
  } catch {
    return new THREE.Color(fallback)
  }
}

type SeatRuntime = {
  id: string
  x: number
  z: number
  cap: THREE.Mesh
  capMaterial: THREE.MeshStandardMaterial
  halo: THREE.Mesh
  haloMaterial: THREE.MeshBasicMaterial
  active: number
  target: number
}

/**
 * Three.js 圆桌舞台：深色圆桌、发丝桌沿、二十个座位柱，
 * 每帧把座位坐标投影给 HTML 标牌层；指针视差限制在 ±0.35 x / ±0.2 y。
 * 支持打断：离屏或标签页隐藏时停止渲染，调用方负责在主题变化时重建颜色。
 */
export function createRoundTableScene(options: RoundTableSceneOptions): RoundTableSceneController {
  const { container, seats, onProject } = options
  const width = Math.max(container.clientWidth, 1)
  const height = Math.max(container.clientHeight, 1)

  const canvas = document.createElement('canvas')
  canvas.className = 'rt-stage-webgl'
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height, false)
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 60)
  camera.position.copy(CAMERA_BASE)
  camera.lookAt(CAMERA_TARGET)

  let mintColor = toColor(readToken('--ni-mint', '#8fe3c0'), '#8fe3c0')
  let rimColor = toColor(readToken('--ni-line', 'rgba(244, 244, 244, 0.17)'), '#3a3a3a')
  const rimFallback = new THREE.Color('#3a3a3a')
  if (rimColor.r + rimColor.g + rimColor.b < 0.05) rimColor = rimFallback.clone()

  const hemisphere = new THREE.HemisphereLight(0xffffff, 0x141414, 1.5)
  scene.add(hemisphere)
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.6)
  keyLight.position.set(3.5, 7.5, 4.5)
  scene.add(keyLight)
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.55)
  fillLight.position.set(-4.5, 3, -3.5)
  scene.add(fillLight)

  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []

  const trackGeometry = <T extends THREE.BufferGeometry>(geometry: T): T => {
    geometries.push(geometry)
    return geometry
  }
  const trackMaterial = <T extends THREE.Material>(material: T): T => {
    materials.push(material)
    return material
  }

  // 桌面与桌沿
  const tableGeometry = trackGeometry(new THREE.CylinderGeometry(TABLE_RADIUS, TABLE_RADIUS * 0.97, 0.18, 96))
  const tableMaterial = trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.46, metalness: 0.42 }),
  )
  const table = new THREE.Mesh(tableGeometry, tableMaterial)
  table.position.y = 0.09
  scene.add(table)

  const rimGeometry = trackGeometry(new THREE.TorusGeometry(TABLE_RADIUS, 0.014, 8, 144))
  const rimMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: rimColor }))
  const rim = new THREE.Mesh(rimGeometry, rimMaterial)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0.186
  scene.add(rim)

  const innerRimGeometry = trackGeometry(new THREE.TorusGeometry(TABLE_RADIUS * 0.66, 0.006, 6, 120))
  const innerRimMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({ color: rimColor, transparent: true, opacity: 0.55 }),
  )
  const innerRim = new THREE.Mesh(innerRimGeometry, innerRimMaterial)
  innerRim.rotation.x = Math.PI / 2
  innerRim.position.y = 0.187
  scene.add(innerRim)

  const centerGeometry = trackGeometry(new THREE.CircleGeometry(0.075, 28))
  const centerMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: mintColor }))
  const center = new THREE.Mesh(centerGeometry, centerMaterial)
  center.rotation.x = -Math.PI / 2
  center.position.y = 0.189
  scene.add(center)

  const postGeometry = trackGeometry(new THREE.CylinderGeometry(0.032, 0.045, 0.36, 12))
  const postMaterial = trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.5, metalness: 0.35 }),
  )
  const capGeometry = trackGeometry(new THREE.SphereGeometry(0.078, 18, 14))
  const haloGeometry = trackGeometry(new THREE.TorusGeometry(0.14, 0.011, 8, 32))

  const runtime: SeatRuntime[] = []
  const count = seats.length
  for (let index = 0; index < count; index += 1) {
    const seat = seats[index]
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(angle) * SEAT_RADIUS
    const z = Math.sin(angle) * SEAT_RADIUS

    const post = new THREE.Mesh(postGeometry, postMaterial)
    post.position.set(x, TABLE_TOP_Y - 0.02 + 0.18, z)
    scene.add(post)

    const capMaterial = trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x9a9a9a,
        emissive: mintColor.clone(),
        emissiveIntensity: 0,
        roughness: 0.34,
        metalness: 0.3,
      }),
    )
    const cap = new THREE.Mesh(capGeometry, capMaterial)
    cap.position.set(x, 0.6, z)
    scene.add(cap)

    const haloMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: mintColor, transparent: true, opacity: 0 }))
    const halo = new THREE.Mesh(haloGeometry, haloMaterial)
    halo.rotation.x = Math.PI / 2
    halo.position.set(x, 0.6, z)
    halo.visible = false
    scene.add(halo)

    runtime.push({
      id: seat.id,
      x,
      z,
      cap,
      capMaterial,
      halo,
      haloMaterial,
      active: 0,
      target: options.activeId === seat.id ? 1 : 0,
    })
  }
  if (options.activeId) {
    for (const seat of runtime) {
      if (seat.id === options.activeId) seat.active = 1
    }
  }

  // 指针视差
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
  const finePointer = window.matchMedia('(pointer: fine)')

  const onPointerMove = (event: PointerEvent) => {
    if (!finePointer.matches) return
    const rect = container.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    pointer.targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2))
    pointer.targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2))
  }
  const resetPointer = () => {
    pointer.targetX = 0
    pointer.targetY = 0
  }
  container.addEventListener('pointermove', onPointerMove)
  container.addEventListener('pointerleave', resetPointer)
  window.addEventListener('blur', resetPointer)

  // 主题 token 变化
  const applyTheme = () => {
    mintColor = toColor(readToken('--ni-mint', '#8fe3c0'), '#8fe3c0')
    const nextRim = toColor(readToken('--ni-line', 'rgba(244, 244, 244, 0.17)'), '#3a3a3a')
    rimMaterial.color.copy(nextRim.r + nextRim.g + nextRim.b < 0.05 ? rimFallback : nextRim)
    innerRimMaterial.color.copy(rimMaterial.color)
    centerMaterial.color.copy(mintColor)
    for (const seat of runtime) {
      seat.capMaterial.emissive.copy(mintColor)
      seat.haloMaterial.color.copy(mintColor)
    }
  }
  const themeObserver = new MutationObserver(applyTheme)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class', 'style'],
  })

  // 尺寸变化
  const resize = () => {
    const nextWidth = Math.max(container.clientWidth, 1)
    const nextHeight = Math.max(container.clientHeight, 1)
    renderer.setSize(nextWidth, nextHeight, false)
    camera.aspect = nextWidth / nextHeight
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)

  let visible = true
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      visible = entry ? entry.isIntersecting : true
      syncRunning()
    },
    { threshold: 0.05 },
  )
  intersectionObserver.observe(container)

  let rafId = 0
  let disposed = false
  let lastTime = 0

  const projected = new THREE.Vector3()

  const renderFrame = (time: number) => {
    rafId = 0
    if (disposed || !isRunning()) return
    const delta = lastTime === 0 ? 16 : Math.min(time - lastTime, 64)
    lastTime = time
    const ease = Math.min(1, delta / 220)

    pointer.x += (pointer.targetX - pointer.x) * Math.min(1, delta / 180)
    pointer.y += (pointer.targetY - pointer.y) * Math.min(1, delta / 180)
    camera.position.x = CAMERA_BASE.x + pointer.x * 0.35
    camera.position.y = CAMERA_BASE.y - pointer.y * 0.2
    camera.position.z = CAMERA_BASE.z
    camera.lookAt(CAMERA_TARGET)

    for (const seat of runtime) {
      seat.active += (seat.target - seat.active) * Math.min(1, ease * 2.4)
      const lift = seat.active * 0.08
      seat.cap.position.y = 0.6 + lift
      seat.cap.scale.setScalar(1 + seat.active * 0.28)
      seat.capMaterial.emissiveIntensity = seat.active * 0.85
      seat.capMaterial.color.setRGB(0.6 + seat.active * 0.04, 0.6 + seat.active * 0.35, 0.6 + seat.active * 0.22)
      seat.halo.visible = seat.active > 0.01
      seat.halo.position.y = 0.6 + lift
      seat.halo.scale.setScalar(0.75 + seat.active * 0.55)
      seat.haloMaterial.opacity = seat.active * 0.85

      projected.set(seat.x, 0.75 + lift, seat.z).project(camera)
      const x = (projected.x * 0.5 + 0.5) * 100
      const y = (-projected.y * 0.5 + 0.5) * 100
      const scale = 0.84 + ((1 - projected.y) / 2) * 0.18 + seat.active * 0.04
      const zIndex = Math.round((1 - projected.z) * 50)
      onProject({ id: seat.id, x, y, scale, z: zIndex })
    }

    renderer.render(scene, camera)
    rafId = requestAnimationFrame(renderFrame)
  }

  const isRunning = () => !disposed && visible && !document.hidden

  const syncRunning = () => {
    if (isRunning()) {
      if (!rafId) {
        lastTime = 0
        rafId = requestAnimationFrame(renderFrame)
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  const onVisibilityChange = () => syncRunning()
  document.addEventListener('visibilitychange', onVisibilityChange)

  container.appendChild(canvas)
  syncRunning()

  return {
    setActive(id: string | null) {
      for (const seat of runtime) {
        seat.target = seat.id === id ? 1 : 0
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', resetPointer)
      window.removeEventListener('blur', resetPointer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      themeObserver.disconnect()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) material.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
