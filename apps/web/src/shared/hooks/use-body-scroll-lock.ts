'use client'

import { useEffect } from 'react'

/**
 * 移动端底部面板打开时锁住页面滚动，避免背后的正文跟着滑动。
 * 关闭时恢复原来的 overflow，保留当前滚动位置。
 */
export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [active])
}
