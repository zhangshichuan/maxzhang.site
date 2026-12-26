import { createFileRoute, redirect } from '@tanstack/react-router'

/** Round Table is retired: old chat links land permanently on the news feed. */
export const Route = createFileRoute('/_en/chat')({
  beforeLoad: () => {
    throw redirect({ to: '/news', statusCode: 301 })
  },
  component: () => null,
})
