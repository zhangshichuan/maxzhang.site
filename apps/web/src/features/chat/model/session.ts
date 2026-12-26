import type { ChatMessage } from './message'
import { isGuestId } from './guests'

/**
 * 圆桌的本地会话：
 * - 全站只有一条本地记录，刷新页面后接着上次聊。
 * - 只写 localStorage，不经过服务端；服务端仍是额度与频率的最终权威。
 * - 顺手清理旧版（maxzhang.banquet.*）遗留记录和过期额度。
 */
const STORAGE_PREFIX = 'maxzhang.roundtable.'
const SESSION_KEY = STORAGE_PREFIX + 'session'
const CREDITS_PREFIX = STORAGE_PREFIX + 'credits.'
const LEGACY_PREFIX = 'maxzhang.banquet.'
const MAX_STORED_MESSAGES = 400

/** 本地日期 key（YYYY-MM-DD） */
export function localDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

function creditsKey(date = localDateKey()): string {
  return CREDITS_PREFIX + date
}

/** 今天已消耗的额度点数；服务端仍是最终权威，这里只做显示。 */
export function loadDailyCredits(date = localDateKey()): number {
  try {
    const raw = localStorage.getItem(creditsKey(date))
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0
  } catch {
    return 0
  }
}

/** 服务端接受一轮后，把本轮消耗的点数（固定 1 点）累加进今天的显示计数。 */
export function addDailyCredits(credits = 1, date = localDateKey()): number {
  if (!Number.isFinite(credits) || credits <= 0) return loadDailyCredits(date)
  const next = loadDailyCredits(date) + Math.floor(credits)
  try {
    localStorage.setItem(creditsKey(date), String(next))
  } catch {
    // 隐私模式或存储满时静默失败。
  }
  return next
}

/** 清理过期额度记录和旧版留下的 key。 */
export function pruneOldSessions(): void {
  try {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - 2)
    const cutoff = localDateKey(cutoffDate)
    const remove: string[] = []
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (!key) continue
      if (key.startsWith(LEGACY_PREFIX)) {
        remove.push(key)
        continue
      }
      if (!key.startsWith(CREDITS_PREFIX)) continue
      const date = key.slice(CREDITS_PREFIX.length, CREDITS_PREFIX.length + 10)
      if (date && date < cutoff) remove.push(key)
    }
    for (const key of remove) localStorage.removeItem(key)
  } catch {
    // 隐私模式或存储不可用时静默失败。
  }
}

function validMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) return false
  const message = value as Partial<ChatMessage>
  if (typeof message.id !== 'string' || (message.role !== 'user' && message.role !== 'assistant')) return false
  if (typeof message.content !== 'string' || message.content.trim().length === 0) return false
  if (message.role === 'assistant') {
    if (typeof message.guest !== 'string' || !isGuestId(message.guest)) return false
  }
  return true
}

/** 读取本地会话；流式中断留下的空 assistant 消息会被过滤。 */
export function loadSession(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((message) => validMessage(message)).slice(-MAX_STORED_MESSAGES)
  } catch {
    return []
  }
}

export function persistSession(messages: ChatMessage[]): void {
  try {
    const trimmed = messages.filter((message) => message.content.trim().length > 0).slice(-MAX_STORED_MESSAGES)
    localStorage.setItem(SESSION_KEY, JSON.stringify(trimmed))
  } catch {
    // 隐私模式或存储满时静默失败。
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // 忽略。
  }
}
