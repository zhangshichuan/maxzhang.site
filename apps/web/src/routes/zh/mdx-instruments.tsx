import { createFileRoute } from '@tanstack/react-router'
import { MdxInstrumentsPage } from '@/src/features/mdx-instruments'

export const Route = createFileRoute('/zh/mdx-instruments')({
  component: MdxInstrumentsPage,
  head: () => ({
    meta: [
      { title: 'MDX 解释仪器 — Max Zhang' },
      {
        name: 'description',
        content: '用于 AI 产品与工程文章的交互仪器：上下文预算、采样、评测、轨迹、成本与检索。',
      },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
})
