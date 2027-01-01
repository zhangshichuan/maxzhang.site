import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/src/features/engagement/queries', () => ({
  getCommentCounts: vi.fn(async () => ({})),
  getViewCounts: vi.fn(async () => ({})),
}))

vi.mock('@/i18n/routing', () => ({
  routing: { defaultLocale: 'en', locales: ['zh', 'en'] },
  locales: ['zh', 'en'],
  isLocale: (value: string) => value === 'zh' || value === 'en',
}))

const fixtureMdx = `---
title: 'Test Post'
date: '2026-01-01'
summary: 'Test summary'
tags: ['test']
category: 'Frontend'
author: 'Max Zhang'
---

# Hello

Some content.
`

describe('文章查询', () => {
  let tmpDir: string

  beforeEach(() => {
    vi.resetModules()

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-test-'))
    fs.mkdirSync(path.join(tmpDir, 'articles', 'en'), { recursive: true })
    fs.mkdirSync(path.join(tmpDir, 'articles', 'zh'), { recursive: true })
    fs.writeFileSync(path.join(tmpDir, 'articles', 'en', 'hello-world.mdx'), fixtureMdx)
    fs.writeFileSync(path.join(tmpDir, 'articles', 'zh', 'ni-hao.mdx'), fixtureMdx)

    // 路径穿越与边界探测 fixture：articles 目录之外的敏感文件、兄弟前缀目录、根目录回退与 .md 后缀。
    fs.writeFileSync(path.join(tmpDir, 'secret.mdx'), fixtureMdx.replace("title: 'Test Post'", "title: 'Secret Leak'"))
    fs.mkdirSync(path.join(tmpDir, 'articles-evil'), { recursive: true })
    fs.writeFileSync(
      path.join(tmpDir, 'articles-evil', 'leak.mdx'),
      fixtureMdx.replace("title: 'Test Post'", "title: 'Evil Leak'"),
    )
    fs.writeFileSync(
      path.join(tmpDir, 'all-good.mdx'),
      fixtureMdx.replace("title: 'Test Post'", "title: 'Outside Root'"),
    )
    fs.writeFileSync(
      path.join(tmpDir, 'articles', 'legacy.mdx'),
      fixtureMdx.replace("title: 'Test Post'", "title: 'Legacy Root Post'"),
    )
    fs.writeFileSync(
      path.join(tmpDir, 'articles', 'en', 'old-post.md'),
      fixtureMdx.replace("title: 'Test Post'", "title: 'Old Markdown Post'"),
    )

    // posts.server.ts 在模块加载时用 process.cwd() 定位 articles 目录，
    // 每次动态 import 前把 cwd 指向临时目录，保证测试不依赖仓库内的真实文章。
    vi.spyOn(process, 'cwd').mockReturnValue(tmpDir)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('会读取对应语言的文章 slug 列表', async () => {
    const { getPostSlugs } = await import('@/src/features/posts/queries')

    const slugs = getPostSlugs('en')

    expect(slugs.length).toBeGreaterThan(0)
    expect(slugs.every((slug) => slug.endsWith('.md') || slug.endsWith('.mdx'))).toBe(true)
  })

  it('会在 includeContent 为 false 时返回不含正文的文章元数据', async () => {
    const { getPostBySlug, getPostSlugs } = await import('@/src/features/posts/queries')

    const slug = getPostSlugs('en')[0]
    const post = getPostBySlug(slug, 'en', false)

    expect(post.slug).toBe(slug.replace(/\.mdx?$/, ''))
    expect(post.title).toBeTruthy()
    expect(post.summary).toBeTypeOf('string')
    expect('content' in post).toBe(false)
  })

  it('会在加载文章时解码 URL 编码的 slug', async () => {
    const { getPostBySlug, getPostSlugs } = await import('@/src/features/posts/queries')

    const slug = getPostSlugs('zh')[0].replace(/\.mdx?$/, '')
    const encodedSlug = encodeURIComponent(slug)

    const post = getPostBySlug(encodedSlug, 'zh')

    expect(post.slug).toBe(slug)
    expect(post.content.length).toBeGreaterThan(0)
  })

  it('会解析并归一化 updated 字段', async () => {
    fs.writeFileSync(
      path.join(tmpDir, 'articles', 'en', 'updated-post.mdx'),
      fixtureMdx.replace("date: '2026-01-01'", "date: '2026-01-01'\nupdated: '2026-02-03'"),
    )

    const { getPostBySlug } = await import('@/src/features/posts/queries')
    const post = getPostBySlug('updated-post', 'en', false)

    expect(post.updated).toBe('2026-02-03')
  })

  it('会去掉 .mdx 后缀并正常加载文章', async () => {
    const { getPostBySlug } = await import('@/src/features/posts/queries')

    const post = getPostBySlug('hello-world.mdx', 'en')

    expect(post.slug).toBe('hello-world')
    expect(post.title).toBe('Test Post')
    expect(post.content.length).toBeGreaterThan(0)
  })

  it('会去掉 .md 后缀并正常加载文章', async () => {
    const { getPostBySlug } = await import('@/src/features/posts/queries')

    const post = getPostBySlug('old-post.md', 'en')

    expect(post.slug).toBe('old-post')
    expect(post.title).toBe('Old Markdown Post')
    expect(post.content.length).toBeGreaterThan(0)
  })

  it('语言目录不存在该文章时会回退到文章根目录', async () => {
    const { getPostBySlug } = await import('@/src/features/posts/queries')

    const post = getPostBySlug('legacy', 'zh')

    expect(post.slug).toBe('legacy')
    expect(post.title).toBe('Legacy Root Post')
  })

  it.each(['Hello-World', 'hello_world'])('会拒绝非法 slug 字符：%s', async (slug) => {
    const { getPostBySlug } = await import('@/src/features/posts/queries')

    expect(() => getPostBySlug(slug, 'en')).toThrow(/Post not found/)
  })

  const traversalCases: Array<[label: string, buildSlug: (dir: string) => string]> = [
    ['../secret', () => '../secret'],
    ['../secret.mdx', () => '../secret.mdx'],
    ['..%2fsecret', () => '..%2fsecret'],
    ['..%2Fsecret', () => '..%2Fsecret'],
    ['..%2fsecret.mdx', () => '..%2fsecret.mdx'],
    ['%2e%2e/secret', () => '%2e%2e/secret'],
    ['..%5csecret', () => '..%5csecret'],
    ['..\\secret', () => '..\\secret'],
    ['../articles-evil/leak', () => '../articles-evil/leak'],
    ['绝对路径 all-good', (dir) => path.join(dir, 'all-good')],
    ['/etc/passwd', () => '/etc/passwd'],
    ['hello-world/../../secret', () => 'hello-world/../../secret'],
    ['..%2f..%2fsecret', () => '..%2f..%2fsecret'],
    ['hello%00world', () => 'hello%00world'],
    ['%E0%A4%A（畸形编码）', () => '%E0%A4%A'],
  ]

  it.each(traversalCases)('会拒绝路径穿越 slug 且不读取敏感文件：%s', async (_label, buildSlug) => {
    const { getPostBySlug } = await import('@/src/features/posts/queries')
    const readSpy = vi.spyOn(fs, 'readFileSync')

    expect(() => getPostBySlug(buildSlug(tmpDir), 'en')).toThrow(/Post not found/)

    for (const call of readSpy.mock.calls) {
      expect(String(call[0])).not.toMatch(/secret|articles-evil/)
    }
  })

  it.each([
    ['getPostBySlug', 'fr'],
    ['getPostBySlug', ''],
    ['getPostBySlug', '../'],
    ['getPostBySlug', 'en/../..'],
    ['getPostBySlug', 'zh/..'],
    ['getPostSlugs', '../..'],
    ['getPostSlugs', 'en/../'],
  ] as const)('会拒绝非白名单 locale：%s(%j)', async (fnName, locale) => {
    const queries = await import('@/src/features/posts/queries')

    const call =
      fnName === 'getPostBySlug'
        ? () => queries.getPostBySlug('hello-world', locale)
        : () => queries.getPostSlugs(locale)

    expect(call).toThrow(/Invalid locale/)
  })
})
