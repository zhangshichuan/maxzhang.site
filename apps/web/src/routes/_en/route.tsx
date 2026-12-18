import { createFileRoute } from '@tanstack/react-router'
import { getMessage } from '@/src/i18n/messages'
import { SiteLayout } from '@/src/shared/components'

/**
 * en 布局（路径无关）
 *
 * 英文是默认语言，URL 不带前缀：`/`、`/about`、`/posts/...` 全部挂在这里。
 */
export const Route = createFileRoute('/_en')({
  beforeLoad: () => ({ locale: 'en' as const }),
  component: SiteLayout,
  head: () => ({
    meta: [
      { title: getMessage('en', 'HomePage.meta.title') ?? 'Max Zhang' },
      { name: 'description', content: getMessage('en', 'HomePage.meta.description') ?? '' },
    ],
  }),
})
