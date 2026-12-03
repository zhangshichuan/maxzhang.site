import { createFileRoute } from '@tanstack/react-router'
import { MdxDemoPage } from '@/src/features/mdx-demo'

export const Route = createFileRoute('/_en/mdx-demo')({
  component: MdxDemoPage,
  head: () => ({
    meta: [
      { title: 'MDX components — Max Zhang' },
      {
        name: 'description',
        content: 'An interactive gallery of the ten MDX content components used on this site.',
      },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
})
