import { describe, expect, it } from 'vitest'
import { plateSwipeTarget, resolvePlateSwipe, resolveSheetDismiss } from '@/src/features/taste/model'

describe('cast viewer plate swipe', () => {
  it('ignores vertical or diagonal-dominant gestures', () => {
    expect(resolvePlateSwipe({ dx: 80, dy: 120, velocityX: 1, width: 358 })).toBe(0)
    expect(resolvePlateSwipe({ dx: 80, dy: 80, velocityX: 1, width: 358 })).toBe(0)
  })

  it('needs a distance threshold that scales with the stage width', () => {
    expect(resolvePlateSwipe({ dx: -60, dy: 0, velocityX: 0, width: 358 })).toBe(0)
    expect(resolvePlateSwipe({ dx: -70, dy: 0, velocityX: 0, width: 358 })).toBe(1)
    expect(resolvePlateSwipe({ dx: 49, dy: 0, velocityX: 0, width: 200 })).toBe(-1)
    expect(resolvePlateSwipe({ dx: -90, dy: 0, velocityX: 0, width: 900 })).toBe(0)
    expect(resolvePlateSwipe({ dx: -97, dy: 0, velocityX: 0, width: 900 })).toBe(1)
  })

  it('settles toward the chosen slide in the swipe direction', () => {
    const width = 390
    expect(plateSwipeTarget({ base: -width, direction: 1, width })).toBe(-2 * width)
    expect(plateSwipeTarget({ base: -width, direction: -1, width })).toBe(0)
    expect(plateSwipeTarget({ base: -2 * width, direction: 1, width })).toBe(-3 * width)
  })

  it('accepts a quick flick even below the distance threshold', () => {
    expect(resolvePlateSwipe({ dx: -20, dy: 4, velocityX: -0.5, width: 358 })).toBe(1)
    expect(resolvePlateSwipe({ dx: 20, dy: 4, velocityX: 0.5, width: 358 })).toBe(-1)
    expect(resolvePlateSwipe({ dx: -20, dy: 4, velocityX: -0.2, width: 358 })).toBe(0)
    expect(resolvePlateSwipe({ dx: -10, dy: 0, velocityX: -1.5, width: 358 })).toBe(0)
  })
})

describe('cast viewer sheet dismiss', () => {
  it('dismisses once the pull passes the capped threshold', () => {
    expect(resolveSheetDismiss({ dy: 0, velocityY: 0, height: 844 })).toBe(false)
    expect(resolveSheetDismiss({ dy: 139, velocityY: 0, height: 844 })).toBe(false)
    expect(resolveSheetDismiss({ dy: 140, velocityY: 0, height: 844 })).toBe(true)
    expect(resolveSheetDismiss({ dy: 71, velocityY: 0, height: 390 })).toBe(false)
    expect(resolveSheetDismiss({ dy: 72, velocityY: 0, height: 390 })).toBe(true)
  })

  it('accepts a short fast flick and rejects upward drags', () => {
    expect(resolveSheetDismiss({ dy: 24, velocityY: 0.5, height: 844 })).toBe(true)
    expect(resolveSheetDismiss({ dy: 24, velocityY: 0.4, height: 844 })).toBe(false)
    expect(resolveSheetDismiss({ dy: 23, velocityY: 1.2, height: 844 })).toBe(false)
    expect(resolveSheetDismiss({ dy: -40, velocityY: 1, height: 844 })).toBe(false)
  })
})
