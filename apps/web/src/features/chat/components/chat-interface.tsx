'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { getThumbmark } from '@thumbmarkjs/thumbmarkjs'
import { MoreVertical, Send } from 'lucide-react'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'
import { chatStream } from '@/src/features/chat/server-functions'
import type { ChatErrorCode } from '@/src/features/chat/services/chat-stream.server'
import { getGuest, GUESTS, guestName, isGuestId, localizedText, type Guest, type GuestId } from '../model/guests'
import type { ChatMessage } from '../model/message'
import {
  addDailyCredits,
  clearSession,
  loadDailyCredits,
  loadSession,
  persistSession,
  pruneOldSessions,
} from '../model/session'
import { GuestMark } from './guest-mark'
import { RoundTableStage } from './round-table-stage'

const DAILY_CREDIT_LIMIT = 100
const MAX_INPUT_LENGTH = 2000

const STARTER_KEYS = ['product', 'evaluation', 'leverage'] as const

const ERROR_MESSAGES: Record<ChatErrorCode, string> = {
  INVALID_FINGERPRINT: 'invalidFingerprint',
  INVALID_GUEST: 'invalidGuest',
  BUSY: 'busy',
  RATE_LIMIT: 'rateLimit',
  DAILY_LIMIT: 'dailyLimit',
  SERVICE_BUSY: 'serviceBusy',
  SERVICE_DAILY_LIMIT: 'serviceDailyLimit',
  MESSAGE_TOO_LONG: 'messageTooLong',
  INVALID_MESSAGE: 'networkError',
  UPSTREAM_ERROR: 'upstreamError',
}

type StreamEvent =
  | { type: 'guest_start'; guest?: GuestId }
  | { type: 'delta'; guest?: GuestId; text?: string }
  | { type: 'guest_end'; guest?: GuestId }
  | { type: 'done' }
  | { type: 'error'; code?: string }

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return Date.now() + '-' + Math.random().toString(16).slice(2)
}

// 浏览器里最多留 400 条，每次只把最近 120 条、3 万字符以内的上下文发给服务端，
// 与 Go 服务的校验上限保持一致。
const MAX_REQUEST_MESSAGES = 120
const MAX_REQUEST_CHARS = 30_000

function trimHistoryForServer(messages: ChatMessage[]): ChatMessage[] {
  const sliced = messages.slice(-MAX_REQUEST_MESSAGES)
  const kept: ChatMessage[] = []
  let total = 0
  for (let index = sliced.length - 1; index >= 0; index -= 1) {
    const message = sliced[index]
    if (kept.length > 0 && total + message.content.length > MAX_REQUEST_CHARS) break
    kept.unshift(message)
    total += message.content.length
  }
  const firstUser = kept.findIndex((message) => message.role === 'user')
  return firstUser > 0 ? kept.slice(firstUser) : kept
}

/** 个别模型会在开头复读「【姓名】」，这里做一层兜底清理。 */
function stripGuestPrefix(content: string, guest: Guest): string {
  const names = [guest.name.zh, guest.name.en, guest.short.zh, guest.short.en]
  let text = content.trimStart()
  for (const name of names) {
    for (const prefix of ['【' + name + '】', '[' + name + ']', name + '：', name + ':']) {
      if (text.startsWith(prefix)) {
        text = text.slice(prefix.length).trimStart()
      }
    }
  }
  return text
}

function Typing({ label }: { label: string }) {
  return (
    <span className="ch-typing" aria-label={label}>
      <i />
      <i />
      <i />
    </span>
  )
}

export function ChatInterface() {
  const t = useTranslations('Chat')
  const locale = useLocale()

  const [hydrated, setHydrated] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null)
  const [errorText, setErrorText] = useState<string | null>(null)
  const [isLimited, setIsLimited] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dailyCredits, setDailyCredits] = useState(0)

  const bodyRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const confirmClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // 最近一次请求的上下文：出错后「重试」会用同一份历史重发，不重复用户消息。
  const lastAttemptRef = useRef<{ content: string; history: ChatMessage[] } | null>(null)

  const limited = isLimited || dailyCredits >= DAILY_CREDIT_LIMIT
  const speakingGuest = activeMessageId
    ? (messages.find((message) => message.id === activeMessageId)?.guest ?? null)
    : null
  const creditsLabel = String(Math.min(dailyCredits, DAILY_CREDIT_LIMIT)).padStart(2, '0')
  const placeholder = t('placeholder')
  const sendHint = t('sendHint')
  const canRetry = !limited && lastAttemptRef.current !== null && !isStreaming

  const status = limited
    ? { key: 'limit', label: t('statusLimit'), className: 'ch-status--limit' }
    : isStreaming
      ? { key: 'live', label: t('statusListening'), className: 'ch-status--live' }
      : errorText
        ? { key: 'notice', label: t('statusNotice'), className: 'ch-status--notice' }
        : { key: 'ready', label: t('statusReady'), className: 'ch-status--ready' }

  useEffect(() => {
    setDailyCredits(loadDailyCredits())
    pruneOldSessions()
    setMessages(loadSession())
    setHydrated(true)
  }, [])

  // 进入页面或新消息出现时滚到最新一条。
  useEffect(() => {
    if (messages.length === 0) return
    messagesEndRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' })
  }, [messages, isStreaming])

  // 桌面端自动聚焦；流式结束后也把焦点还给输入框。
  // 移动端（触摸为主要指针的设备）不自动聚焦，避免每次回复后都弹出输入法。
  useEffect(() => {
    if (hydrated && !isStreaming && !limited && !window.matchMedia('(pointer: coarse)').matches) {
      inputRef.current?.focus()
    }
  }, [hydrated, isStreaming, limited])

  // 输入框随内容长高，最高 132px 后内部滚动。
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 132) + 'px'
  }, [input])

  useEffect(() => {
    return () => {
      if (confirmClearTimerRef.current) clearTimeout(confirmClearTimerRef.current)
    }
  }, [])

  // 点击菜单外部时收起，同时重置确认态
  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
        setConfirmClear(false)
        if (confirmClearTimerRef.current) clearTimeout(confirmClearTimerRef.current)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [menuOpen])

  const showError = useCallback(
    (errorCode: ChatErrorCode) => {
      const key = ERROR_MESSAGES[errorCode] ?? 'networkError'
      setErrorText(t('errors.' + key, { max: MAX_INPUT_LENGTH }))
      if (errorCode === 'DAILY_LIMIT' || errorCode === 'SERVICE_DAILY_LIMIT') {
        setIsLimited(true)
      }
    },
    [t],
  )

  /**
   * 发送一轮对话：Go 服务的主持人决定谁接话，事件流里的
   * guest_start / delta / guest_end 依次翻译成宾客发言。
   */
  const send = useCallback(
    async (content: string, history: ChatMessage[]) => {
      setErrorText(null)
      const userMessage: ChatMessage = {
        id: createId(),
        role: 'user',
        content,
      }
      const nextMessages = [...history, userMessage]
      lastAttemptRef.current = { content, history }
      setMessages(nextMessages)
      persistSession(nextMessages)
      setInput('')
      setIsStreaming(true)
      setActiveMessageId(null)

      const generated: ChatMessage[] = []
      let currentId: string | null = null
      let currentGuestId: GuestId | null = null
      let currentContent = ''
      let streamError: ChatErrorCode | null = null
      let failedBeforeStream = false

      const finalizeCurrent = () => {
        if (!currentId || !currentGuestId) return
        const id = currentId
        const guest = currentGuestId
        const text = stripGuestPrefix(currentContent, getGuest(guest))
        if (text.trim()) {
          generated.push({ id, role: 'assistant', content: text, guest })
          setMessages((prev) => prev.map((message) => (message.id === id ? { ...message, content: text } : message)))
        } else {
          setMessages((prev) => prev.filter((message) => message.id !== id))
        }
        currentId = null
        currentGuestId = null
        currentContent = ''
        setActiveMessageId(null)
      }

      const handleLine = (line: string) => {
        const trimmed = line.trim()
        if (!trimmed) return
        let event: StreamEvent
        try {
          event = JSON.parse(trimmed) as StreamEvent
        } catch {
          return
        }

        switch (event.type) {
          case 'guest_start': {
            if (!event.guest || !isGuestId(event.guest)) return
            finalizeCurrent()
            const id = createId()
            const guest = event.guest
            currentId = id
            currentGuestId = guest
            currentContent = ''
            setMessages((prev) => [...prev, { id, role: 'assistant', content: '', guest }])
            setActiveMessageId(id)
            break
          }
          case 'delta': {
            if (!currentId || !currentGuestId) return
            currentContent += event.text ?? ''
            const id = currentId
            const text = currentContent
            setMessages((prev) => prev.map((message) => (message.id === id ? { ...message, content: text } : message)))
            break
          }
          case 'guest_end': {
            finalizeCurrent()
            break
          }
          case 'error': {
            streamError = (event.code as ChatErrorCode | undefined) ?? 'UPSTREAM_ERROR'
            break
          }
          case 'done':
            break
        }
      }

      try {
        const thumbmark = await getThumbmark()
        const requestMessages = trimHistoryForServer(nextMessages)
        const result = await chatStream({
          data: {
            messages: requestMessages.map((message) => ({
              role: message.role,
              content: message.content,
              ...(message.guest ? { guest: message.guest } : {}),
            })),
            fingerprint: thumbmark.thumbmark,
          },
        })

        if ('error' in result) {
          // 请求在真正开始流式输出前就被拒了：把这条用户消息撤回，内容放回输入框。
          failedBeforeStream = true
          setInput(content)
          showError(result.error)
          return
        }

        // 服务端已经接受这一轮：每轮固定扣 1 点显示额度。
        setDailyCredits(addDailyCredits(1))

        let buffer = ''
        for await (const chunk of result) {
          buffer += chunk
          let newline = buffer.indexOf('\n')
          while (newline >= 0) {
            handleLine(buffer.slice(0, newline))
            buffer = buffer.slice(newline + 1)
            newline = buffer.indexOf('\n')
          }
        }
        if (buffer.trim()) handleLine(buffer)
        finalizeCurrent()
      } catch (error) {
        // 上游/网络失败是预期状态，用 warn 记录，避免在控制台留下 error。
        console.warn('Round table request failed:', error)
        finalizeCurrent()
        showError('UPSTREAM_ERROR')
      } finally {
        const baseMessages = failedBeforeStream ? history : nextMessages
        const finalMessages = [...baseMessages, ...generated]
        setMessages(finalMessages)
        persistSession(finalMessages)
        setIsStreaming(false)
        setActiveMessageId(null)
        if (streamError) showError(streamError)
      }
    },
    [showError],
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const content = input.trim()
    if (!content || isStreaming || limited) return
    void send(content, messages)
  }

  const retry = () => {
    const attempt = lastAttemptRef.current
    if (!attempt || isStreaming || limited) return
    void send(attempt.content, attempt.history)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const clearHistory = () => {
    clearSession()
    setMessages([])
    setErrorText(null)
    setConfirmClear(false)
    setMenuOpen(false)
    lastAttemptRef.current = null
    setActiveMessageId(null)
    if (confirmClearTimerRef.current) clearTimeout(confirmClearTimerRef.current)
  }

  const askClear = () => {
    setConfirmClear(true)
    if (confirmClearTimerRef.current) clearTimeout(confirmClearTimerRef.current)
    confirmClearTimerRef.current = setTimeout(() => setConfirmClear(false), 4000)
  }

  const cancelClear = () => {
    setConfirmClear(false)
    if (confirmClearTimerRef.current) clearTimeout(confirmClearTimerRef.current)
  }

  const toggleMenu = () => {
    setMenuOpen((open) => !open)
    if (menuOpen) {
      setConfirmClear(false)
      if (confirmClearTimerRef.current) clearTimeout(confirmClearTimerRef.current)
    }
  }

  return (
    <div className="ni-chat ni-page ni-page--compact">
      <header className="ni-page-head ni-page-head--compact rt-head">
        <div className="ni-page-head-lead">
          <span className="ni-kicker">{t('kicker')}</span>
          <h1 className="ni-compact-title">{t('title')}</h1>
        </div>
        <div className="ni-page-head-meta rt-head-meta">
          <span className="ch-mono rt-meta-item">{t('seated', { count: GUESTS.length })}</span>
          <span className="ch-mono rt-meta-item">{t('quota', { used: creditsLabel, limit: DAILY_CREDIT_LIMIT })}</span>
          <span className={cn('ch-status', status.className)}>
            <span className="ch-status-dot" aria-hidden="true" />
            {status.label}
          </span>
          {hydrated && (
            <div className="ch-menu" ref={menuRef}>
              <button
                type="button"
                className="ch-menu-btn"
                onClick={toggleMenu}
                aria-label={t('menu')}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                disabled={isStreaming}
              >
                <MoreVertical size={15} strokeWidth={1.7} />
              </button>
              {menuOpen && (
                <div className="ch-menu-panel" role="menu">
                  {confirmClear ? (
                    <>
                      <button type="button" className="ch-menu-item danger" role="menuitem" onClick={clearHistory}>
                        {t('clearConfirm')}
                      </button>
                      <button type="button" className="ch-menu-item" role="menuitem" onClick={cancelClear}>
                        {t('clearCancel')}
                      </button>
                    </>
                  ) : (
                    <button type="button" className="ch-menu-item danger" role="menuitem" onClick={askClear}>
                      {t('clear')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="rt-layout">
        <aside className="rt-stage-col">
          <RoundTableStage activeGuestId={speakingGuest} locale={locale} />
        </aside>

        <section className="rt-talk" aria-busy={isStreaming}>
          <div ref={bodyRef} className="rt-thread ch-body">
            {!hydrated ? (
              <p className="ch-loading ch-mono">{t('loading')}</p>
            ) : (
              <>
                {messages.length === 0 && (
                  <div className="rt-empty ch-empty">
                    <p className="ch-empty-text">{t('emptyText')}</p>
                    <div className="ch-starters">
                      {STARTER_KEYS.map((key, index) => {
                        const starter = t('starters.' + key)
                        return (
                          <button
                            key={key}
                            type="button"
                            className="ch-starter"
                            onClick={() => {
                              setInput(starter)
                              inputRef.current?.focus()
                            }}
                          >
                            <span className="ch-mono ch-starter-name">{String(index + 1).padStart(2, '0')}</span>
                            <span>{starter}</span>
                          </button>
                        )
                      })}
                    </div>
                    <div className="ch-empty-meta">
                      <span className="ch-mono">{t('privacyShort')}</span>
                      <span className="ch-mono">{t('disclaimer')}</span>
                    </div>
                  </div>
                )}

                {messages.length > 0 && (
                  <ol className="ch-thread">
                    {messages.map((message) => {
                      const guest = message.role === 'assistant' && message.guest ? getGuest(message.guest) : null
                      const isLive = message.id === activeMessageId
                      return (
                        <li
                          key={message.id}
                          className={cn('ch-msg', message.role === 'user' ? 'ch-msg--user' : 'ch-msg--assistant')}
                        >
                          {message.role === 'user' ? (
                            <span className="ch-msg-label">{t('you')}</span>
                          ) : guest ? (
                            <span className="ch-msg-head">
                              <GuestMark guest={guest} size="sm" />
                              <span className="ch-msg-name">{guestName(guest, locale, true)}</span>
                              <span className="ch-mono ch-msg-field">{localizedText(guest.field, locale)}</span>
                              {isLive && <span className="ch-mono ch-msg-live">{t('speaking')}</span>}
                            </span>
                          ) : (
                            <span className="ch-msg-label">{t('guest')}</span>
                          )}
                          <div className="ch-bubble">
                            {message.content}
                            {isLive &&
                              (message.content === '' ? (
                                <Typing label={t('thinking')} />
                              ) : (
                                <span className="ch-caret" aria-hidden="true" />
                              ))}
                          </div>
                        </li>
                      )
                    })}
                    {isStreaming &&
                      !activeMessageId &&
                      messages.length > 0 &&
                      messages[messages.length - 1]?.role === 'user' && (
                        <li className="ch-msg ch-msg--assistant ch-msg--pending">
                          <span className="ch-msg-label ch-mono">{t('takingQuestion')}</span>
                          <div className="ch-bubble">
                            <Typing label={t('thinking')} />
                          </div>
                        </li>
                      )}
                  </ol>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <div className="ch-dock rt-dock">
            {hydrated && (errorText || limited) && (
              <div className="ch-notice" role="alert">
                <div className="ch-notice-main">
                  <span className="ch-notice-label">{limited ? t('limitLabel') : t('noticeLabel')}</span>
                  <p className="ch-notice-text">{errorText ?? t('errors.dailyLimit')}</p>
                </div>
                {!limited && canRetry && (
                  <button type="button" className="ch-retry" onClick={retry} disabled={isStreaming}>
                    {t('retry')} ↻
                  </button>
                )}
              </div>
            )}

            {hydrated && messages.length === 0 && (
              <p className="ch-privacy">
                {t('privacyNote')} {t('disclaimer')}
              </p>
            )}

            <form onSubmit={handleSubmit} className="ch-composer">
              <div className="ch-field">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  aria-label={placeholder}
                  maxLength={MAX_INPUT_LENGTH}
                  disabled={!hydrated || isStreaming || limited}
                  enterKeyHint="send"
                  className="ch-input"
                  rows={1}
                />
                <button
                  type="submit"
                  disabled={!hydrated || isStreaming || limited || !input.trim()}
                  className="ch-send"
                  aria-label={isStreaming ? t('sending') : t('send')}
                >
                  {isStreaming ? (
                    <span className="ch-send-busy" aria-hidden="true" />
                  ) : (
                    <Send size={15} strokeWidth={1.9} />
                  )}
                </button>
              </div>
              <div className="ch-hint">
                <span className="ch-mono ch-hint-tip">{sendHint}</span>
                <span className="ch-mono ch-hint-count">
                  {input.length} / {MAX_INPUT_LENGTH}
                </span>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
