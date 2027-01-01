import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  consumeRateLimit,
  createFixedWindowLimiter,
  rateLimitRules,
  rateLimitTestUtils,
  type RateLimitAction,
  type RateLimitRule,
} from '@/src/server/rate-limit.server'

const WINDOW_MS = 60_000

function createTestRules(
  overrides?: Partial<Record<RateLimitAction, Partial<RateLimitRule>>>,
): Record<RateLimitAction, RateLimitRule> {
  return {
    addComment: { limit: 2, windowMs: WINDOW_MS, ...overrides?.addComment },
    incrementView: { limit: 5, windowMs: WINDOW_MS, ...overrides?.incrementView },
    registerFingerprint: { limit: 5, windowMs: WINDOW_MS, ...overrides?.registerFingerprint },
  }
}

function createClock(start = 1_000_000) {
  let current = start
  return {
    now: () => current,
    advance(ms: number) {
      current += ms
    },
  }
}

describe('rateLimitRules 默认规则', () => {
  it('默认限流值与窗口符合契约', () => {
    expect(rateLimitRules).toEqual({
      addComment: { limit: 10, windowMs: 60_000 },
      incrementView: { limit: 120, windowMs: 60_000 },
      registerFingerprint: { limit: 60, windowMs: 60_000 },
    })
  })
})

describe('createFixedWindowLimiter 固定窗口', () => {
  it('limit 内放行，超过 limit 拒绝且不延长窗口', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({ now: clock.now, rules: createTestRules() })
    const ip = '203.0.113.5'

    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(true)

    clock.advance(30_000)
    expect(limiter.consume('addComment', ip)).toBe(false)

    // 被拒绝的请求不会延长窗口：原窗口自首次请求起 60s 到期，到期前仍应拒绝。
    clock.advance(WINDOW_MS - 30_000 - 1)
    expect(limiter.consume('addComment', ip)).toBe(false)
    clock.advance(1)
    expect(limiter.consume('addComment', ip)).toBe(true)
  })

  it('窗口过期后重新放行并重置计数', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      rules: createTestRules({ addComment: { limit: 3 } }),
    })
    const ip = '203.0.113.10'

    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(false)

    clock.advance(WINDOW_MS)

    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(false)
    expect(limiter.size()).toBe(1)
  })

  it('不同 action 相互隔离', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      rules: createTestRules({ addComment: { limit: 1 }, incrementView: { limit: 2 } }),
    })
    const ip = '203.0.113.20'

    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(false)
    expect(limiter.consume('incrementView', ip)).toBe(true)
    expect(limiter.consume('incrementView', ip)).toBe(true)
    expect(limiter.consume('incrementView', ip)).toBe(false)
    expect(limiter.size()).toBe(2)
  })

  it('不同 IP 相互隔离', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      rules: createTestRules({ addComment: { limit: 1 } }),
    })

    expect(limiter.consume('addComment', '203.0.113.30')).toBe(true)
    expect(limiter.consume('addComment', '203.0.113.30')).toBe(false)
    expect(limiter.consume('addComment', '203.0.113.31')).toBe(true)
    expect(limiter.consume('addComment', '203.0.113.31')).toBe(false)
    expect(limiter.size()).toBe(2)
  })

  it('访问时 sweep 清理过期条目，size 随之下降', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      rules: createTestRules({ addComment: { limit: 5 } }),
    })

    expect(limiter.consume('addComment', '203.0.113.40')).toBe(true) // t0，resetAt = t0 + 60s
    clock.advance(30_000)
    expect(limiter.consume('addComment', '203.0.113.41')).toBe(true) // t0 + 30s
    expect(limiter.consume('incrementView', '203.0.113.42')).toBe(true) // t0 + 30s
    expect(limiter.size()).toBe(3)

    // t0 + 60s：第一个条目已过期；访问已有 IP 触发 sweep，不新增条目。
    clock.advance(30_000)
    expect(limiter.consume('addComment', '203.0.113.41')).toBe(true)
    expect(limiter.size()).toBe(2)

    // 新增条目后大小回到 3，仍不超过默认 maxEntries。
    expect(limiter.consume('addComment', '203.0.113.43')).toBe(true)
    expect(limiter.size()).toBe(3)
  })

  it('maxEntries 硬上限：新增不会超过上限，达上限时淘汰最早过期条目', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      maxEntries: 2,
      rules: createTestRules({ addComment: { limit: 1 } }),
    })

    expect(limiter.consume('addComment', '203.0.113.50')).toBe(true) // a，resetAt = t0 + 60s
    clock.advance(1_000)
    expect(limiter.consume('addComment', '203.0.113.51')).toBe(true) // b，resetAt = t0 + 61s
    expect(limiter.size()).toBe(2)

    expect(limiter.consume('addComment', '203.0.113.51')).toBe(false) // b 窗口内计数已满
    // 新增 c 时已达上限：淘汰 resetAt 最早的 a，而不是 b。
    expect(limiter.consume('addComment', '203.0.113.52')).toBe(true)
    expect(limiter.size()).toBe(2)

    // a 被淘汰后重新计数：新增条目并淘汰同类 resetAt 中最早插入的 b。
    expect(limiter.consume('addComment', '203.0.113.50')).toBe(true)
    expect(limiter.size()).toBe(2)

    // c 未被淘汰，仍处于已用尽的窗口。
    expect(limiter.consume('addComment', '203.0.113.52')).toBe(false)
  })

  it('达上限时先清理过期条目，不淘汰仍在窗口内的条目', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      maxEntries: 2,
      rules: createTestRules({ addComment: { limit: 1 } }),
    })

    expect(limiter.consume('addComment', '203.0.113.60')).toBe(true) // a，resetAt = t0 + 60s
    clock.advance(30_000)
    expect(limiter.consume('addComment', '203.0.113.61')).toBe(true) // b，resetAt = t0 + 90s
    clock.advance(30_000) // t0 + 60s：a 已过期

    expect(limiter.consume('addComment', '203.0.113.62')).toBe(true)
    expect(limiter.size()).toBe(2)
    // b 的计数与窗口都保留下来（没有被当作最早过期者淘汰）。
    expect(limiter.consume('addComment', '203.0.113.61')).toBe(false)
  })

  it('默认 maxEntries 为 10000', () => {
    const limiter = createFixedWindowLimiter({ now: () => 1_000 })

    for (let i = 0; i < 10_050; i++) {
      expect(limiter.consume('addComment', `10.0.${Math.floor(i / 250)}.${i % 250}`)).toBe(true)
    }
    expect(limiter.size()).toBe(10_000)
  })

  it('reset() 清空所有计数', () => {
    const clock = createClock()
    const limiter = createFixedWindowLimiter({
      now: clock.now,
      rules: createTestRules({ addComment: { limit: 1 } }),
    })
    const ip = '203.0.113.70'

    expect(limiter.consume('addComment', ip)).toBe(true)
    expect(limiter.consume('addComment', ip)).toBe(false)
    expect(limiter.size()).toBe(1)

    limiter.reset()

    expect(limiter.size()).toBe(0)
    expect(limiter.consume('addComment', ip)).toBe(true)
  })
})

describe('默认单例 consumeRateLimit', () => {
  beforeEach(() => {
    rateLimitTestUtils.reset()
  })

  afterEach(() => {
    rateLimitTestUtils.reset()
  })

  it('按默认规则限流，并可通过 rateLimitTestUtils 重置', () => {
    const ip = '198.51.100.23'
    const limit = rateLimitRules.addComment.limit

    for (let i = 0; i < limit; i++) {
      expect(consumeRateLimit('addComment', ip)).toBe(true)
    }
    expect(consumeRateLimit('addComment', ip)).toBe(false)
    expect(consumeRateLimit('addComment', '198.51.100.24')).toBe(true)
    expect(consumeRateLimit('incrementView', ip)).toBe(true)
    expect(rateLimitTestUtils.size()).toBe(3)

    rateLimitTestUtils.reset()

    expect(rateLimitTestUtils.size()).toBe(0)
    expect(consumeRateLimit('addComment', ip)).toBe(true)
  })
})
