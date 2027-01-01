import { createServerFn } from '@tanstack/react-start'
import { getAllPostsWithViews } from '@/src/features/posts/queries/posts.server'
import { loadPostPage } from '@/src/features/posts/queries/post-page.server'
import { loadCategoryPage } from '@/src/features/posts/queries/category.server'
import { parseCategoryPageInput, parseLocaleInput, parsePostSlugInput } from '@/src/server/validation.server'

/**
 * 文章数据 Server Functions
 *
 * 路由 loader 只允许调这里的函数：客户端 bundle 里它们会被编译成 RPC 存根，
 * 真正读文件系统/数据库的 queries 永远不会进浏览器（否则 fs/path/prisma 会在客户端炸掉）。
 */
export const getAllPostsWithViewsFn = createServerFn({ method: 'GET' })
  .validator(parseLocaleInput)
  .handler(async ({ data }) => getAllPostsWithViews(data.locale))

export const loadPostPageFn = createServerFn({ method: 'GET' })
  .validator(parsePostSlugInput)
  .handler(async ({ data }) => loadPostPage(data.slug, data.locale))

export const loadCategoryPageFn = createServerFn({ method: 'GET' })
  .validator(parseCategoryPageInput)
  .handler(async ({ data }) => loadCategoryPage(data.category, data.locale))

export const loadPostsIndexFn = createServerFn({ method: 'GET' })
  .validator(parseLocaleInput)
  .handler(async ({ data }) => getAllPostsWithViews(data.locale))
