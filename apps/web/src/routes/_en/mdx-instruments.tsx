import { createFileRoute } from '@tanstack/react-router'
import { MdxInstrumentsPage } from '@/src/features/mdx-instruments'

export const Route = createFileRoute('/_en/mdx-instruments')({
  component: MdxInstrumentsPage,
  head: () => ({
    meta: [
      { title: 'MDX instruments — Max Zhang' },
      {
        name: 'description',
        content:
          'Interactive instruments for AI product and engineering essays: context budgets, sampling, evals, traces, cost, and retrieval.',
      },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
})
