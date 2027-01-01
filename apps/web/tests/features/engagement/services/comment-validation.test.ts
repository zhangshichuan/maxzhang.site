import { describe, expect, it } from 'vitest'

import {
  MAX_FINGERPRINT_LENGTH,
  isValidFingerprint,
  validateCommentInput,
} from '@/src/features/engagement/services/comment-validation'

describe('指纹校验', () => {
  it('接受 32 位十六进制指纹', () => {
    expect(isValidFingerprint('a1b2c3d4e5f60718293a4b5c6d7e8f90')).toBe(true)
  })

  it('接受包含下划线和连字符的 URL-safe 指纹', () => {
    expect(isValidFingerprint('fp_abc-123_XYZ')).toBe(true)
  })

  it('接受长度为 1 和 128 的指纹', () => {
    expect(isValidFingerprint('a')).toBe(true)
    expect(isValidFingerprint('a'.repeat(MAX_FINGERPRINT_LENGTH))).toBe(true)
  })

  const invalidFingerprints: Array<[string, unknown]> = [
    ['空字符串', ''],
    ['空白字符', '   '],
    ['超过 128 字符', 'a'.repeat(MAX_FINGERPRINT_LENGTH + 1)],
    ['包含空格', 'bad fp'],
    ['包含换行', 'fp\n1'],
    ['包含尖括号脚本', '<script>'],
    ['包含斜杠', 'fp/1'],
    ['包含点号', 'fp.1'],
    ['包含百分号', 'fp%201'],
    ['包含中文', '指纹'],
    ['非字符串 null', null],
    ['非字符串 undefined', undefined],
    ['非字符串数字', 123],
    ['非字符串对象', {}],
    ['非字符串数组', []],
  ]

  it.each(invalidFingerprints)('拒绝%s', (_label, value) => {
    expect(isValidFingerprint(value)).toBe(false)
  })
})

describe('validateCommentInput 指纹与内容校验', () => {
  it('会在指纹非法时返回 Invalid fingerprint', () => {
    expect(validateCommentInput('hello', 'bad fp')).toEqual({
      ok: false,
      error: 'Invalid fingerprint',
    })
    expect(validateCommentInput('hello', '')).toEqual({
      ok: false,
      error: 'Invalid fingerprint',
    })
  })

  it('会在指纹合法时返回修剪后的内容', () => {
    expect(validateCommentInput('  hello world  ', 'a1b2c3d4e5f60718293a4b5c6d7e8f90')).toEqual({
      ok: true,
      trimmedContent: 'hello world',
    })
  })

  it('会在内容为空时返回错误', () => {
    expect(validateCommentInput('   ', 'fp-1')).toEqual({
      ok: false,
      error: 'Comment cannot be empty',
    })
  })

  it('会在内容超过 1000 字符时返回错误', () => {
    expect(validateCommentInput('a'.repeat(1001), 'fp-1')).toEqual({
      ok: false,
      error: 'Comment cannot exceed 1000 characters',
    })
  })
})
