export interface Point {
  x: number
  y: number
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Monotone cubic interpolation (Fritsch-Carlson tangents).
 *
 * The chart only needs a smooth line that never overshoots the data. A plain
 * Catmull-Rom curve can loop back between sparse points, which makes a trend
 * chart lie about direction. The limiter keeps each segment monotone.
 */
export function monotonePath(points: readonly Point[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`

  const count = points.length
  const dx: number[] = []
  const slope: number[] = []

  for (let index = 0; index < count - 1; index++) {
    dx[index] = points[index + 1].x - points[index].x
    slope[index] = dx[index] === 0 ? 0 : (points[index + 1].y - points[index].y) / dx[index]
  }

  const tangent: number[] = new Array(count)
  tangent[0] = slope[0]
  tangent[count - 1] = slope[count - 2]

  for (let index = 1; index < count - 1; index++) {
    if (slope[index - 1] * slope[index] <= 0) {
      tangent[index] = 0
    } else {
      tangent[index] = (slope[index - 1] + slope[index]) / 2
    }
  }

  for (let index = 0; index < count - 1; index++) {
    const current = slope[index]
    if (current === 0) {
      tangent[index] = 0
      tangent[index + 1] = 0
      continue
    }

    const a = tangent[index] / current
    const b = tangent[index + 1] / current
    const length = Math.hypot(a, b)

    if (length > 3) {
      tangent[index] = (3 * current * a) / length
      tangent[index + 1] = (3 * current * b) / length
    }
  }

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`

  for (let index = 0; index < count - 1; index++) {
    const start = points[index]
    const end = points[index + 1]
    const step = dx[index] / 3
    const c1x = start.x + step
    const c1y = start.y + tangent[index] * step
    const c2x = end.x - step
    const c2y = end.y - tangent[index + 1] * step

    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
  }

  return path
}

export function polar(cx: number, cy: number, radius: number, angleDegrees: number): Point {
  const radians = (angleDegrees * Math.PI) / 180
  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians),
  }
}
