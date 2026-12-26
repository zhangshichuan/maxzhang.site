import { createFileRoute, redirect } from '@tanstack/react-router'

/** Round Table is retired: old chat links land permanently on the news feed. */
export const Route = createFileRoute('/zh/chat')({
  beforeLoad: () => {
    throw redirect({ to: '/zh/news', statusCode: 301 })
  },
  component: () => null,
})
