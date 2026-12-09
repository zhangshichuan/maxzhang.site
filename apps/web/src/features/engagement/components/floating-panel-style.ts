import type { CSSProperties } from 'react'

const MOBILE_BREAKPOINT = 700
const DESKTOP_EDGE = 24
const MOBILE_EDGE = 8
const DISCUSSION_WIDTH = 1320
const DISCUSSION_HEIGHT = 980
const COMPOSER_WIDTH = 760
const COMPOSER_MAX_HEIGHT = 600
const COMPOSER_MIN_HEIGHT = 420
const GAP = 14

/**
 * 引用批注相关浮层的尺寸与定位。
 *
 * 讨论面板是一扇独立的大弹窗：宽度和高度直接按设备视口计算，
 * 默认居中，之后由用户拖拽。首次引用表单仍然贴着选区显示，
 * 但尺寸也更宽松，避免输入时被挤在小框里。
 */
export function quotePanelStyle(anchorRect: DOMRect, compact = false): CSSProperties {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const mobile = viewportWidth <= MOBILE_BREAKPOINT
  const edge = mobile ? MOBILE_EDGE : DESKTOP_EDGE

  if (!compact) {
    if (mobile) {
      const height = Math.min(DISCUSSION_HEIGHT, Math.round(viewportHeight * 0.92))
      return {
        left: 0,
        top: Math.max(0, viewportHeight - height),
        width: viewportWidth,
        height,
      }
    }

    const width = Math.min(DISCUSSION_WIDTH, viewportWidth - edge * 2)
    const height = Math.min(DISCUSSION_HEIGHT, viewportHeight - edge * 2)
    return {
      left: Math.max(edge, Math.round((viewportWidth - width) / 2)),
      top: Math.max(edge, Math.round((viewportHeight - height) / 2)),
      width,
      height,
    }
  }

  if (mobile) {
    const height = Math.min(COMPOSER_MAX_HEIGHT, Math.round(viewportHeight * 0.78))
    return {
      left: 0,
      top: Math.max(0, viewportHeight - height),
      width: viewportWidth,
      height,
    }
  }

  const width = Math.min(COMPOSER_WIDTH, viewportWidth - edge * 2)
  const left = Math.min(
    Math.max(anchorRect.left + anchorRect.width / 2 - width / 2, edge),
    Math.max(edge, viewportWidth - width - edge),
  )
  const preferredHeight = Math.min(COMPOSER_MAX_HEIGHT, Math.round(viewportHeight * 0.66))
  const minimumHeight = Math.min(COMPOSER_MIN_HEIGHT, viewportHeight - edge * 2)

  const sizing = (maxHeight: number): CSSProperties => {
    const height = Math.max(0, maxHeight)
    return { height, maxHeight: height }
  }

  const spaceBelow = viewportHeight - anchorRect.bottom - GAP - edge
  const spaceAbove = anchorRect.top - GAP - edge

  if (spaceBelow >= minimumHeight) {
    return {
      left,
      top: anchorRect.bottom + GAP,
      width,
      ...sizing(Math.min(preferredHeight, spaceBelow)),
    }
  }

  if (spaceAbove >= minimumHeight) {
    return {
      left,
      bottom: viewportHeight - anchorRect.top + GAP,
      width,
      ...sizing(Math.min(preferredHeight, spaceAbove)),
    }
  }

  // 视口很矮或选区正好在中间：贴着视口放一个足够大的表单。
  const height = Math.min(preferredHeight, viewportHeight - edge * 2)
  return {
    left,
    top: Math.max(edge, Math.round((viewportHeight - height) / 2)),
    width,
    ...sizing(height),
  }
}
