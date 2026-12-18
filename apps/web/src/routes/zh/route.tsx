import { createFileRoute } from '@tanstack/react-router'
import { getMessage } from '@/src/i18n/messages'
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
    meta: [
      { title: getMessage('zh', 'HomePage.meta.title') ?? 'Max Zhang' },
      { name: 'description', content: getMessage('zh', 'HomePage.meta.description') ?? '' },
    ],
  }),
})
