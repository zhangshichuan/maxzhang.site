import type { CSSProperties } from 'react'

/**
 * 引用批注相关浮层的统一尺寸与定位。
 *
 * 讨论面板和首次引用表单共用同一套宽高策略，避免读者点开引用后
 * 从一个很小的输入框跳到一个很大的讨论区。
 */
export function quotePanelStyle(anchorRect: DOMRect, fill = false): CSSProperties {
  const width = Math.min(640, window.innerWidth - 24)
  const left = Math.min(
    Math.max(anchorRect.left + anchorRect.width / 2 - width / 2, 12),
    Math.max(12, window.innerWidth - width - 12),
  )
  const spaceBelow = window.innerHeight - anchorRect.bottom
  const spaceAbove = anchorRect.top
  const preferredHeight = Math.min(440, Math.round(window.innerHeight * 0.58))

  const sizing = (maxHeight: number): CSSProperties =>
    fill ? { height: maxHeight, maxHeight } : { minHeight: Math.min(360, Math.max(280, maxHeight)), maxHeight }

  if (spaceBelow >= 320) {
    const maxHeight = Math.min(preferredHeight, spaceBelow - 20)
    return {
      left,
      top: anchorRect.bottom + 12,
      width,
      ...sizing(maxHeight),
    }
  }

  if (spaceAbove >= 320) {
    const maxHeight = Math.min(preferredHeight, spaceAbove - 20)
    return {
      left,
      bottom: window.innerHeight - anchorRect.top + 12,
      width,
      ...sizing(maxHeight),
    }
  }

  // 视口很矮或引用正好在中间：退化为贴近视口的大面板，保证仍能读讨论。
  const maxHeight = Math.min(preferredHeight, window.innerHeight - 24)
  return {
    left,
    top: 12,
    width,
    ...sizing(maxHeight),
  }
}
