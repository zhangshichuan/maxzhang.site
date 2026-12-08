import { MAX_QUOTE_LENGTH, type Comment } from './comment'

export interface ProseSegment {
  node: Text
  start: number
  end: number
}

export interface ProseIndex {
  root: HTMLElement
  text: string
  segments: ProseSegment[]
  offsets: WeakMap<Text, number>
}

export interface QuoteAnchorLike {
  quoteStart: number | null
  quoteEnd: number | null
  quotePrefix: string | null
  quoteSuffix: string | null
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT'])

/**
 * 把正文 DOM 压平成「全局 UTF-16 offset -> 文本节点」索引。
 * 客户端选区、划线定位和评论锚点都使用同一套 offset，避免跨元素选区出错。
 */
export function indexProse(root: HTMLElement): ProseIndex {
  const segments: ProseSegment[] = []
  const offsets = new WeakMap<Text, number>()
  let text = ''
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT
      const parent = node.parentElement
      if (!parent || SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })

  let node = walker.nextNode()
  while (node) {
    const textNode = node as Text
    const value = textNode.nodeValue ?? ''
    const start = text.length
    text += value
    offsets.set(textNode, start)
    segments.push({ node: textNode, start, end: text.length })
    node = walker.nextNode()
  }

  return { root, text, segments, offsets }
}

function locateOffset(index: ProseIndex, offset: number, preferEnd = false): { node: Text; offset: number } | null {
  if (offset < 0 || offset > index.text.length) return null

  for (const segment of index.segments) {
    if (offset >= segment.start && offset <= segment.end) {
      if (offset === segment.start && preferEnd) continue
      return { node: segment.node, offset: offset - segment.start }
    }
  }

  const last = index.segments[index.segments.length - 1]
  return last ? { node: last.node, offset: last.end - last.start } : null
}

export function rangeToProseOffsets(index: ProseIndex, range: Range): { start: number; end: number } | null {
  if (!index.root.contains(range.startContainer) || !index.root.contains(range.endContainer)) return null

  const startRange = document.createRange()
  startRange.selectNodeContents(index.root)
  startRange.setEnd(range.startContainer, range.startOffset)
  const start = startRange.toString().length

  const endRange = document.createRange()
  endRange.selectNodeContents(index.root)
  endRange.setEnd(range.endContainer, range.endOffset)
  const end = endRange.toString().length

  if (end <= start) return null
  return { start, end }
}

export function proseRange(index: ProseIndex, start: number, end: number): Range | null {
  if (start < 0 || end <= start || end > index.text.length) return null
  const from = locateOffset(index, start)
  const to = locateOffset(index, end, true)
  if (!from || !to) return null

  const range = document.createRange()
  try {
    range.setStart(from.node, from.offset)
    range.setEnd(to.node, to.offset)
  } catch {
    return null
  }
  return range
}

function stripTrailingEllipsis(value: string): string {
  return value.endsWith('…') ? value.slice(0, -1) : value
}

/**
 * 优先使用创建评论时记录的 offset；文章被编辑后 offset 失效，
 * 再按 quote 文本 + 前后文匹配，最后退化为第一处出现的位置。
 */
export function findQuoteRange(index: ProseIndex, quote: string, anchor?: QuoteAnchorLike): Range | null {
  const anchorStart = anchor?.quoteStart
  const anchorEnd = anchor?.quoteEnd
  const anchoredLength =
    typeof anchorStart === 'number' && typeof anchorEnd === 'number' ? anchorEnd - anchorStart : null
  const plainQuote = (anchoredLength === quote.length ? quote : stripTrailingEllipsis(quote)).trim()
  if (!plainQuote) return null

  const candidates: Array<{ start: number; score: number }> = []

  if (
    typeof anchorStart === 'number' &&
    typeof anchorEnd === 'number' &&
    anchorEnd > anchorStart &&
    anchorEnd - anchorStart >= plainQuote.length &&
    index.text.slice(anchorStart, anchorStart + plainQuote.length) === plainQuote
  ) {
    candidates.push({ start: anchorStart, score: 100 })
  }

  if (candidates.length === 0) {
    let from = 0
    while (from <= index.text.length - plainQuote.length) {
      const found = index.text.indexOf(plainQuote, from)
      if (found === -1) break
      let score = 0
      if (
        anchor?.quotePrefix &&
        index.text.slice(Math.max(0, found - anchor.quotePrefix.length), found) === anchor.quotePrefix
      ) {
        score += 10
      }
      if (
        anchor?.quoteSuffix &&
        index.text.slice(found + plainQuote.length, found + plainQuote.length + anchor.quoteSuffix.length) ===
          anchor.quoteSuffix
      ) {
        score += 10
      }
      candidates.push({ start: found, score })
      from = found + 1
    }
  }

  if (candidates.length === 0) return null
  candidates.sort((a, b) => b.score - a.score || a.start - b.start)
  return proseRange(index, candidates[0].start, candidates[0].start + plainQuote.length)
}

/**
 * 从选区计算可持久化的锚点。返回的 quote 可能带省略号，
 * 但 start/end 始终对应原文中真实存在的字符。
 */
export function anchorFromSelection(
  index: ProseIndex,
  range: Range,
): (Pick<Comment, 'quoteStart' | 'quoteEnd' | 'quotePrefix' | 'quoteSuffix'> & { quote: string }) | null {
  const raw = range.toString()
  if (!raw.trim()) return null

  const firstNonSpace = raw.length - raw.trimStart().length
  const trimmedEnd = raw.trimEnd().length
  const trimmed = raw.slice(firstNonSpace, trimmedEnd)
  if (!trimmed) return null

  const clipped = trimmed.length > MAX_QUOTE_LENGTH ? trimmed.slice(0, MAX_QUOTE_LENGTH - 1) : trimmed
  const displayQuote = trimmed.length > MAX_QUOTE_LENGTH ? `${clipped}…` : clipped

  const offsets = rangeToProseOffsets(index, range)
  if (!offsets) return null

  const start = offsets.start + firstNonSpace
  const end = start + clipped.length
  if (start < 0 || end <= start || end > index.text.length) return null

  return {
    quote: displayQuote,
    quoteStart: start,
    quoteEnd: end,
    quotePrefix: index.text.slice(Math.max(0, start - 32), start),
    quoteSuffix: index.text.slice(end, end + 32),
  }
}
