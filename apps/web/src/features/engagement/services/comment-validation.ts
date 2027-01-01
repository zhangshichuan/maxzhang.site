/**
 * 评论验证服务
 *
 * 提供评论内容验证和互动规则管理
 */
const MAX_COMMENT_LENGTH = 1000
const MAX_COMMENTS_PER_DAY = 30
const MAX_COMMENTS_PER_FINGERPRINT_PER_DAY = 50
const MAX_QUOTE_CONTEXT_LENGTH = 64
export const MAX_FINGERPRINT_LENGTH = 128

// 与 MAX_FINGERPRINT_LENGTH 保持一致
const FINGERPRINT_PATTERN = /^[A-Za-z0-9_-]{1,128}$/

/**
 * 校验客户端传来的匿名指纹
 *
 * 只接受 1-128 位 [A-Za-z0-9_-] 字符；thumbmark 真实输出为 32 位十六进制。
 */
export function isValidFingerprint(value: unknown): value is string {
  return typeof value === 'string' && FINGERPRINT_PATTERN.test(value)
}

export interface QuoteAnchorInput {
  quoteStart?: unknown
  quoteEnd?: unknown
  quotePrefix?: unknown
  quoteSuffix?: unknown
}

export interface QuoteAnchor {
  quoteStart: number
  quoteEnd: number
  quotePrefix: string
  quoteSuffix: string
}

function normalizeAnchorText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return Array.from(value)
    .filter((char) => {
      const code = char.codePointAt(0) ?? 0
      return code > 0x1f && code !== 0x7f
    })
    .join('')
    .slice(0, MAX_QUOTE_CONTEXT_LENGTH)
}

/**
 * 校验客户端传来的正文锚点。锚点只用于定位引用，不参与渲染；
 * 非法值直接丢弃，客户端会回退到按 quote 文本搜索。
 */
export function normalizeQuoteAnchor(input: QuoteAnchorInput | undefined): QuoteAnchor | null {
  if (!input) return null

  const start = input.quoteStart
  const end = input.quoteEnd
  if (typeof start !== 'number' || typeof end !== 'number') return null
  if (!Number.isInteger(start) || !Number.isInteger(end)) return null
  if (start < 0 || end <= start || end > 2_000_000) return null

  return {
    quoteStart: start,
    quoteEnd: end,
    quotePrefix: normalizeAnchorText(input.quotePrefix),
    quoteSuffix: normalizeAnchorText(input.quoteSuffix),
  }
}

/**
 * 验证评论输入
 *
 * @param content - 评论内容
 * @param fingerprint - 用户指纹标识
 * @returns 验证结果，成功返回修剪后的内容，失败返回错误信息
 */
export function validateCommentInput(
  content: string,
  fingerprint: string,
):
  | { ok: true; trimmedContent: string }
  | {
      ok: false
      error: string
    } {
  if (!isValidFingerprint(fingerprint)) {
    return { ok: false, error: 'Invalid fingerprint' }
  }

  const trimmedContent = content.trim()
  if (trimmedContent.length === 0) {
    return { ok: false, error: 'Comment cannot be empty' }
  }
  if (trimmedContent.length > MAX_COMMENT_LENGTH) {
    return { ok: false, error: `Comment cannot exceed ${MAX_COMMENT_LENGTH} characters` }
  }

  return {
    ok: true,
    trimmedContent,
  }
}

/**
 * 互动规则配置对象
 *
 * 包含评论长度限制和每日评论数量限制等规则
 */
export const engagementRules = {
  maxCommentLength: MAX_COMMENT_LENGTH,
  maxCommentsPerDay: MAX_COMMENTS_PER_DAY,
  maxCommentsPerFingerprintPerDay: MAX_COMMENTS_PER_FINGERPRINT_PER_DAY,
}
