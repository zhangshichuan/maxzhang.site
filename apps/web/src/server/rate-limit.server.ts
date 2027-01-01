/**
 * 进程内固定窗口限流器
 *
 * 生产部署中，应用在 docker-compose 里是单个容器，仅绑定宿主机 127.0.0.1，
 * 由宿主机 nginx 反向代理（见 docker-compose.yml 与 deploy/nginx/sites/maxzhang.site）。
 * 因此单进程内存状态就是实际的部署模型；不要为此引入 Redis 等外部依赖。
 * 进程重启会清空计数，对于匿名写接口的防刷目的可以接受。
 */

export type RateLimitAction = 'addComment' | 'incrementView' | 'registerFingerprint'

export interface RateLimitRule {
  limit: number
  windowMs: number
}

const DEFAULT_WINDOW_MS = 60_000
const DEFAULT_MAX_ENTRIES = 10_000

function parsePositiveInteger(raw: string | undefined, fallback: number): number {
  if (raw === undefined) return fallback
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) return fallback
  const value = Number(trimmed)
  return Number.isSafeInteger(value) && value > 0 ? value : fallback
}

const rateLimitWindowMs = parsePositiveInteger(process.env.RATE_LIMIT_WINDOW_MS, DEFAULT_WINDOW_MS)

function ruleFromEnv(defaultLimit: number, envName: string): RateLimitRule {
  return {
    limit: parsePositiveInteger(process.env[envName], defaultLimit),
    windowMs: rateLimitWindowMs,
  }
}

/**
 * 各匿名写操作的默认限流规则：addComment 10 次/分钟、incrementView 120 次/分钟、
 * registerFingerprint 60 次/分钟。limit 可通过环境变量覆盖，非法值（非正整数）回退默认值。
 */
export const rateLimitRules: Record<RateLimitAction, RateLimitRule> = {
  addComment: ruleFromEnv(10, 'RATE_LIMIT_ADD_COMMENT'),
  incrementView: ruleFromEnv(120, 'RATE_LIMIT_INCREMENT_VIEW'),
  registerFingerprint: ruleFromEnv(60, 'RATE_LIMIT_REGISTER_FINGERPRINT'),
}

export interface FixedWindowRateLimiter {
  consume(action: RateLimitAction, ip: string): boolean
  reset(): void
  size(): number
}

interface WindowEntry {
  count: number
  resetAt: number
}

export function createFixedWindowLimiter(options?: {
  now?: () => number
  maxEntries?: number
  rules?: Record<RateLimitAction, RateLimitRule>
}): FixedWindowRateLimiter {
  const now = options?.now ?? Date.now
  const rules = options?.rules ?? rateLimitRules
  const rawMaxEntries = options?.maxEntries ?? DEFAULT_MAX_ENTRIES
  const maxEntries = Number.isSafeInteger(rawMaxEntries) && rawMaxEntries >= 1 ? rawMaxEntries : DEFAULT_MAX_ENTRIES
  const entries = new Map<string, WindowEntry>()

  function sweep(nowMs: number): void {
    for (const [key, entry] of entries) {
      if (entry.resetAt <= nowMs) entries.delete(key)
    }
  }

  function evictEarliestExpiry(): void {
    let earliestKey: string | null = null
    let earliestResetAt = Number.POSITIVE_INFINITY
    for (const [key, entry] of entries) {
      if (entry.resetAt < earliestResetAt) {
        earliestResetAt = entry.resetAt
        earliestKey = key
      }
    }
    if (earliestKey !== null) entries.delete(earliestKey)
  }

  return {
    consume(action, ip) {
      const nowMs = now()
      // 每次访问顺带清理过期条目，避免长期运行时 Map 无限增长。
      sweep(nowMs)

      const key = `${action}:${ip}`
      const existing = entries.get(key)
      if (existing) {
        if (existing.count >= rules[action].limit) return false
        existing.count += 1
        return true
      }

      // 新窗口：硬上限保护。sweep 之后仍达到上限时淘汰 resetAt 最早的条目。
      while (entries.size >= maxEntries) {
        evictEarliestExpiry()
      }
      entries.set(key, { count: 1, resetAt: nowMs + rules[action].windowMs })
      return true
    },
    reset() {
      entries.clear()
    },
    size() {
      return entries.size
    },
  }
}

const defaultLimiter = createFixedWindowLimiter({ rules: rateLimitRules })

/**
 * 使用模块级默认单例消费一次当前 action + IP 的限流额度。
 */
export function consumeRateLimit(action: RateLimitAction, ip: string): boolean {
  return defaultLimiter.consume(action, ip)
}

/**
 * 测试辅助：重置或查看默认单例状态。
 */
export const rateLimitTestUtils = {
  reset(): void {
    defaultLimiter.reset()
  },
  size(): number {
    return defaultLimiter.size()
  },
}
