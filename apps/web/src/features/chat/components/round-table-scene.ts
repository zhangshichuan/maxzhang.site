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

const TABLE_RADIUS = 1.9
const TABLE_TOP_RADIUS = 1.842
const SOCKET_RADIUS = 1.6
const LABEL_RADIUS = 2.26
const CAMERA_FOV = 30
const CAMERA_ELEVATION = (32 * Math.PI) / 180
const CAMERA_TARGET = new THREE.Vector3(0, -0.03, 0.06)
const PARALLAX_X = 0.35
const PARALLAX_Y = 0.2
const INDICATOR_START = 0.34
const INDICATOR_END = 1.5
const TWO_PI = Math.PI * 2

type ThemePalette = {
  light: boolean
  topLight: string
  topMid: string
  topEdge: string
  topRim: string
  sheen: string
  grain: string
  rim: string
  hub: string
  recess: string
  shadowOpacity: number
  hemiSky: number
  hemiGround: number
  hemiIntensity: number
  keyColor: number
  keyIntensity: number
  fillColor: number
  fillIntensity: number
  backColor: number
  backIntensity: number
  tableRoughness: number
  tableMetalness: number
  rimRoughness: number
  rimMetalness: number
  hubRoughness: number
  hubMetalness: number
  inlayOpacity: number
  inlaySoftOpacity: number
  tickMajorOpacity: number
  tickMinorOpacity: number
  socketRingOpacity: number
  socketDotOpacity: number
  rimLineOpacity: number
  pinRingOpacity: number
}

const DARK_PALETTE: ThemePalette = {
  light: false,
  topLight: '#30363e',
  topMid: '#21262c',
  topEdge: '#14171c',
  topRim: '#0c0e11',
  sheen: 'rgba(255, 255, 255, 0.06)',
  grain: '214, 226, 240',
  rim: '#23272d',
  hub: '#3e4650',
  recess: '#07090b',
  shadowOpacity: 0.62,
  hemiSky: 0xcbd8e8,
  hemiGround: 0x07080a,
  hemiIntensity: 1.05,
  keyColor: 0xf4f7fb,
  keyIntensity: 2.7,
  fillColor: 0xb8cde4,
  fillIntensity: 0.65,
  backColor: 0xe4edf7,
  backIntensity: 0.9,
  tableRoughness: 0.42,
  tableMetalness: 0.35,
  rimRoughness: 0.34,
  rimMetalness: 0.55,
  hubRoughness: 0.35,
  hubMetalness: 0.55,
  inlayOpacity: 0.36,
  inlaySoftOpacity: 0.22,
  tickMajorOpacity: 0.55,
  tickMinorOpacity: 0.28,
  socketRingOpacity: 0.6,
  socketDotOpacity: 0.8,
  rimLineOpacity: 0.45,
  pinRingOpacity: 0.5,
}

const LIGHT_PALETTE: ThemePalette = {
  light: true,
  topLight: '#f2ede2',
  topMid: '#e6dfd2',
  topEdge: '#d6cebf',
  topRim: '#c2b9a8',
  sheen: 'rgba(255, 255, 255, 0.32)',
  grain: '68, 58, 44',
  rim: '#cbc3b3',
  hub: '#4b4842',
  recess: '#b3a892',
  shadowOpacity: 0.24,
  hemiSky: 0xfffaf0,
  hemiGround: 0xc9bfae,
  hemiIntensity: 1.15,
  keyColor: 0xfff7e9,
  keyIntensity: 2.1,
  fillColor: 0xf2ece0,
  fillIntensity: 0.75,
  backColor: 0xffffff,
  backIntensity: 0.7,
  tableRoughness: 0.62,
  tableMetalness: 0.12,
  rimRoughness: 0.5,
  rimMetalness: 0.18,
  hubRoughness: 0.45,
  hubMetalness: 0.35,
  inlayOpacity: 0.42,
  inlaySoftOpacity: 0.26,
  tickMajorOpacity: 0.5,
  tickMinorOpacity: 0.26,
  socketRingOpacity: 0.55,
  socketDotOpacity: 0.75,
  rimLineOpacity: 0.34,
  pinRingOpacity: 0.45,
}

function readToken(name: string, fallback: string): string {
  try {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    return value || fallback
  } catch {
    return fallback
  }
}

function stripAlpha(value: string): string {
  return value.replace(/^rgba\((.+),\s*[^,)]+\)$/i, 'rgb($1)')
}

function toColor(value: string, fallback: string): THREE.Color {
  try {
    return new THREE.Color(stripAlpha(value))
  } catch {
    return new THREE.Color(fallback)
  }
}

function readTheme(): ThemePalette {
  return document.documentElement.dataset.theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE
}

function readMintColor(palette: ThemePalette): THREE.Color {
  return toColor(readToken('--ni-mint', palette.light ? '#08705a' : '#8fe3c0'), palette.light ? '#08705a' : '#8fe3c0')
}

function readLineColor(palette: ThemePalette): THREE.Color {
  return toColor(
    readToken('--ni-line', palette.light ? 'rgba(10, 10, 10, 0.16)' : 'rgba(244, 244, 244, 0.17)'),
    palette.light ? '#0a0a0a' : '#f4f4f4',
  )
}

function createTopTexture(palette: ThemePalette, anisotropy: number): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const center = size / 2
    const gradient = context.createRadialGradient(size * 0.36, size * 0.3, size * 0.02, center, center, size * 0.52)
    gradient.addColorStop(0, palette.topLight)
    gradient.addColorStop(0.44, palette.topMid)
    gradient.addColorStop(0.82, palette.topEdge)
    gradient.addColorStop(1, palette.topRim)
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)

    for (let radius = 10, ringIndex = 0; radius < size * 0.52; radius += 5, ringIndex += 1) {
      context.beginPath()
      context.arc(center, center, radius, 0, TWO_PI)
      context.lineWidth = 1
      context.strokeStyle = `rgba(${palette.grain}, ${ringIndex % 2 === 0 ? 0.02 : 0.009})`
      context.stroke()
    }

    const sheen = context.createLinearGradient(size * 0.12, size * 0.08, size * 0.88, size * 0.92)
    sheen.addColorStop(0, palette.sheen)
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)')
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0)')
    context.fillStyle = sheen
    context.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = anisotropy
  return texture
}

function createShadowTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const center = size / 2
    const gradient = context.createRadialGradient(center, center, size * 0.08, center, center, size * 0.5)
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.92)')
    gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.5)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createTickGeometry(
  angles: number[],
  inner: number,
  outer: number,
  halfWidth: number,
  y: number,
): THREE.BufferGeometry {
  const positions: number[] = []
  const indices: number[] = []
  for (const angle of angles) {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const tangentX = -sin * halfWidth
    const tangentZ = cos * halfWidth
    const base = positions.length / 3
    const corners: Array<[number, number, number]> = [
      [cos * inner - tangentX, y, sin * inner - tangentZ],
      [cos * outer - tangentX, y, sin * outer - tangentZ],
      [cos * outer + tangentX, y, sin * outer + tangentZ],
      [cos * inner + tangentX, y, sin * inner + tangentZ],
    ]
    for (const corner of corners) positions.push(corner[0], corner[1], corner[2])
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  return geometry
}

function fitCameraDistance(aspect: number): number {
  const tanHalfFov = Math.tan((CAMERA_FOV * Math.PI) / 360)
  const halfWidth = LABEL_RADIUS + 0.16
  const halfHeight = LABEL_RADIUS * Math.sin(CAMERA_ELEVATION) + 0.18
  const horizontal = halfWidth / (0.9 * tanHalfFov * aspect)
  const vertical = halfHeight / (0.84 * tanHalfFov)
  return Math.min(9.8, Math.max(5.4, Math.max(horizontal, vertical)))
}

type SeatRuntime = {
  id: string
  angle: number
  x: number
  z: number
  active: number
  target: number
  baseColor: THREE.Color
  socketRing: THREE.Mesh
  socketRingMaterial: THREE.MeshBasicMaterial
  socketDot: THREE.Mesh
  socketDotMaterial: THREE.MeshBasicMaterial
  halo: THREE.Mesh
  haloMaterial: THREE.MeshBasicMaterial
}

/**
 * Three.js 圆桌舞台：车削仪表桌（斜切外沿、内收下沿、同心嵌线、径向刻度、
 * 低矮中心枢纽与薄荷销钉）、二十个内嵌座位环，以及发言时从枢纽伸向座位的
 * 薄荷指示线。每帧把外侧标牌坐标投影给 HTML 层；指针视差限制在 ±0.35 x /
 * ±0.2 y。离屏或标签页隐藏时停止渲染，主题变化时重读主题色与 token。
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
  const anisotropy = renderer.capabilities.getMaxAnisotropy()

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 60)
  let cameraDistance = fitCameraDistance(camera.aspect)
  const cameraBase = new THREE.Vector3()
  const updateCameraBase = () => {
    const sinElevation = Math.sin(CAMERA_ELEVATION)
    const cosElevation = Math.cos(CAMERA_ELEVATION)
    cameraBase.set(
      CAMERA_TARGET.x,
      CAMERA_TARGET.y + sinElevation * cameraDistance,
      CAMERA_TARGET.z + cosElevation * cameraDistance,
    )
  }
  updateCameraBase()
  camera.position.copy(cameraBase)
  camera.lookAt(CAMERA_TARGET)

  let palette = readTheme()
  let mintColor = readMintColor(palette)
  let lineColor = readLineColor(palette)

  const hemisphere = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, palette.hemiIntensity)
  scene.add(hemisphere)
  const keyLight = new THREE.DirectionalLight(palette.keyColor, palette.keyIntensity)
  keyLight.position.set(3.6, 7, 4.6)
  scene.add(keyLight)
  const fillLight = new THREE.DirectionalLight(palette.fillColor, palette.fillIntensity)
  fillLight.position.set(-5, 3.6, -2.8)
  scene.add(fillLight)
  const backLight = new THREE.DirectionalLight(palette.backColor, palette.backIntensity)
  backLight.position.set(-1.6, 3.2, -6.4)
  scene.add(backLight)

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

  const shadowTexture = createShadowTexture()
  let topTexture = createTopTexture(palette, anisotropy)
  const textures: THREE.Texture[] = [shadowTexture, topTexture]

  // 地面柔光阴影
  const shadowGeometry = trackGeometry(new THREE.PlaneGeometry(5.4, 3.7))
  const shadowMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: palette.shadowOpacity,
    }),
  )
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(-0.04, -0.176, 0.05)
  scene.add(shadow)

  // 桌面
  const topGeometry = trackGeometry(new THREE.CircleGeometry(TABLE_TOP_RADIUS, 128))
  const topMaterial = trackMaterial(
    new THREE.MeshStandardMaterial({
      map: topTexture,
      roughness: palette.tableRoughness,
      metalness: palette.tableMetalness,
    }),
  )
  const topMesh = new THREE.Mesh(topGeometry, topMaterial)
  topMesh.rotation.x = -Math.PI / 2
  topMesh.position.y = 0.001
  scene.add(topMesh)

  // 斜切外沿与内收下沿
  const lathePoints = [
    new THREE.Vector2(1.84, 0),
    new THREE.Vector2(1.868, -0.01),
    new THREE.Vector2(1.888, -0.034),
    new THREE.Vector2(TABLE_RADIUS, -0.06),
    new THREE.Vector2(TABLE_RADIUS, -0.1),
    new THREE.Vector2(1.878, -0.132),
    new THREE.Vector2(1.832, -0.156),
    new THREE.Vector2(1.74, -0.164),
    new THREE.Vector2(1.64, -0.148),
    new THREE.Vector2(1.54, -0.126),
    new THREE.Vector2(1.38, -0.118),
  ]
  const rimGeometry = trackGeometry(new THREE.LatheGeometry(lathePoints, 160))
  const rimMaterial = trackMaterial(
    new THREE.MeshStandardMaterial({
      color: palette.rim,
      roughness: palette.rimRoughness,
      metalness: palette.rimMetalness,
      side: THREE.DoubleSide,
    }),
  )
  const rimMesh = new THREE.Mesh(rimGeometry, rimMaterial)
  scene.add(rimMesh)

  const rimLineGeometry = trackGeometry(new THREE.TorusGeometry(1.845, 0.004, 6, 160))
  const rimLineMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.rimLineOpacity,
      depthWrite: false,
    }),
  )
  const rimLine = new THREE.Mesh(rimLineGeometry, rimLineMaterial)
  rimLine.rotation.x = Math.PI / 2
  rimLine.position.y = 0.003
  scene.add(rimLine)

  // 二十个座位角度；外圈刻度与座位对齐
  const count = seats.length
  const step = count > 0 ? TWO_PI / count : TWO_PI
  const angles = seats.map((_, index) => (index / count) * TWO_PI - Math.PI / 2)
  const minorAngles = angles.flatMap((angle) => [angle + step / 3, angle + (step * 2) / 3])

  const tickMajorGeometry = trackGeometry(createTickGeometry(angles, 1.71, 1.8, 0.012, 0.007))
  const tickMajorMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.tickMajorOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  )
  const tickMajor = new THREE.Mesh(tickMajorGeometry, tickMajorMaterial)
  scene.add(tickMajor)

  const tickMinorGeometry = trackGeometry(createTickGeometry(minorAngles, 1.755, 1.8, 0.006, 0.007))
  const tickMinorMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.tickMinorOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  )
  const tickMinor = new THREE.Mesh(tickMinorGeometry, tickMinorMaterial)
  scene.add(tickMinor)

  // 同心嵌线
  const inlayOuterGeometry = trackGeometry(new THREE.TorusGeometry(1.47, 0.0042, 6, 144))
  const inlayOuterMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.inlayOpacity,
      depthWrite: false,
    }),
  )
  const inlayOuter = new THREE.Mesh(inlayOuterGeometry, inlayOuterMaterial)
  inlayOuter.rotation.x = Math.PI / 2
  inlayOuter.position.y = 0.006
  scene.add(inlayOuter)

  const inlayMidGeometry = trackGeometry(new THREE.TorusGeometry(1.12, 0.003, 6, 128))
  const inlayMidMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.inlaySoftOpacity,
      depthWrite: false,
    }),
  )
  const inlayMid = new THREE.Mesh(inlayMidGeometry, inlayMidMaterial)
  inlayMid.rotation.x = Math.PI / 2
  inlayMid.position.y = 0.006
  scene.add(inlayMid)

  const inlayInnerGeometry = trackGeometry(new THREE.TorusGeometry(0.62, 0.003, 6, 112))
  const inlayInnerMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.inlaySoftOpacity,
      depthWrite: false,
    }),
  )
  const inlayInner = new THREE.Mesh(inlayInnerGeometry, inlayInnerMaterial)
  inlayInner.rotation.x = Math.PI / 2
  inlayInner.position.y = 0.006
  scene.add(inlayInner)

  // 中心枢纽与薄荷销钉
  const hubGeometry = trackGeometry(new THREE.CylinderGeometry(0.25, 0.295, 0.05, 72))
  const hubMaterial = trackMaterial(
    new THREE.MeshStandardMaterial({
      color: palette.hub,
      roughness: palette.hubRoughness,
      metalness: palette.hubMetalness,
    }),
  )
  const hub = new THREE.Mesh(hubGeometry, hubMaterial)
  hub.position.y = 0.025
  scene.add(hub)

  const hubBaseGeometry = trackGeometry(new THREE.TorusGeometry(0.295, 0.006, 6, 96))
  const hubBaseMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.inlayOpacity,
      depthWrite: false,
    }),
  )
  const hubBase = new THREE.Mesh(hubBaseGeometry, hubBaseMaterial)
  hubBase.rotation.x = Math.PI / 2
  hubBase.position.y = 0.008
  scene.add(hubBase)

  const hubTopRingGeometry = trackGeometry(new THREE.TorusGeometry(0.18, 0.003, 6, 80))
  const hubTopRingMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: palette.inlaySoftOpacity,
      depthWrite: false,
    }),
  )
  const hubTopRing = new THREE.Mesh(hubTopRingGeometry, hubTopRingMaterial)
  hubTopRing.rotation.x = Math.PI / 2
  hubTopRing.position.y = 0.052
  scene.add(hubTopRing)

  const pinGeometry = trackGeometry(new THREE.CylinderGeometry(0.048, 0.052, 0.015, 32))
  const pinMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: mintColor }))
  const pin = new THREE.Mesh(pinGeometry, pinMaterial)
  pin.position.y = 0.0575
  scene.add(pin)

  const pinRingGeometry = trackGeometry(new THREE.TorusGeometry(0.08, 0.004, 6, 48))
  const pinRingMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: mintColor,
      transparent: true,
      opacity: palette.pinRingOpacity,
      depthWrite: false,
    }),
  )
  const pinRing = new THREE.Mesh(pinRingGeometry, pinRingMaterial)
  pinRing.rotation.x = Math.PI / 2
  pinRing.position.y = 0.052
  scene.add(pinRing)

  // 座位内嵌环
  const recessGeometry = trackGeometry(new THREE.CircleGeometry(0.064, 24))
  const recessMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: palette.recess }))
  const socketRingGeometry = trackGeometry(new THREE.TorusGeometry(0.08, 0.0055, 6, 32))
  const socketDotGeometry = trackGeometry(new THREE.CircleGeometry(0.022, 16))
  const haloGeometry = trackGeometry(new THREE.TorusGeometry(0.135, 0.0055, 6, 40))

  const runtime: SeatRuntime[] = []
  for (let index = 0; index < count; index += 1) {
    const seat = seats[index]
    const angle = angles[index]
    const x = Math.cos(angle) * SOCKET_RADIUS
    const z = Math.sin(angle) * SOCKET_RADIUS

    const recess = new THREE.Mesh(recessGeometry, recessMaterial)
    recess.rotation.x = -Math.PI / 2
    recess.position.set(x, 0.004, z)
    scene.add(recess)

    const baseColor = lineColor.clone()
    const socketRingMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        color: baseColor.clone(),
        transparent: true,
        opacity: palette.socketRingOpacity,
        depthWrite: false,
      }),
    )
    const socketRing = new THREE.Mesh(socketRingGeometry, socketRingMaterial)
    socketRing.rotation.x = Math.PI / 2
    socketRing.position.set(x, 0.0095, z)
    scene.add(socketRing)

    const socketDotMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        color: baseColor.clone(),
        transparent: true,
        opacity: palette.socketDotOpacity,
        depthWrite: false,
      }),
    )
    const socketDot = new THREE.Mesh(socketDotGeometry, socketDotMaterial)
    socketDot.rotation.x = -Math.PI / 2
    socketDot.position.set(x, 0.011, z)
    scene.add(socketDot)

    const haloMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        color: mintColor.clone(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    )
    const halo = new THREE.Mesh(haloGeometry, haloMaterial)
    halo.rotation.x = Math.PI / 2
    halo.position.set(x, 0.0105, z)
    halo.visible = false
    scene.add(halo)

    runtime.push({
      id: seat.id,
      angle,
      x,
      z,
      active: 0,
      target: options.activeId === seat.id ? 1 : 0,
      baseColor,
      socketRing,
      socketRingMaterial,
      socketDot,
      socketDotMaterial,
      halo,
      haloMaterial,
    })
  }

  // 发言指示线
  const indicator = new THREE.Group()
  const indicatorMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: mintColor.clone(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
  const indicatorLength = INDICATOR_END - INDICATOR_START
  const indicatorLineGeometry = trackGeometry(new THREE.PlaneGeometry(1, 1))
  const indicatorLine = new THREE.Mesh(indicatorLineGeometry, indicatorMaterial)
  indicatorLine.rotation.x = -Math.PI / 2
  indicatorLine.scale.set(indicatorLength, 0.016, 1)
  indicatorLine.position.set((INDICATOR_START + INDICATOR_END) / 2, 0.018, 0)
  indicator.add(indicatorLine)

  const indicatorDotGeometry = trackGeometry(new THREE.CircleGeometry(0.03, 24))
  const indicatorDot = new THREE.Mesh(indicatorDotGeometry, indicatorMaterial)
  indicatorDot.rotation.x = -Math.PI / 2
  indicatorDot.position.set(INDICATOR_END - 0.025, 0.018, 0)
  indicator.add(indicatorDot)

  const initialIndex = options.activeId ? seats.findIndex((seat) => seat.id === options.activeId) : -1
  let indicatorAngle = initialIndex >= 0 ? angles[initialIndex] : (angles[0] ?? -Math.PI / 2)
  let indicatorTargetAngle = indicatorAngle
  let indicatorOpacity = initialIndex >= 0 ? 1 : 0
  let indicatorTargetOpacity = indicatorOpacity
  indicator.rotation.y = -indicatorAngle
  indicator.visible = indicatorOpacity > 0.01
  scene.add(indicator)

  for (const seat of runtime) {
    if (seat.target === 1) seat.active = 1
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
    palette = readTheme()
    mintColor = readMintColor(palette)
    lineColor = readLineColor(palette)

    hemisphere.color.setHex(palette.hemiSky)
    hemisphere.groundColor.setHex(palette.hemiGround)
    hemisphere.intensity = palette.hemiIntensity
    keyLight.color.setHex(palette.keyColor)
    keyLight.intensity = palette.keyIntensity
    fillLight.color.setHex(palette.fillColor)
    fillLight.intensity = palette.fillIntensity
    backLight.color.setHex(palette.backColor)
    backLight.intensity = palette.backIntensity

    const nextTexture = createTopTexture(palette, anisotropy)
    const previousTexture = topTexture
    topTexture = nextTexture
    textures[1] = nextTexture
    topMaterial.map = nextTexture
    topMaterial.roughness = palette.tableRoughness
    topMaterial.metalness = palette.tableMetalness
    topMaterial.needsUpdate = true
    previousTexture.dispose()

    rimMaterial.color.set(palette.rim)
    rimMaterial.roughness = palette.rimRoughness
    rimMaterial.metalness = palette.rimMetalness
    hubMaterial.color.set(palette.hub)
    hubMaterial.roughness = palette.hubRoughness
    hubMaterial.metalness = palette.hubMetalness
    recessMaterial.color.set(palette.recess)
    shadowMaterial.opacity = palette.shadowOpacity

    rimLineMaterial.color.copy(lineColor)
    rimLineMaterial.opacity = palette.rimLineOpacity
    tickMajorMaterial.color.copy(lineColor)
    tickMajorMaterial.opacity = palette.tickMajorOpacity
    tickMinorMaterial.color.copy(lineColor)
    tickMinorMaterial.opacity = palette.tickMinorOpacity
    inlayOuterMaterial.color.copy(lineColor)
    inlayOuterMaterial.opacity = palette.inlayOpacity
    inlayMidMaterial.color.copy(lineColor)
    inlayMidMaterial.opacity = palette.inlaySoftOpacity
    inlayInnerMaterial.color.copy(lineColor)
    inlayInnerMaterial.opacity = palette.inlaySoftOpacity
    hubBaseMaterial.color.copy(lineColor)
    hubBaseMaterial.opacity = palette.inlayOpacity
    hubTopRingMaterial.color.copy(lineColor)
    hubTopRingMaterial.opacity = palette.inlaySoftOpacity
    pinMaterial.color.copy(mintColor)
    pinRingMaterial.color.copy(mintColor)
    pinRingMaterial.opacity = palette.pinRingOpacity
    indicatorMaterial.color.copy(mintColor)
    for (const seat of runtime) {
      seat.baseColor.copy(lineColor)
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
    cameraDistance = fitCameraDistance(camera.aspect)
    updateCameraBase()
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
    const ease = 1 - Math.exp(-delta / 110)

    pointer.x += (pointer.targetX - pointer.x) * Math.min(1, delta / 180)
    pointer.y += (pointer.targetY - pointer.y) * Math.min(1, delta / 180)
    camera.position.set(cameraBase.x + pointer.x * PARALLAX_X, cameraBase.y - pointer.y * PARALLAX_Y, cameraBase.z)
    camera.lookAt(CAMERA_TARGET)

    for (const seat of runtime) {
      seat.active += (seat.target - seat.active) * ease
      const active = Math.min(1, Math.max(0, seat.active))

      seat.socketRingMaterial.color.copy(seat.baseColor).lerp(mintColor, active)
      seat.socketRingMaterial.opacity = palette.socketRingOpacity + active * (1 - palette.socketRingOpacity)
      seat.socketRing.scale.setScalar(1 + active * 0.28)
      seat.socketDotMaterial.color.copy(seat.baseColor).lerp(mintColor, active)
      seat.socketDotMaterial.opacity = palette.socketDotOpacity + active * (1 - palette.socketDotOpacity)
      seat.socketDot.scale.setScalar(1 + active * 0.55)
      seat.halo.visible = active > 0.01
      seat.halo.scale.setScalar(0.85 + active * 0.32)
      seat.haloMaterial.opacity = active * 0.8

      projected
        .set(Math.cos(seat.angle) * LABEL_RADIUS, 0.15 + active * 0.035, Math.sin(seat.angle) * LABEL_RADIUS)
        .project(camera)
      const x = (projected.x * 0.5 + 0.5) * 100
      const y = (-projected.y * 0.5 + 0.5) * 100
      const scale = 0.86 + ((1 - projected.y) / 2) * 0.16 + active * 0.04
      const zIndex = Math.round((1 - projected.z) * 50)
      onProject({ id: seat.id, x, y, scale, z: zIndex })
    }

    let angleDelta = indicatorTargetAngle - indicatorAngle
    angleDelta = Math.atan2(Math.sin(angleDelta), Math.cos(angleDelta))
    indicatorAngle += angleDelta * ease
    indicatorOpacity += (indicatorTargetOpacity - indicatorOpacity) * ease
    indicator.rotation.y = -indicatorAngle
    indicatorMaterial.opacity = indicatorOpacity * 0.92
    indicator.visible = indicatorOpacity > 0.01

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
      const index = id ? seats.findIndex((seat) => seat.id === id) : -1
      indicatorTargetOpacity = index >= 0 ? 1 : 0
      if (index >= 0) indicatorTargetAngle = angles[index]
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
      for (const texture of textures) texture.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
