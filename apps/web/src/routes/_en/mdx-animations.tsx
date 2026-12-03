import { createFileRoute } from '@tanstack/react-router'
import { MdxAnimationsPage } from '@/src/features/mdx-animations'

export const Route = createFileRoute('/_en/mdx-animations')({
  component: MdxAnimationsPage,
  head: () => ({
    meta: [
      { title: 'MDX motion components — Max Zhang' },
      {
        name: 'description',
        content: 'An interactive gallery of the ten animated MDX relationship figures used on this site.',
      },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
})
