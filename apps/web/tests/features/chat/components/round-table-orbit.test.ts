import { describe, expect, it } from 'vitest'
import {
  ORBIT_RX,
  ORBIT_RY,
  orbitFocusIndex,
  orbitPose,
  orbitRotationFor,
} from '@/src/features/chat/components/round-table-orbit'

const COUNT = 20

describe('orbital round table geometry', () => {
  it('puts the focused seat at the front center with full scale and opacity', () => {
    const pose = orbitPose(0, COUNT, orbitRotationFor(0, COUNT))
    expect(pose.x).toBeCloseTo(50, 6)
    expect(pose.y).toBeCloseTo(43 + ORBIT_RY, 6)
    expect(pose.scale).toBeCloseTo(1.17, 6)
    expect(pose.opacity).toBeCloseTo(1, 6)
    expect(pose.z).toBe(110)
  })

  it('puts the opposite seat at the back with the minimum scale, fade, and depth', () => {
    const pose = orbitPose(10, COUNT, orbitRotationFor(0, COUNT))
    expect(pose.x).toBeCloseTo(50, 6)
    expect(pose.y).toBeCloseTo(43 - ORBIT_RY, 6)
    expect(pose.scale).toBeCloseTo(0.67, 6)
    expect(pose.opacity).toBeCloseTo(0.38, 6)
    expect(pose.z).toBe(10)
  })

  it('keeps every seat on the ellipse and keeps depth ordering monotonic', () => {
    const rotation = orbitRotationFor(3, COUNT)
    const poses = Array.from({ length: COUNT }, (_, index) => orbitPose(index, COUNT, rotation))
    for (const pose of poses) {
      const dx = (pose.x - 50) / ORBIT_RX
      const dy = (pose.y - 43) / ORBIT_RY
      expect(dx * dx + dy * dy).toBeCloseTo(1, 6)
      expect(pose.scale).toBeGreaterThanOrEqual(0.67)
      expect(pose.scale).toBeLessThanOrEqual(1.17)
    }
    const sorted = [...poses].sort((a, b) => a.z - b.z)
    expect(sorted[0].z).toBe(10)
    expect(sorted[sorted.length - 1].z).toBe(110)
    expect(poses.filter((pose) => pose.z > 60).length).toBeGreaterThan(0)
    expect(poses.filter((pose) => pose.z < 40).length).toBeGreaterThan(0)
  })

  it('round-trips every focused seat and resists full-turn equivalents', () => {
    for (let index = 0; index < COUNT; index += 1) {
      const rotation = orbitRotationFor(index, COUNT)
      expect(orbitFocusIndex(rotation, COUNT)).toBe(index)
      expect(orbitFocusIndex(rotation + Math.PI * 2 * 2, COUNT)).toBe(index)
      expect(orbitFocusIndex(rotation - Math.PI * 2, COUNT)).toBe(index)
      expect(orbitFocusIndex(rotation + 0.14, COUNT)).toBe(index)
    }
  })
})
