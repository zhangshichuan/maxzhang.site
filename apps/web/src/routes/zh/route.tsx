import { createFileRoute } from '@tanstack/react-router'
import { SiteLayout } from '@/src/shared/components'

/**
 * zh 布局（路径无关）
 *
 * 中文带 `/zh` 前缀：`/zh`、`/zh/about`、`/zh/posts/...`。
 */
export const Route = createFileRoute('/zh')({
  beforeLoad: () => ({ locale: 'zh' as const }),
  component: SiteLayout,
  head: () => ({
    meta: [{ title: 'Max Zhang — Product-minded AI builder' }],
  }),
})
