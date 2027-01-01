import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  addCommentMock,
  getCommentCountMock,
  getCommentsMock,
  getRemainingCommentsMock,
  getAiReplyStatusMock,
  scheduleModerationMock,
  incrementViewMock,
  registerFingerprintMock,
  getClientIpMock,
  consumeRateLimitMock,
} = vi.hoisted(() => ({
  addCommentMock: vi.fn(),
  getCommentCountMock: vi.fn(),
  getCommentsMock: vi.fn(),
  getRemainingCommentsMock: vi.fn(),
  getAiReplyStatusMock: vi.fn(),
  scheduleModerationMock: vi.fn(),
  incrementViewMock: vi.fn(),
  registerFingerprintMock: vi.fn(),
  getClientIpMock: vi.fn(() => '203.0.113.7'),
  consumeRateLimitMock: vi.fn(),
}))

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({
    validator: () => ({
      handler: (fn: unknown) => fn,
    }),
  }),
}))

vi.mock('@/src/features/engagement/services/comments.server', () => ({
  addComment: addCommentMock,
}))

vi.mock('@/src/features/engagement/queries/comments.server', () => ({
  getCommentCount: getCommentCountMock,
  getComments: getCommentsMock,
  getRemainingComments: getRemainingCommentsMock,
}))

vi.mock('@/src/features/engagement/services/ai-reply.server', () => ({
  getAiReplyStatusForComment: getAiReplyStatusMock,
}))

vi.mock('@/src/features/engagement/services/moderation.server', () => ({
  scheduleModerationProcessing: scheduleModerationMock,
}))

vi.mock('@/src/features/engagement/services/views.server', () => ({
  incrementView: incrementViewMock,
}))

vi.mock('@/src/features/engagement/services/fingerprint.server', () => ({
  registerFingerprint: registerFingerprintMock,
}))

vi.mock('@/src/server/request-ip.server', () => ({
  getClientIp: getClientIpMock,
}))

vi.mock('@/src/server/rate-limit.server', () => ({
  consumeRateLimit: consumeRateLimitMock,
}))

import { addComment } from '@/src/features/engagement/server-functions/comments'
import { registerFingerprint } from '@/src/features/engagement/server-functions/fingerprint'
import { incrementView } from '@/src/features/engagement/server-functions/views'

describe('匿名写入 Server Functions 限流', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getClientIpMock.mockReturnValue('203.0.113.7')
  })

  it('addComment 被限流时返回 RATE_LIMITED 且不调用评论服务', async () => {
    consumeRateLimitMock.mockReturnValue(false)

    const result = await addComment({
      data: { slug: 'post-1', content: 'hello', fingerprint: 'fp-1', locale: 'zh' },
    })

    expect(result).toEqual({ success: false, error: 'RATE_LIMITED' })
    expect(consumeRateLimitMock).toHaveBeenCalledWith('addComment', '203.0.113.7')
    expect(addCommentMock).not.toHaveBeenCalled()
  })

  it('addComment 放行时调用评论服务并返回其结果', async () => {
    consumeRateLimitMock.mockReturnValue(true)
    addCommentMock.mockResolvedValue({ success: true, remaining: 4 })

    const result = await addComment({
      data: {
        slug: 'post-1',
        content: 'hello',
        fingerprint: 'fp-1',
        parentId: 3,
        quote: 'q',
        quoteStart: 1,
        quoteEnd: 2,
        quotePrefix: 'p',
        quoteSuffix: 's',
        locale: 'zh',
      },
    })

    expect(result).toEqual({ success: true, remaining: 4 })
    expect(consumeRateLimitMock).toHaveBeenCalledWith('addComment', '203.0.113.7')
    expect(addCommentMock).toHaveBeenCalledWith(
      'post-1',
      'hello',
      'fp-1',
      3,
      'q',
      { quoteStart: 1, quoteEnd: 2, quotePrefix: 'p', quoteSuffix: 's' },
      'zh',
    )
  })

  it('incrementView 被限流时返回 null 且不调用阅读数服务', async () => {
    consumeRateLimitMock.mockReturnValue(false)

    await expect(incrementView({ data: { slug: 'post-1', locale: 'en', fingerprint: 'fp-1' } })).resolves.toBeNull()

    expect(consumeRateLimitMock).toHaveBeenCalledWith('incrementView', '203.0.113.7')
    expect(incrementViewMock).not.toHaveBeenCalled()
  })

  it('incrementView 放行时调用阅读数服务并返回其结果', async () => {
    consumeRateLimitMock.mockReturnValue(true)
    incrementViewMock.mockResolvedValue(10)

    await expect(incrementView({ data: { slug: 'post-1', locale: 'en', fingerprint: 'fp-1' } })).resolves.toBe(10)

    expect(consumeRateLimitMock).toHaveBeenCalledWith('incrementView', '203.0.113.7')
    expect(incrementViewMock).toHaveBeenCalledWith('post-1', 'en', 'fp-1')
  })

  it('registerFingerprint 被限流时返回 undefined 且不调用指纹服务', async () => {
    consumeRateLimitMock.mockReturnValue(false)

    await expect(registerFingerprint({ data: { fingerprint: 'fp-1', locale: 'zh' } })).resolves.toBeUndefined()

    expect(consumeRateLimitMock).toHaveBeenCalledWith('registerFingerprint', '203.0.113.7')
    expect(registerFingerprintMock).not.toHaveBeenCalled()
  })

  it('registerFingerprint 放行时调用指纹服务', async () => {
    consumeRateLimitMock.mockReturnValue(true)
    registerFingerprintMock.mockResolvedValue(undefined)

    await registerFingerprint({ data: { fingerprint: 'fp-1', locale: 'zh' } })

    expect(consumeRateLimitMock).toHaveBeenCalledWith('registerFingerprint', '203.0.113.7')
    expect(registerFingerprintMock).toHaveBeenCalledWith('fp-1', 'zh')
  })
})
