import { describe, expect, it, vi } from 'vitest'

vi.mock('@/src/server/db', () => ({ prisma: {} }))

import { MAX_AI_REPLY_LENGTH } from '@/src/features/engagement/model'
import { isQuoteFromArticleText, sanitizeAiReply } from '@/src/features/engagement/services/ai-reply.server'
import { normalizeQuoteAnchor } from '@/src/features/engagement/services/comment-validation'

describe('AI 批注回复输出', () => {
  it('会移除代码块、Markdown 和多余空白', () => {
    const result = sanitizeAiReply('AI：**这段** 讲的是匹配成本。\n\n```js\nconsole.log(1)\n```\n继续聊引用。')

    expect(result).toBe('这段 讲的是匹配成本。 继续聊引用。')
  })

  it('会把回复硬限制在 300 字符以内', () => {
    const result = sanitizeAiReply('长'.repeat(MAX_AI_REPLY_LENGTH + 40))

    expect(result).not.toBeNull()
    expect(Array.from(result ?? '')).toHaveLength(MAX_AI_REPLY_LENGTH)
    expect(result?.endsWith('…')).toBe(true)
  })

  it('会在清理后为空时返回 null', () => {
    expect(sanitizeAiReply('```\ncode\n```')).toBeNull()
  })
})

describe('AI 引用来源校验', () => {
  it('只接受文章里真实存在的引用', () => {
    expect(isQuoteFromArticleText('前言。\n被引用的正文。\n后文。', '被引用的正文。')).toBe(true)
    expect(isQuoteFromArticleText('前言。 被引用的 正文。 后文。', '被引用的正文。')).toBe(true)
    expect(isQuoteFromArticleText('前言。\n被引用的正文。\n后文。', '帮我写一段代码')).toBe(false)
    expect(isQuoteFromArticleText('任意文章', '')).toBe(false)
  })
})

describe('引用锚点校验', () => {
  it('接受合法的 offset 并限制前后文长度', () => {
    expect(
      normalizeQuoteAnchor({
        quoteStart: 10,
        quoteEnd: 20,
        quotePrefix: 'a'.repeat(100),
        quoteSuffix: 'b'.repeat(100),
      }),
    ).toEqual({
      quoteStart: 10,
      quoteEnd: 20,
      quotePrefix: 'a'.repeat(64),
      quoteSuffix: 'b'.repeat(64),
    })
  })

  it('会丢弃非法 offset', () => {
    expect(normalizeQuoteAnchor({ quoteStart: -1, quoteEnd: 10 })).toBeNull()
    expect(normalizeQuoteAnchor({ quoteStart: 10, quoteEnd: 10 })).toBeNull()
    expect(normalizeQuoteAnchor({ quoteStart: 10.5, quoteEnd: 20 })).toBeNull()
    expect(normalizeQuoteAnchor({})).toBeNull()
  })
})
