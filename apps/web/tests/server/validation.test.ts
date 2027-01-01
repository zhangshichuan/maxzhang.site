import { describe, expect, it } from 'vitest'

import { MAX_QUOTE_LENGTH } from '@/src/features/engagement/model/comment'
import { MAX_FINGERPRINT_LENGTH } from '@/src/features/engagement/services/comment-validation'
import { CATEGORIES } from '@/src/features/posts/model/categories'
import { TASTE_WORKS } from '@/src/features/taste/data/works'
import type { TasteScreenWork } from '@/src/features/taste/model'
import {
  MAX_QUOTE_ANCHOR_END,
  MAX_QUOTE_CONTEXT_LENGTH,
  decodeArticleSlug,
  isPlainObject,
  parseAddCommentInput,
  parseAiReplyStatusInput,
  parseArticleSlug,
  parseBoundedString,
  parseCategory,
  parseCategoryPageInput,
  parseCommentSlugInput,
  parseCommentThreadSlug,
  parseEnum,
  parseFingerprint,
  parseHomeNewsInput,
  parseIncrementViewInput,
  parseLocale,
  parseLocaleInput,
  parseOptional,
  parsePositiveInteger,
  parsePostSlugInput,
  parseRegisterFingerprintInput,
  parseRemainingCommentsInput,
  parseTasteWorkInput,
  parseTasteWorkSlug,
  requirePlainObject,
} from '@/src/server/validation.server'

const VALID_FINGERPRINT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90'
const CATEGORY_SLUGS = CATEGORIES.map((category) => category.slug)

// 正例从真实 TASTE_WORKS 取数据，避免测试与作品列表脱节。
const screenWorks = TASTE_WORKS.filter((work): work is TasteScreenWork => work.kind === 'screen')
const screenWork = screenWorks[0]
const castMemberId = screenWork.cast[0].id
const albumWork = TASTE_WORKS.find((work) => work.kind === 'music') ?? TASTE_WORKS[0]
const WORK_SLUG = albumWork.slug
const SCREEN_SLUG = screenWork.slug
const CAST_THREAD_SLUG = 'taste:' + SCREEN_SLUG + ':cast:' + castMemberId
const BASE_COMMENT = {
  slug: 'hello-world',
  content: 'hello',
  fingerprint: VALID_FINGERPRINT,
}

describe('校验小工具', () => {
  it('isPlainObject 只接受非 null、非数组的 object', () => {
    expect(isPlainObject({})).toBe(true)
    expect(isPlainObject({ a: 1 })).toBe(true)
    expect(isPlainObject(Object.create(null))).toBe(true)
    expect(isPlainObject(null)).toBe(false)
    expect(isPlainObject(undefined)).toBe(false)
    expect(isPlainObject([])).toBe(false)
    expect(isPlainObject([1, 2])).toBe(false)
    expect(isPlainObject('str')).toBe(false)
    expect(isPlainObject(1)).toBe(false)
    expect(isPlainObject(true)).toBe(false)
    expect(isPlainObject(() => {})).toBe(false)
  })

  it('requirePlainObject 返回原对象，否则抛错', () => {
    const value = { a: 1 }
    expect(requirePlainObject(value)).toBe(value)
    expect(() => requirePlainObject(null)).toThrow('Invalid input')
    expect(() => requirePlainObject(undefined)).toThrow('Invalid input')
    expect(() => requirePlainObject([])).toThrow('Invalid input')
    expect(() => requirePlainObject('str')).toThrow('Invalid input')
    expect(() => requirePlainObject(1, 'Invalid payload')).toThrow('Invalid payload')
  })

  it('parseBoundedString 保留原文并接受空串和边界长度', () => {
    expect(parseBoundedString('  hi  ', 'content', 10)).toBe('  hi  ')
    expect(parseBoundedString('', 'content', 10)).toBe('')
    expect(parseBoundedString('a'.repeat(10), 'content', 10)).toBe('a'.repeat(10))
  })

  const invalidBounded: Array<[string, unknown]> = [
    ['超长字符串', 'a'.repeat(11)],
    ['null', null],
    ['undefined', undefined],
    ['数字', 123],
    ['数组', ['a']],
    ['对象', { length: 1 }],
  ]
  it.each(invalidBounded)('parseBoundedString 拒绝%s', (_label, value) => {
    expect(() => parseBoundedString(value, 'content', 10)).toThrow('Invalid content')
  })

  it('parseEnum 严格匹配枚举项', () => {
    const allowed = ['zh', 'en'] as const
    expect(parseEnum('zh', allowed, 'locale')).toBe('zh')
    expect(parseEnum('en', allowed, 'locale')).toBe('en')
    expect(() => parseEnum('ZH', allowed, 'locale')).toThrow('Invalid locale')
    expect(() => parseEnum(' zh', allowed, 'locale')).toThrow('Invalid locale')
    expect(() => parseEnum('fr', allowed, 'locale')).toThrow('Invalid locale')
    expect(() => parseEnum(null, allowed, 'locale')).toThrow('Invalid locale')
    expect(() => parseEnum(['zh'], allowed, 'locale')).toThrow('Invalid locale')
  })

  it('parseOptional 只在 undefined 时跳过解析', () => {
    let calls = 0
    const parse = (value: unknown) => {
      calls += 1
      return parseBoundedString(value, 'value', 3)
    }
    expect(parseOptional(undefined, parse)).toBeUndefined()
    expect(calls).toBe(0)
    expect(parseOptional('abc', parse)).toBe('abc')
    expect(calls).toBe(1)
    expect(() => parseOptional(null, parse)).toThrow('Invalid value')
    expect(() => parseOptional('abcd', parse)).toThrow('Invalid value')
  })

  it('parsePositiveInteger 只接受正的安全整数', () => {
    expect(parsePositiveInteger(1, 'commentId')).toBe(1)
    expect(parsePositiveInteger(42, 'commentId')).toBe(42)
    expect(parsePositiveInteger(Number.MAX_SAFE_INTEGER, 'commentId')).toBe(Number.MAX_SAFE_INTEGER)
    const invalid: Array<[string, unknown]> = [
      ['0', 0],
      ['负数', -1],
      ['小数', 1.5],
      ['NaN', Number.NaN],
      ['Infinity', Number.POSITIVE_INFINITY],
      ['非安全整数', Number.MAX_SAFE_INTEGER + 1],
      ['字符串', '1'],
      ['null', null],
      ['undefined', undefined],
      ['布尔', true],
      ['数组', [1]],
      ['对象', { value: 1 }],
    ]
    for (const [label, value] of invalid) {
      expect(() => parsePositiveInteger(value, 'commentId'), label).toThrow('Invalid commentId')
    }
  })
})

describe('parseLocale', () => {
  it('接受 zh 与 en', () => {
    expect(parseLocale('zh')).toBe('zh')
    expect(parseLocale('en')).toBe('en')
  })

  const invalid: Array<[string, unknown]> = [
    ['大写 ZH', 'ZH'],
    ['大写 EN', 'EN'],
    ['混合大小写 En', 'En'],
    ['带前导空格', ' zh'],
    ['带尾部空格', 'zh '],
    ['其他语言', 'fr'],
    ['空串', ''],
    ['null', null],
    ['undefined', undefined],
    ['数字', 1],
    ['数组', ['zh']],
    ['对象', { locale: 'zh' }],
    ['布尔', true],
  ]
  it.each(invalid)('拒绝%s', (_label, value) => {
    expect(() => parseLocale(value)).toThrow('Invalid locale')
  })
})

describe('parseArticleSlug / decodeArticleSlug', () => {
  it('接受合法的普通 slug', () => {
    expect(parseArticleSlug('hello-world')).toBe('hello-world')
    expect(parseArticleSlug('hello')).toBe('hello')
    expect(parseArticleSlug('a1-b2-c3')).toBe('a1-b2-c3')
    expect(parseArticleSlug('2fa-setup')).toBe('2fa-setup')
    expect(decodeArticleSlug('hello-world')).toBe('hello-world')
  })

  it('解码合法的 URL 编码 slug', () => {
    expect(parseArticleSlug('hello%2Dworld')).toBe('hello-world')
    expect(parseArticleSlug('hello%2dworld')).toBe('hello-world')
    expect(parseArticleSlug('%68ello-world')).toBe('hello-world')
    expect(parseArticleSlug('hello-world%2Emd')).toBe('hello-world')
  })

  it('去掉可选的 .md / .mdx 后缀', () => {
    expect(parseArticleSlug('hello.md')).toBe('hello')
    expect(parseArticleSlug('hello.mdx')).toBe('hello')
    expect(parseArticleSlug('hello-world.mdx')).toBe('hello-world')
  })

  const invalid: Array<[string, unknown]> = [
    ['父目录穿越', '../x'],
    ['编码斜杠穿越', '..%2fx'],
    ['编码点号穿越', '%2e%2e/x'],
    ['全编码穿越', '%2e%2e%2fx'],
    ['反斜杠穿越', '..\\x'],
    ['编码反斜杠穿越', '..%5c..%5csecret'],
    ['绝对路径', '/etc/passwd'],
    ['含斜杠', 'a/b'],
    ['大写', 'UPPER'],
    ['驼峰', 'hello-World'],
    ['空字节', 'hello%00'],
    ['畸形百分号编码', '%E0%A4%A'],
    ['裸百分号', 'hello%'],
    ['百分号残留', 'hello%25world'],
    ['空串', ''],
    ['只有后缀', '.md'],
    ['点号', 'hello.world'],
    ['双点', 'hello..world'],
    ['连续后缀', 'hello.md.mdx'],
    ['尾部点号', 'hello.'],
    ['前导空格', ' hello'],
    ['尾部空格', 'hello '],
    ['下划线', 'hello_world'],
    ['冒号', 'taste:homeland'],
    ['未编码反斜杠', 'a\\b'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 123],
    ['对象', { slug: 'hello' }],
    ['数组', ['hello']],
  ]
  it.each(invalid)('拒绝%s', (_label, value) => {
    expect(() => parseArticleSlug(value)).toThrow('Invalid slug')
    expect(() => decodeArticleSlug(value)).toThrow('Invalid slug')
  })
})

describe('parseTasteWorkSlug', () => {
  it('接受 TASTE_WORKS 中存在的作品 slug', () => {
    expect(parseTasteWorkSlug(WORK_SLUG)).toBe(WORK_SLUG)
    expect(parseTasteWorkSlug(SCREEN_SLUG)).toBe(SCREEN_SLUG)
    for (const work of TASTE_WORKS) {
      expect(parseTasteWorkSlug(work.slug)).toBe(work.slug)
    }
  })

  const invalid: Array<[string, unknown]> = [
    ['未知作品', 'not-a-real-work'],
    ['大小写不同', WORK_SLUG.toUpperCase()],
    ['带前导空格', ' ' + WORK_SLUG],
    ['带后缀', WORK_SLUG + '.md'],
    ['路径穿越', '../' + WORK_SLUG],
    ['带斜杠', WORK_SLUG + '/' + SCREEN_SLUG],
    ['空串', ''],
    ['null', null],
    ['undefined', undefined],
    ['数字', 1],
    ['对象', { slug: WORK_SLUG }],
    ['数组', [WORK_SLUG]],
  ]
  it.each(invalid)('拒绝%s', (_label, value) => {
    expect(() => parseTasteWorkSlug(value)).toThrow('Invalid slug')
  })
})

describe('parseCommentThreadSlug', () => {
  it('接受普通文章 slug', () => {
    expect(parseCommentThreadSlug('hello-world')).toBe('hello-world')
    expect(parseCommentThreadSlug('hello%2Dworld')).toBe('hello-world')
    expect(parseCommentThreadSlug('hello.md')).toBe('hello')
  })

  it('接受 taste 作品线程与 cast 线程', () => {
    expect(parseCommentThreadSlug('taste:' + WORK_SLUG)).toBe('taste:' + WORK_SLUG)
    expect(parseCommentThreadSlug('taste:' + SCREEN_SLUG)).toBe('taste:' + SCREEN_SLUG)
    expect(parseCommentThreadSlug(CAST_THREAD_SLUG)).toBe(CAST_THREAD_SLUG)
    for (const member of screenWork.cast) {
      const slug = 'taste:' + SCREEN_SLUG + ':cast:' + member.id
      expect(parseCommentThreadSlug(slug)).toBe(slug)
    }
  })

  const invalid: Array<[string, unknown]> = [
    ['未知 taste 作品', 'taste:not-a-real-work'],
    ['空 taste 前缀', 'taste:'],
    ['未知 cast member', 'taste:' + SCREEN_SLUG + ':cast:not-a-member'],
    ['空 cast member', 'taste:' + SCREEN_SLUG + ':cast:'],
    ['缺 member 分隔', 'taste:' + SCREEN_SLUG + ':cast'],
    ['多余冒号', CAST_THREAD_SLUG + ':extra'],
    ['未知段名', 'taste:' + SCREEN_SLUG + ':crew:' + castMemberId],
    ['非 screen 作品带 cast', 'taste:' + WORK_SLUG + ':cast:' + castMemberId],
    ['member 含斜杠', 'taste:' + SCREEN_SLUG + ':cast:bad/member'],
    ['member 含空格', 'taste:' + SCREEN_SLUG + ':cast:bad member'],
    ['member 带额外后缀字符', CAST_THREAD_SLUG + '!'],
    ['member 超长', 'taste:' + SCREEN_SLUG + ':cast:' + 'a'.repeat(129)],
    ['taste 大写前缀', 'TASTE:' + WORK_SLUG],
    ['taste 路径穿越', 'taste:../' + WORK_SLUG],
    ['空 work 的 cast 线程', 'taste::cast:' + castMemberId],
    ['文章路径穿越', '../x'],
    ['编码路径穿越', '..%2fx'],
    ['大写文章 slug', 'UPPER'],
    ['空串', ''],
    ['null', null],
    ['undefined', undefined],
    ['数字', 1],
    ['数组', [CAST_THREAD_SLUG]],
  ]
  it.each(invalid)('拒绝%s', (_label, value) => {
    expect(() => parseCommentThreadSlug(value)).toThrow('Invalid slug')
  })
})

describe('parseFingerprint', () => {
  it('接受合法的匿名指纹', () => {
    expect(parseFingerprint(VALID_FINGERPRINT)).toBe(VALID_FINGERPRINT)
    expect(parseFingerprint('fp_abc-123_XYZ')).toBe('fp_abc-123_XYZ')
    expect(parseFingerprint('a')).toBe('a')
    expect(parseFingerprint('a'.repeat(MAX_FINGERPRINT_LENGTH))).toBe('a'.repeat(MAX_FINGERPRINT_LENGTH))
  })

  const invalid: Array<[string, unknown]> = [
    ['超长 129 字符', 'a'.repeat(MAX_FINGERPRINT_LENGTH + 1)],
    ['空串', ''],
    ['空白', '   '],
    ['含空格', 'bad fp'],
    ['含尖括号脚本', '<script>'],
    ['含斜杠', 'fp/1'],
    ['含点号', 'fp.1'],
    ['含百分号', 'fp%201'],
    ['含中文', '指纹'],
    ['含换行', 'fp\n1'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 123],
    ['对象', {}],
    ['数组', []],
  ]
  it.each(invalid)('拒绝%s', (_label, value) => {
    expect(() => parseFingerprint(value)).toThrow('Invalid fingerprint')
  })
})

describe('parseCategory', () => {
  it('接受四个分类 slug', () => {
    expect(CATEGORY_SLUGS).toEqual(['ai', 'backend', 'frontend', 'devops'])
    for (const slug of CATEGORY_SLUGS) {
      expect(parseCategory(slug)).toBe(slug)
    }
  })

  const invalid: Array<[string, unknown]> = [
    ['大写 AI', 'AI'],
    ['首字母大写 Backend', 'Backend'],
    ['带前导空格', ' ai'],
    ['带尾部空格', 'ai '],
    ['未知分类', 'unknown'],
    ['空串', ''],
    ['路径穿越', 'ai/../backend'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 1],
    ['数组', ['ai']],
    ['对象', { slug: 'ai' }],
  ]
  it.each(invalid)('拒绝%s', (_label, value) => {
    expect(() => parseCategory(value)).toThrow('Invalid category')
  })
})

describe('parseAiReplyStatusInput', () => {
  it('接受正整数 commentId，且只保留 commentId 字段', () => {
    expect(parseAiReplyStatusInput({ commentId: 1 })).toEqual({ commentId: 1 })
    expect(parseAiReplyStatusInput({ commentId: 42 })).toEqual({ commentId: 42 })
    expect(parseAiReplyStatusInput({ commentId: 7, extra: 'ignored' })).toEqual({ commentId: 7 })
  })

  const invalidCommentIds: Array<[string, unknown]> = [
    ['0', 0],
    ['负数', -3],
    ['小数', 1.5],
    ['字符串', '1'],
    ['null', null],
    ['undefined', undefined],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
  ]
  it.each(invalidCommentIds)('拒绝 commentId 为%s', (_label, commentId) => {
    expect(() => parseAiReplyStatusInput({ commentId })).toThrow('Invalid commentId')
  })

  const invalidPayloads: Array<[string, unknown]> = [
    ['null', null],
    ['undefined', undefined],
    ['数组', [{ commentId: 1 }]],
    ['字符串', 'commentId=1'],
    ['数字', 1],
    ['缺字段', {}],
  ]
  it.each(invalidPayloads)('拒绝%s 输入', (_label, value) => {
    expect(() => parseAiReplyStatusInput(value)).toThrow()
  })
})

describe('parseLocaleInput', () => {
  it('接受合法 locale 并只保留 locale 字段', () => {
    expect(parseLocaleInput({ locale: 'zh' })).toEqual({ locale: 'zh' })
    expect(parseLocaleInput({ locale: 'en' })).toEqual({ locale: 'en' })
    expect(parseLocaleInput({ locale: 'zh', extra: 1 })).toEqual({ locale: 'zh' })
  })

  it('拒绝未知 locale 与非对象输入', () => {
    expect(() => parseLocaleInput({ locale: 'fr' })).toThrow('Invalid locale')
    expect(() => parseLocaleInput({ locale: 'ZH' })).toThrow('Invalid locale')
    expect(() => parseLocaleInput({})).toThrow('Invalid locale')
    expect(() => parseLocaleInput({ locale: ['zh'] })).toThrow('Invalid locale')
    expect(() => parseLocaleInput(null)).toThrow('Invalid input')
    expect(() => parseLocaleInput(undefined)).toThrow('Invalid input')
    expect(() => parseLocaleInput([])).toThrow('Invalid input')
    expect(() => parseLocaleInput('zh')).toThrow('Invalid input')
  })
})

describe('parseHomeNewsInput', () => {
  it('locale === zh 时返回 zh', () => {
    expect(parseHomeNewsInput({ locale: 'zh' })).toEqual({ locale: 'zh' })
    expect(parseHomeNewsInput({ locale: 'zh', extra: true })).toEqual({ locale: 'zh' })
  })

  it('其它一切情况回退 en，且从不抛错', () => {
    const fallbacks: unknown[] = [
      { locale: 'en' },
      {},
      { locale: 'ZH' },
      { locale: 'fr' },
      { locale: 123 },
      { locale: null },
      { locale: ['zh'] },
      null,
      undefined,
      'zh',
      123,
      true,
      ['zh'],
      [{ locale: 'zh' }],
    ]
    for (const input of fallbacks) {
      expect(() => parseHomeNewsInput(input)).not.toThrow()
      expect(parseHomeNewsInput(input)).toEqual({ locale: 'en' })
    }
  })
})

describe('parsePostSlugInput', () => {
  it('接受合法 slug 与 locale', () => {
    expect(parsePostSlugInput({ slug: 'hello-world', locale: 'zh' })).toEqual({
      slug: 'hello-world',
      locale: 'zh',
    })
    expect(parsePostSlugInput({ slug: 'hello%2Dworld.md', locale: 'en', extra: 'ignored' })).toEqual({
      slug: 'hello-world',
      locale: 'en',
    })
  })

  it('拒绝非法 slug、locale 与非对象输入', () => {
    expect(() => parsePostSlugInput({ slug: '../x', locale: 'en' })).toThrow('Invalid slug')
    expect(() => parsePostSlugInput({ slug: '..%2fx', locale: 'en' })).toThrow('Invalid slug')
    expect(() => parsePostSlugInput({ slug: 'hello-world', locale: 'fr' })).toThrow('Invalid locale')
    expect(() => parsePostSlugInput({ locale: 'en' })).toThrow('Invalid slug')
    expect(() => parsePostSlugInput({ slug: 'hello-world' })).toThrow('Invalid locale')
    expect(() => parsePostSlugInput(null)).toThrow('Invalid input')
    expect(() => parsePostSlugInput([])).toThrow('Invalid input')
    expect(() => parsePostSlugInput('slug')).toThrow('Invalid input')
  })
})

describe('parseCategoryPageInput', () => {
  it('接受合法分类与 locale', () => {
    expect(parseCategoryPageInput({ category: 'ai', locale: 'zh' })).toEqual({ category: 'ai', locale: 'zh' })
    expect(parseCategoryPageInput({ category: 'devops', locale: 'en', extra: 1 })).toEqual({
      category: 'devops',
      locale: 'en',
    })
  })

  it('拒绝非法分类、locale 与非对象输入', () => {
    expect(() => parseCategoryPageInput({ category: 'AI', locale: 'zh' })).toThrow('Invalid category')
    expect(() => parseCategoryPageInput({ category: ' ai', locale: 'zh' })).toThrow('Invalid category')
    expect(() => parseCategoryPageInput({ category: 'unknown', locale: 'zh' })).toThrow('Invalid category')
    expect(() => parseCategoryPageInput({ category: 'ai', locale: 'fr' })).toThrow('Invalid locale')
    expect(() => parseCategoryPageInput({ locale: 'zh' })).toThrow('Invalid category')
    expect(() => parseCategoryPageInput({ category: 'ai' })).toThrow('Invalid locale')
    expect(() => parseCategoryPageInput(null)).toThrow('Invalid input')
    expect(() => parseCategoryPageInput([])).toThrow('Invalid input')
    expect(() => parseCategoryPageInput('ai')).toThrow('Invalid input')
  })
})

describe('parseTasteWorkInput', () => {
  it('接受真实作品 slug 与 locale', () => {
    expect(parseTasteWorkInput({ slug: WORK_SLUG, locale: 'zh' })).toEqual({ slug: WORK_SLUG, locale: 'zh' })
    expect(parseTasteWorkInput({ slug: SCREEN_SLUG, locale: 'en' })).toEqual({ slug: SCREEN_SLUG, locale: 'en' })
  })

  it('拒绝未知作品、非法 locale 与非对象输入', () => {
    expect(() => parseTasteWorkInput({ slug: 'not-a-real-work', locale: 'zh' })).toThrow('Invalid slug')
    expect(() => parseTasteWorkInput({ slug: '../x', locale: 'zh' })).toThrow('Invalid slug')
    expect(() => parseTasteWorkInput({ slug: WORK_SLUG, locale: 'fr' })).toThrow('Invalid locale')
    expect(() => parseTasteWorkInput({ locale: 'zh' })).toThrow('Invalid slug')
    expect(() => parseTasteWorkInput({ slug: WORK_SLUG })).toThrow('Invalid locale')
    expect(() => parseTasteWorkInput(null)).toThrow('Invalid input')
    expect(() => parseTasteWorkInput([WORK_SLUG])).toThrow('Invalid input')
    expect(() => parseTasteWorkInput('slug')).toThrow('Invalid input')
  })
})

describe('parseCommentSlugInput', () => {
  it('接受文章线程与 taste 线程', () => {
    expect(parseCommentSlugInput({ slug: 'hello-world' })).toEqual({ slug: 'hello-world' })
    expect(parseCommentSlugInput({ slug: CAST_THREAD_SLUG, extra: 1 })).toEqual({ slug: CAST_THREAD_SLUG })
    expect(parseCommentSlugInput({ slug: 'taste:' + WORK_SLUG })).toEqual({ slug: 'taste:' + WORK_SLUG })
  })

  it('拒绝非法线程 slug 与非对象输入', () => {
    expect(() => parseCommentSlugInput({ slug: '../x' })).toThrow('Invalid slug')
    expect(() => parseCommentSlugInput({ slug: 'taste:not-a-real-work' })).toThrow('Invalid slug')
    expect(() => parseCommentSlugInput({ slug: 'taste:' + SCREEN_SLUG + ':cast:unknown' })).toThrow('Invalid slug')
    expect(() => parseCommentSlugInput({})).toThrow('Invalid slug')
    expect(() => parseCommentSlugInput(null)).toThrow('Invalid input')
    expect(() => parseCommentSlugInput([])).toThrow('Invalid input')
    expect(() => parseCommentSlugInput('hello-world')).toThrow('Invalid input')
  })
})

describe('parseRemainingCommentsInput', () => {
  it('接受合法 slug 与 fingerprint', () => {
    expect(parseRemainingCommentsInput({ slug: 'hello-world', fingerprint: VALID_FINGERPRINT })).toEqual({
      slug: 'hello-world',
      fingerprint: VALID_FINGERPRINT,
    })
    expect(parseRemainingCommentsInput({ slug: CAST_THREAD_SLUG, fingerprint: VALID_FINGERPRINT, extra: 1 })).toEqual({
      slug: CAST_THREAD_SLUG,
      fingerprint: VALID_FINGERPRINT,
    })
  })

  it('拒绝非法 slug、fingerprint 与非对象输入', () => {
    expect(() => parseRemainingCommentsInput({ slug: '../x', fingerprint: VALID_FINGERPRINT })).toThrow('Invalid slug')
    expect(() => parseRemainingCommentsInput({ slug: 'taste:unknown', fingerprint: VALID_FINGERPRINT })).toThrow(
      'Invalid slug',
    )
    expect(() => parseRemainingCommentsInput({ slug: 'hello-world', fingerprint: 'bad fp' })).toThrow(
      'Invalid fingerprint',
    )
    expect(() => parseRemainingCommentsInput({ slug: 'hello-world', fingerprint: '<script>' })).toThrow(
      'Invalid fingerprint',
    )
    expect(() =>
      parseRemainingCommentsInput({ slug: 'hello-world', fingerprint: 'a'.repeat(MAX_FINGERPRINT_LENGTH + 1) }),
    ).toThrow('Invalid fingerprint')
    expect(() => parseRemainingCommentsInput({ slug: 'hello-world' })).toThrow('Invalid fingerprint')
    expect(() => parseRemainingCommentsInput({ fingerprint: VALID_FINGERPRINT })).toThrow('Invalid slug')
    expect(() => parseRemainingCommentsInput(null)).toThrow('Invalid input')
    expect(() => parseRemainingCommentsInput([])).toThrow('Invalid input')
    expect(() => parseRemainingCommentsInput('slug')).toThrow('Invalid input')
  })
})

describe('parseIncrementViewInput', () => {
  it('接受合法 slug、locale、fingerprint', () => {
    expect(
      parseIncrementViewInput({ slug: 'hello-world', locale: 'zh', fingerprint: VALID_FINGERPRINT, extra: 1 }),
    ).toEqual({
      slug: 'hello-world',
      locale: 'zh',
      fingerprint: VALID_FINGERPRINT,
    })
    expect(parseIncrementViewInput({ slug: 'hello%2Dworld.md', locale: 'en', fingerprint: VALID_FINGERPRINT })).toEqual(
      {
        slug: 'hello-world',
        locale: 'en',
        fingerprint: VALID_FINGERPRINT,
      },
    )
  })

  it('拒绝非法 slug、locale、fingerprint 与非对象输入', () => {
    expect(() => parseIncrementViewInput({ slug: '../x', locale: 'zh', fingerprint: VALID_FINGERPRINT })).toThrow(
      'Invalid slug',
    )
    expect(() =>
      parseIncrementViewInput({ slug: 'taste:' + WORK_SLUG, locale: 'zh', fingerprint: VALID_FINGERPRINT }),
    ).toThrow('Invalid slug')
    expect(() =>
      parseIncrementViewInput({ slug: 'hello-world', locale: 'fr', fingerprint: VALID_FINGERPRINT }),
    ).toThrow('Invalid locale')
    expect(() => parseIncrementViewInput({ slug: 'hello-world', locale: 'zh', fingerprint: 'bad fp' })).toThrow(
      'Invalid fingerprint',
    )
    expect(() =>
      parseIncrementViewInput({
        slug: 'hello-world',
        locale: 'zh',
        fingerprint: 'a'.repeat(MAX_FINGERPRINT_LENGTH + 1),
      }),
    ).toThrow('Invalid fingerprint')
    expect(() => parseIncrementViewInput({ slug: 'hello-world', locale: 'zh' })).toThrow('Invalid fingerprint')
    expect(() => parseIncrementViewInput({ locale: 'zh', fingerprint: VALID_FINGERPRINT })).toThrow('Invalid slug')
    expect(() => parseIncrementViewInput({ slug: 'hello-world', fingerprint: VALID_FINGERPRINT })).toThrow(
      'Invalid locale',
    )
    expect(() => parseIncrementViewInput(null)).toThrow('Invalid input')
    expect(() => parseIncrementViewInput([1])).toThrow('Invalid input')
    expect(() => parseIncrementViewInput('hello-world')).toThrow('Invalid input')
  })
})

describe('parseRegisterFingerprintInput', () => {
  it('接受合法 fingerprint 与 locale', () => {
    expect(parseRegisterFingerprintInput({ fingerprint: VALID_FINGERPRINT, locale: 'zh', extra: 1 })).toEqual({
      fingerprint: VALID_FINGERPRINT,
      locale: 'zh',
    })
    expect(parseRegisterFingerprintInput({ fingerprint: 'fp_abc-123', locale: 'en' })).toEqual({
      fingerprint: 'fp_abc-123',
      locale: 'en',
    })
  })

  it('拒绝非法 fingerprint、locale 与非对象输入', () => {
    expect(() => parseRegisterFingerprintInput({ fingerprint: 'bad fp', locale: 'zh' })).toThrow('Invalid fingerprint')
    expect(() => parseRegisterFingerprintInput({ fingerprint: '<script>', locale: 'zh' })).toThrow(
      'Invalid fingerprint',
    )
    expect(() =>
      parseRegisterFingerprintInput({ fingerprint: 'a'.repeat(MAX_FINGERPRINT_LENGTH + 1), locale: 'zh' }),
    ).toThrow('Invalid fingerprint')
    expect(() => parseRegisterFingerprintInput({ fingerprint: VALID_FINGERPRINT, locale: 'fr' })).toThrow(
      'Invalid locale',
    )
    expect(() => parseRegisterFingerprintInput({ locale: 'zh' })).toThrow('Invalid fingerprint')
    expect(() => parseRegisterFingerprintInput({ fingerprint: VALID_FINGERPRINT })).toThrow('Invalid locale')
    expect(() => parseRegisterFingerprintInput(null)).toThrow('Invalid input')
    expect(() => parseRegisterFingerprintInput(undefined)).toThrow('Invalid input')
    expect(() => parseRegisterFingerprintInput([])).toThrow('Invalid input')
    expect(() => parseRegisterFingerprintInput('fp')).toThrow('Invalid input')
  })
})

describe('parseAddCommentInput', () => {
  it('接受最小合法输入，未提供的可选字段不出现也不为 undefined', () => {
    const result = parseAddCommentInput(BASE_COMMENT)
    expect(result).toEqual(BASE_COMMENT)
    expect(result.parentId).toBeUndefined()
    expect(result.quote).toBeUndefined()
    expect(result.locale).toBeUndefined()
    expect(result.quoteStart).toBeUndefined()
    expect(result.quoteEnd).toBeUndefined()
    expect(result.quotePrefix).toBeUndefined()
    expect(result.quoteSuffix).toBeUndefined()
    expect('parentId' in result).toBe(false)
    expect('quote' in result).toBe(false)
    expect('locale' in result).toBe(false)
    expect('quoteStart' in result).toBe(false)
    expect('quoteEnd' in result).toBe(false)
    expect('quotePrefix' in result).toBe(false)
    expect('quoteSuffix' in result).toBe(false)
    expect(Object.keys(result).sort()).toEqual(['content', 'fingerprint', 'slug'])

    // 显式传 undefined 等同于未提供。
    const explicitUndefined = parseAddCommentInput({
      ...BASE_COMMENT,
      parentId: undefined,
      quote: undefined,
      locale: undefined,
      quoteStart: undefined,
      quoteEnd: undefined,
      quotePrefix: undefined,
      quoteSuffix: undefined,
    })
    expect(explicitUndefined).toEqual(BASE_COMMENT)
    expect('parentId' in explicitUndefined).toBe(false)
  })

  it('接受全部合法可选字段并原样保留，丢弃未知字段', () => {
    const input = {
      ...BASE_COMMENT,
      parentId: 7,
      quote: '被引用的句子',
      locale: 'zh',
      quoteStart: 0,
      quoteEnd: 6,
      quotePrefix: '前文',
      quoteSuffix: '后文',
    }
    expect(parseAddCommentInput(input)).toEqual(input)
    const withExtra = parseAddCommentInput({ ...input, extra: 'ignored' })
    expect(withExtra).toEqual(input)
    expect('extra' in withExtra).toBe(false)
  })

  it('content 保留原文不 trim；空串、纯空白与 1000 字符都通过校验', () => {
    expect(parseAddCommentInput({ ...BASE_COMMENT, content: '  hello world  ' }).content).toBe('  hello world  ')
    expect(parseAddCommentInput({ ...BASE_COMMENT, content: '' }).content).toBe('')
    expect(parseAddCommentInput({ ...BASE_COMMENT, content: '   ' }).content).toBe('   ')
    const maxContent = 'a'.repeat(1000)
    expect(parseAddCommentInput({ ...BASE_COMMENT, content: maxContent }).content).toBe(maxContent)
  })

  it('接受普通文章线程、taste 作品线程与 cast 线程', () => {
    expect(parseAddCommentInput({ ...BASE_COMMENT, slug: 'taste:' + WORK_SLUG }).slug).toBe('taste:' + WORK_SLUG)
    expect(parseAddCommentInput({ ...BASE_COMMENT, slug: CAST_THREAD_SLUG }).slug).toBe(CAST_THREAD_SLUG)
    expect(parseAddCommentInput({ ...BASE_COMMENT, slug: 'hello%2Dworld' }).slug).toBe('hello-world')
  })

  it('拒绝非对象输入', () => {
    const invalid: unknown[] = [null, undefined, [], 'hello', 42, true]
    for (const input of invalid) {
      expect(() => parseAddCommentInput(input)).toThrow('Invalid input')
    }
  })

  it('拒绝缺字段与非法基础字段', () => {
    expect(() => parseAddCommentInput({ content: 'hi', fingerprint: VALID_FINGERPRINT })).toThrow('Invalid slug')
    expect(() => parseAddCommentInput({ slug: 'hello-world', fingerprint: VALID_FINGERPRINT })).toThrow(
      'Invalid comment content',
    )
    expect(() => parseAddCommentInput({ slug: 'hello-world', content: 'hi' })).toThrow('Invalid fingerprint')
    expect(() => parseAddCommentInput({ slug: '../x', content: 'hi', fingerprint: VALID_FINGERPRINT })).toThrow(
      'Invalid slug',
    )
    expect(() =>
      parseAddCommentInput({ slug: 'taste:not-a-real-work', content: 'hi', fingerprint: VALID_FINGERPRINT }),
    ).toThrow('Invalid slug')
  })

  const invalidContents: Array<[string, unknown]> = [
    ['超长 1001 字符', 'a'.repeat(1001)],
    ['null', null],
    ['undefined', undefined],
    ['数字', 123],
    ['数组', ['hi']],
    ['对象', { text: 'hi' }],
  ]
  it.each(invalidContents)('拒绝 content 为%s', (_label, content) => {
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, content })).toThrow('Invalid comment content')
  })

  const invalidFingerprints: Array<[string, unknown]> = [
    ['129 字符超长', 'a'.repeat(MAX_FINGERPRINT_LENGTH + 1)],
    ['含空格', 'bad fp'],
    ['含尖括号', '<script>'],
    ['空串', ''],
    ['null', null],
    ['数字', 123],
  ]
  it.each(invalidFingerprints)('拒绝 fingerprint 为%s', (_label, fingerprint) => {
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, fingerprint })).toThrow('Invalid fingerprint')
  })

  const invalidParentIds: Array<[string, unknown]> = [
    ['0', 0],
    ['负数', -1],
    ['小数', 2.5],
    ['字符串', '2'],
    ['null', null],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['数组', [2]],
    ['对象', { id: 2 }],
  ]
  it.each(invalidParentIds)('拒绝 parentId 为%s', (_label, parentId) => {
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, parentId })).toThrow('Invalid parentId')
  })

  it('接受正整数 parentId', () => {
    expect(parseAddCommentInput({ ...BASE_COMMENT, parentId: 1 }).parentId).toBe(1)
    expect(parseAddCommentInput({ ...BASE_COMMENT, parentId: 999 }).parentId).toBe(999)
  })

  const invalidQuotes: Array<[string, unknown]> = [
    ['超长 501 字符', 'q'.repeat(MAX_QUOTE_LENGTH + 1)],
    ['null', null],
    ['数字', 123],
    ['数组', ['q']],
    ['对象', { text: 'q' }],
  ]
  it.each(invalidQuotes)('拒绝 quote 为%s', (_label, quote) => {
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quote })).toThrow('Invalid quote')
  })

  it('接受 ≤ 500 字符的 quote，包括空串与边界长度', () => {
    expect(parseAddCommentInput({ ...BASE_COMMENT, quote: '' }).quote).toBe('')
    expect(parseAddCommentInput({ ...BASE_COMMENT, quote: 'quoted' }).quote).toBe('quoted')
    const maxQuote = 'q'.repeat(MAX_QUOTE_LENGTH)
    expect(parseAddCommentInput({ ...BASE_COMMENT, quote: maxQuote }).quote).toBe(maxQuote)
  })

  it('可选 locale 合法时保留，非法时抛错', () => {
    expect(parseAddCommentInput({ ...BASE_COMMENT, locale: 'zh' }).locale).toBe('zh')
    expect(parseAddCommentInput({ ...BASE_COMMENT, locale: 'en' }).locale).toBe('en')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, locale: 'fr' })).toThrow('Invalid locale')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, locale: 'ZH' })).toThrow('Invalid locale')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, locale: null })).toThrow('Invalid locale')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, locale: 1 })).toThrow('Invalid locale')
  })

  it('接受合法引用锚点与上下文字段', () => {
    const result = parseAddCommentInput({
      ...BASE_COMMENT,
      quote: 'quoted',
      quoteStart: 0,
      quoteEnd: 6,
      quotePrefix: 'pre',
      quoteSuffix: 'suf',
    })
    expect(result.quoteStart).toBe(0)
    expect(result.quoteEnd).toBe(6)
    expect(result.quotePrefix).toBe('pre')
    expect(result.quoteSuffix).toBe('suf')

    const boundary = parseAddCommentInput({ ...BASE_COMMENT, quoteStart: 0, quoteEnd: MAX_QUOTE_ANCHOR_END })
    expect(boundary.quoteStart).toBe(0)
    expect(boundary.quoteEnd).toBe(MAX_QUOTE_ANCHOR_END)

    const exactContext = 'p'.repeat(MAX_QUOTE_CONTEXT_LENGTH)
    const withExactContext = parseAddCommentInput({
      ...BASE_COMMENT,
      quoteStart: 1,
      quoteEnd: 2,
      quotePrefix: exactContext,
      quoteSuffix: exactContext,
    })
    expect(withExactContext.quotePrefix).toBe(exactContext)
    expect(withExactContext.quoteSuffix).toBe(exactContext)
  })

  const invalidAnchors: Array<[string, Record<string, unknown>]> = [
    ['只有 quoteStart', { quoteStart: 0 }],
    ['只有 quoteEnd', { quoteEnd: 6 }],
    ['end 等于 start', { quoteStart: 5, quoteEnd: 5 }],
    ['end 小于 start', { quoteStart: 10, quoteEnd: 5 }],
    ['start 为负', { quoteStart: -1, quoteEnd: 6 }],
    ['start 与 end 同为上限', { quoteStart: MAX_QUOTE_ANCHOR_END, quoteEnd: MAX_QUOTE_ANCHOR_END }],
    ['end 超过上限', { quoteStart: 0, quoteEnd: MAX_QUOTE_ANCHOR_END + 1 }],
    ['start 为小数', { quoteStart: 1.5, quoteEnd: 6 }],
    ['end 为小数', { quoteStart: 0, quoteEnd: 6.5 }],
    ['start 为字符串', { quoteStart: '0', quoteEnd: 6 }],
    ['end 为字符串', { quoteStart: 0, quoteEnd: '6' }],
    ['start 为 null', { quoteStart: null, quoteEnd: 6 }],
    ['end 为 null', { quoteStart: 0, quoteEnd: null }],
    ['start 为 NaN', { quoteStart: Number.NaN, quoteEnd: 6 }],
    ['end 为 Infinity', { quoteStart: 0, quoteEnd: Number.POSITIVE_INFINITY }],
  ]
  it.each(invalidAnchors)('拒绝非法锚点：%s', (_label, anchor) => {
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, ...anchor })).toThrow('Invalid quote anchor')
  })

  it('拒绝前缀 / 后缀超长或非字符串', () => {
    const overlong = 'p'.repeat(MAX_QUOTE_CONTEXT_LENGTH + 1)
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quotePrefix: overlong })).toThrow('Invalid quote prefix')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quoteSuffix: overlong })).toThrow('Invalid quote suffix')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quoteStart: 0, quoteEnd: 6, quotePrefix: overlong })).toThrow(
      'Invalid quote prefix',
    )
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quotePrefix: 123 })).toThrow('Invalid quote prefix')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quotePrefix: null })).toThrow('Invalid quote prefix')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quoteSuffix: 123 })).toThrow('Invalid quote suffix')
    expect(() => parseAddCommentInput({ ...BASE_COMMENT, quoteSuffix: null })).toThrow('Invalid quote suffix')
  })
})
