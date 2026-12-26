'use client'

import { getComments } from '@/src/features/engagement/server-functions'
import type { CommentWithReplies } from '@/src/features/engagement/model'
import { subscribeCommentAdded } from '@/src/features/engagement/model/comment-events'
import {
  findQuoteRange,
  indexProse,
  rangeToProseOffsets,
  type ProseIndex,
} from '@/src/features/engagement/model/quote-anchor'
import { unescapeHtml } from '@/src/shared/utils'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { QuotePopover } from './quote-popover'

interface QuoteAnnotationsProps {
  slug: string
  locale: string
  /** Container whose text carries quote annotations; defaults to article prose. */
  rootSelector?: string
}

interface AnnotationRange {
  root: CommentWithReplies
  rootId: number
  range: Range
  start: number
  end: number
}

interface ActiveAnnotation {
  root: CommentWithReplies
  rect: DOMRect
  /** 点击或聚焦后固定，不因鼠标移出而关闭。 */
  pinned: boolean
}

const HIGHLIGHT_NAME = 'ni-comment-quote'
const HOVER_DELAY = 140
const CLOSE_DELAY = 220

type HighlightRegistryLike = {
  set: (name: string, highlight: Highlight) => void
  delete: (name: string) => void
}

function findRoot(tree: CommentWithReplies[], id: number): CommentWithReplies | null {
  for (const node of tree) {
    if (node.id === id) return node
    const found = findRoot(node.replies, id)
    if (found) return found
  }
  return null
}

function highlightRegistry(): HighlightRegistryLike | null {
  if (typeof CSS === 'undefined' || !('highlights' in CSS) || typeof Highlight === 'undefined') return null
  return CSS.highlights as unknown as HighlightRegistryLike
}

function syncHighlight(ranges: AnnotationRange[]) {
  const registry = highlightRegistry()
  if (!registry) return
  if (ranges.length === 0) {
    registry.delete(HIGHLIGHT_NAME)
    return
  }
  try {
    registry.set(HIGHLIGHT_NAME, new Highlight(...ranges.map((item) => item.range)))
  } catch {
    registry.delete(HIGHLIGHT_NAME)
  }
}

function pointToProseOffset(index: ProseIndex, x: number, y: number): number | null {
  let node: Node | null = null
  let offset = 0

  try {
    if (document.caretPositionFromPoint) {
      const position = document.caretPositionFromPoint(x, y)
      if (position) {
        node = position.offsetNode
        offset = position.offset
      }
    } else if (document.caretRangeFromPoint) {
      const range = document.caretRangeFromPoint(x, y)
      if (range) {
        node = range.startContainer
        offset = range.startOffset
      }
    }
  } catch {
    return null
  }

  if (!node || node.nodeType !== Node.TEXT_NODE || !index.root.contains(node)) return null
  const start = index.offsets.get(node as Text)
  return start === undefined ? null : start + offset
}

export function QuoteAnnotations({ slug, locale, rootSelector = '.ni-prose' }: QuoteAnnotationsProps) {
  const [comments, setComments] = useState<CommentWithReplies[]>([])
  const [active, setActive] = useState<ActiveAnnotation | null>(null)
  const rangesRef = useRef<AnnotationRange[]>([])
  const indexRef = useRef<ProseIndex | null>(null)
  const activeRef = useRef<ActiveAnnotation | null>(null)
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tapStartRef = useRef<{ pointerId: number; x: number; y: number; at: number } | null>(null)

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = null
  }, [])

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    closeTimerRef.current = null
  }, [])

  const open = useCallback((annotation: ActiveAnnotation) => {
    activeRef.current = annotation
    setActive(annotation)
  }, [])

  const close = useCallback(() => {
    clearHoverTimer()
    clearCloseTimer()
    activeRef.current = null
    setActive(null)
  }, [clearCloseTimer, clearHoverTimer])

  /** 面板被点击、聚焦或输入时固定下来，不再受鼠标移出、页面滚动影响。 */
  const pin = useCallback(() => {
    const current = activeRef.current
    if (!current || current.pinned) return
    const next = { ...current, pinned: true }
    activeRef.current = next
    setActive(next)
  }, [])

  const hasFocusInside = useCallback(() => {
    if (activeRef.current?.pinned) return true
    const popover = document.querySelector<HTMLElement>('.ni-quote-popover')
    return popover !== null && popover.contains(document.activeElement)
  }, [])

  const isEngaged = useCallback(() => {
    const popover = document.querySelector<HTMLElement>('.ni-quote-popover')
    return hasFocusInside() || (popover !== null && popover.matches(':hover'))
  }, [hasFocusInside])

  const scheduleClose = useCallback(() => {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      if (isEngaged()) return
      activeRef.current = null
      setActive(null)
    }, CLOSE_DELAY)
  }, [clearCloseTimer, isEngaged])

  const refresh = useCallback(async () => {
    try {
      const loaded = await getComments({ data: { slug } })
      setComments(loaded)
      setActive((current) => {
        if (!current) return null
        const root = findRoot(loaded, current.root.id)
        if (!root) return null
        const next = { root, rect: current.rect, pinned: current.pinned }
        activeRef.current = next
        return next
      })
    } catch (error) {
      console.error('Failed to refresh quote annotations:', error)
    }
  }, [slug])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const loaded = await getComments({ data: { slug } })
        if (!cancelled) setComments(loaded)
      } catch (error) {
        console.error('Failed to load quote annotations:', error)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [slug])

  useEffect(
    () =>
      subscribeCommentAdded((event) => {
        if (event.slug !== slug) return
        void refresh()
      }),
    [slug, refresh],
  )

  useEffect(() => {
    activeRef.current = active
  }, [active])

  const rebuildRanges = useCallback(() => {
    const prose = document.querySelector<HTMLElement>(rootSelector)
    if (!prose) {
      rangesRef.current = []
      indexRef.current = null
      syncHighlight([])
      return
    }

    const index = indexProse(prose)
    indexRef.current = index
    const next: AnnotationRange[] = []

    for (const root of comments) {
      if (!root.quote || root.isAi) continue
      const range = findQuoteRange(index, unescapeHtml(root.quote), root)
      if (!range) continue
      const offsets = rangeToProseOffsets(index, range)
      if (!offsets) continue
      next.push({ root, rootId: root.id, range, start: offsets.start, end: offsets.end })
    }

    rangesRef.current = next
    syncHighlight(next)

    const current = activeRef.current
    if (current && !next.some((item) => item.rootId === current.root.id)) {
      activeRef.current = null
      setActive(null)
    }
  }, [comments, rootSelector])

  useEffect(() => {
    rebuildRanges()
  }, [rebuildRanges])

  useEffect(() => {
    const prose = document.querySelector<HTMLElement>(rootSelector)
    if (!prose) return

    let frame = 0
    const observer = new MutationObserver(() => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        rebuildRanges()
      })
    })
    observer.observe(prose, { childList: true, subtree: true, characterData: true })
    const onResize = () => {
      // 移动端弹出键盘也会触发 resize；正在输入时保留面板和草稿。
      if (!isEngaged()) close()
      rebuildRanges()
    }
    window.addEventListener('resize', onResize)

    return () => {
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      highlightRegistry()?.delete(HIGHLIGHT_NAME)
    }
  }, [close, isEngaged, rebuildRanges, rootSelector])

  const findHit = useCallback((x: number, y: number): { annotation: AnnotationRange; rect: DOMRect } | null => {
    const index = indexRef.current
    if (!index || rangesRef.current.length === 0) return null
    const offset = pointToProseOffset(index, x, y)
    if (offset === null) return null

    const hits: Array<{ annotation: AnnotationRange; rect: DOMRect }> = []
    for (const annotation of rangesRef.current) {
      if (offset < annotation.start || offset > annotation.end) continue
      const rects = Array.from(annotation.range.getClientRects())
      const rect = rects.find(
        (item) => x >= item.left - 2 && x <= item.right + 2 && y >= item.top - 5 && y <= item.bottom + 5,
      )
      if (rect) hits.push({ annotation, rect })
    }

    hits.sort((a, b) => {
      const lengthDiff = a.annotation.end - a.annotation.start - (b.annotation.end - b.annotation.start)
      if (lengthDiff !== 0) return lengthDiff
      // 同一段文字有多条批注时，优先展示最新的一条；旧的仍在评论区。
      return b.annotation.root.id - a.annotation.root.id
    })
    return hits[0] ?? null
  }, [])

  useEffect(() => {
    const isInsidePopover = (target: EventTarget | null) =>
      target instanceof Element && target.closest('.ni-quote-popover') !== null
    const isOnScrim = (target: EventTarget | null) =>
      target instanceof Element && target.closest('.ni-quote-scrim, .selection-comment-scrim') !== null

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || isInsidePopover(event.target) || isOnScrim(event.target)) return

      const hit = findHit(event.clientX, event.clientY)
      if (hit) {
        clearCloseTimer()
        const current = activeRef.current
        if (current?.root.id === hit.annotation.root.id) return
        // 固定后的面板不因鼠标经过另一条批注而切换，避免丢掉正在写的内容。
        if (current?.pinned) return
        clearHoverTimer()
        hoverTimerRef.current = setTimeout(() => {
          open({ root: hit.annotation.root, rect: hit.rect, pinned: false })
        }, HOVER_DELAY)
        return
      }

      clearHoverTimer()
      if (activeRef.current && !hasFocusInside()) scheduleClose()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return
      tapStartRef.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        at: performance.now(),
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      const tapStart = tapStartRef.current
      tapStartRef.current = null
      if (isInsidePopover(event.target)) return
      if (isOnScrim(event.target)) {
        if (activeRef.current) close()
        return
      }

      // 触摸端只有“短按且没有明显位移”才算点击，避免滑动手势误开面板。
      if (tapStart) {
        const moved = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y)
        const duration = performance.now() - tapStart.at
        if (tapStart.pointerId !== event.pointerId || moved > 10 || duration > 600) return
      }

      const hit = findHit(event.clientX, event.clientY)
      if (!hit) {
        // 点击正文空白、页面空白或评论列表都应关闭讨论窗；
        // 即使页面上还残留文本选区，也不影响“点击外部关闭”。
        if (activeRef.current) close()
        return
      }

      // 正在选字时不要抢走选区；松开鼠标后由 SelectionComment 处理引用。
      if (window.getSelection()?.toString().trim()) return
      clearHoverTimer()
      clearCloseTimer()
      // 点击批注打开的是可停留的重型面板，输入时不会被 hover 逻辑关掉。
      open({ root: hit.annotation.root, rect: hit.rect, pinned: true })
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    const onScroll = () => {
      if (!activeRef.current || isEngaged()) return
      close()
    }

    document.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerup', onPointerUp)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [clearCloseTimer, clearHoverTimer, close, findHit, hasFocusInside, isEngaged, open, scheduleClose])

  useEffect(
    () => () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    },
    [],
  )

  const content = useMemo(() => {
    if (!active) return null
    return (
      <QuotePopover
        key={active.root.id}
        slug={slug}
        locale={locale}
        root={active.root}
        anchorRect={active.rect}
        onClose={close}
        onRefresh={refresh}
        onInteract={pin}
        onPointerEnter={clearCloseTimer}
        onPointerLeave={() => {
          if (!hasFocusInside()) scheduleClose()
        }}
      />
    )
  }, [active, clearCloseTimer, close, hasFocusInside, locale, pin, refresh, scheduleClose, slug])

  return content
}
