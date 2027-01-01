'use client'

import type { AiReplyStatus } from '@/src/features/engagement/model/comment'
import { getAiReplyStatus } from '@/src/features/engagement/server-functions'
import { useTranslations } from '@/src/i18n/client'
import { useEffect, useRef, useState } from 'react'

/** 首次轮询延迟（约 1.5–2 秒）。 */
const INITIAL_POLL_DELAY_MS = 1750
/** 每次轮询后的指数退避倍率。 */
const POLL_BACKOFF_FACTOR = 1.8
/** 轮询间隔上限（15 秒）。 */
const MAX_POLL_DELAY_MS = 15000
/** 客户端安全截止时间：超过后停止轮询并视为超时。 */
const CLIENT_DEADLINE_MS = 10 * 60 * 1000

const AI_REPLY_STATUS_VALUES: readonly AiReplyStatus[] = [
  'queued',
  'generating',
  'moderating',
  'ready',
  'limited',
  'timeout',
  'none',
]

const KNOWN_STATUSES: ReadonlySet<string> = new Set<string>(AI_REPLY_STATUS_VALUES)

/** 收到这些状态后不再轮询。 */
const TERMINAL_STATUSES: ReadonlySet<AiReplyStatus> = new Set<AiReplyStatus>(['ready', 'limited', 'timeout', 'none'])

/** 非终态到 i18n 文案 key 的映射；终态 ready / none 不展示提示。 */
const HINT_MESSAGE_KEYS: Partial<Record<AiReplyStatus, string>> = {
  queued: 'aiQueued',
  generating: 'aiGenerating',
  moderating: 'aiModerating',
  limited: 'aiQuota',
  timeout: 'aiTimeout',
}

function isAiReplyStatus(value: unknown): value is AiReplyStatus {
  return typeof value === 'string' && KNOWN_STATUSES.has(value)
}

function normalizeCommentId(commentId: number | null): number | null {
  if (commentId === null || !Number.isInteger(commentId) || commentId <= 0) return null
  return commentId
}

interface AiReplyStatusEntry {
  commentId: number
  state: AiReplyStatus
}

export interface UseAiReplyStatusOptions {
  /** 状态第一次变为 ready 时调用；每次 commentId 轮询会话只调用一次。 */
  onReady?: () => void
}

/**
 * 轮询某条评论的 AI 回复状态。
 *
 * - 首次约 1.75 秒后开始，之后按 1.8 倍指数退避，单次间隔上限 15 秒；
 * - ready / limited / timeout / none 为终态，收到后停止轮询；
 * - 超过客户端安全截止时间（10 分钟）仍未终态时停止轮询并置为 timeout；
 * - commentId 为 null 或非法时不轮询并返回 null；commentId 变化或卸载时清理定时器；
 * - 请求异常时继续按退避重试，直到终态或截止时间。
 */
export function useAiReplyStatus(commentId: number | null, options?: UseAiReplyStatusOptions): AiReplyStatus | null {
  const validCommentId = normalizeCommentId(commentId)
  const onReady = options?.onReady
  const [entry, setEntry] = useState<AiReplyStatusEntry | null>(null)
  const onReadyRef = useRef(onReady)

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    if (validCommentId === null) {
      setEntry(null)
      return
    }

    let cancelled = false
    let pollTimer: ReturnType<typeof setTimeout> | null = null
    let deadlineTimer: ReturnType<typeof setTimeout> | null = null
    let delay: number = INITIAL_POLL_DELAY_MS
    let readyNotified = false
    const startedAt = Date.now()

    setEntry(null)

    const clearTimers = () => {
      if (pollTimer !== null) {
        clearTimeout(pollTimer)
        pollTimer = null
      }
      if (deadlineTimer !== null) {
        clearTimeout(deadlineTimer)
        deadlineTimer = null
      }
    }

    const expire = () => {
      cancelled = true
      clearTimers()
      setEntry((prev) => {
        if (prev !== null && prev.commentId === validCommentId && TERMINAL_STATUSES.has(prev.state)) return prev
        return { commentId: validCommentId, state: 'timeout' }
      })
    }

    const scheduleNext = () => {
      if (cancelled) return
      if (Date.now() - startedAt >= CLIENT_DEADLINE_MS) {
        expire()
        return
      }
      const wait = delay
      delay = Math.min(Math.round(delay * POLL_BACKOFF_FACTOR), MAX_POLL_DELAY_MS)
      pollTimer = setTimeout(() => {
        pollTimer = null
        void poll()
      }, wait)
    }

    const poll = async () => {
      if (cancelled) return
      try {
        const result = await getAiReplyStatus({ data: { commentId: validCommentId } })
        if (cancelled) return
        const nextState: unknown = result?.state
        if (isAiReplyStatus(nextState)) {
          setEntry({ commentId: validCommentId, state: nextState })
          if (TERMINAL_STATUSES.has(nextState)) {
            cancelled = true
            clearTimers()
            if (nextState === 'ready' && !readyNotified) {
              readyNotified = true
              onReadyRef.current?.()
            }
            return
          }
        }
      } catch {
        // 请求失败时保持退避重试，直到终态或客户端截止时间。
      }
      if (cancelled) return
      scheduleNext()
    }

    deadlineTimer = setTimeout(expire, CLIENT_DEADLINE_MS)
    scheduleNext()

    return () => {
      cancelled = true
      clearTimers()
    }
  }, [validCommentId])

  if (validCommentId === null || entry === null || entry.commentId !== validCommentId) return null
  return entry.state
}

export interface AiReplyStatusHintProps {
  state: AiReplyStatus | null
  className?: string
}

/**
 * AI 回复状态提示文案。
 * queued / generating / moderating / limited / timeout 显示本地化提示；
 * ready / none / null 不渲染任何内容。
 */
export function AiReplyStatusHint({ state, className }: AiReplyStatusHintProps) {
  const t = useTranslations('Comment')
  const messageKey = state ? HINT_MESSAGE_KEYS[state] : undefined
  if (!messageKey) return null
  return (
    <p className={className ?? 'text-xs'} role="status">
      {t(messageKey)}
    </p>
  )
}
