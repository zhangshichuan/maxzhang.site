/**
 * Pure gesture decisions for the touch cast viewer. No DOM access here, so the
 * thresholds stay unit-testable and shared by the plate track and phone sheet.
 */
export interface PlateSwipeInput {
  dx: number
  dy: number
  velocityX: number
  width: number
}

/** -1 = previous plate, 1 = next plate, 0 = snap back to the current plate. */
export type PlateSwipeDirection = -1 | 0 | 1

/**
 * Track offset that settles a committed swipe onto the chosen neighbouring
 * slide. The base offset belongs to the current slide, so next moves the track
 * left by one slide and previous moves it right.
 */
export function plateSwipeTarget({
  base,
  direction,
  width,
}: {
  base: number
  direction: Exclude<PlateSwipeDirection, 0>
  width: number
}): number {
  return base - direction * width
}

export function resolvePlateSwipe({ dx, dy, velocityX, width }: PlateSwipeInput): PlateSwipeDirection {
  const distance = Math.abs(dx)
  if (distance === 0 || distance <= Math.abs(dy)) return 0
  const threshold = Math.max(48, Math.min(96, width * 0.18))
  const flicked = distance >= 16 && Math.abs(velocityX) >= 0.35
  if (distance < threshold && !flicked) return 0
  return dx < 0 ? 1 : -1
}

export interface SheetDismissInput {
  dy: number
  velocityY: number
  height: number
}

export function resolveSheetDismiss({ dy, velocityY, height }: SheetDismissInput): boolean {
  if (dy <= 0) return false
  const threshold = Math.max(72, Math.min(140, height * 0.18))
  if (dy >= threshold) return true
  return dy >= 24 && velocityY >= 0.5
}
