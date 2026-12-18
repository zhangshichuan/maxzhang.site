import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/zh/search')({
  validateSearch: (search: Record<string, unknown>) => {
    const q = typeof search.q === 'string' ? search.q : ''
    return q ? { q } : {}
  },
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/zh/posts', search: search.q ? { q: search.q } : {} })
  },
})
