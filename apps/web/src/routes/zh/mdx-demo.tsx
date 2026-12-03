import { createFileRoute } from '@tanstack/react-router'
import { MdxDemoPage } from '@/src/features/mdx-demo'

export const Route = createFileRoute('/zh/mdx-demo')({
  component: MdxDemoPage,
  head: () => ({
    meta: [
      { title: 'MDX 组件 — Max Zhang' },
      {
        name: 'description',
        content: '本站十个 MDX 内容组件的交互样本。',
      },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
})
