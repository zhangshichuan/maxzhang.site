import { createFileRoute } from '@tanstack/react-router'
import { MdxAnimationsPage } from '@/src/features/mdx-animations'

export const Route = createFileRoute('/zh/mdx-animations')({
  component: MdxAnimationsPage,
  head: () => ({
    meta: [
      { title: 'MDX 动画组件 — Max Zhang' },
      {
        name: 'description',
        content: '本站十个 MDX 动画关系图的交互样本。',
      },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
})
