import { createFileRoute, redirect } from '@tanstack/react-router'

/** Photography is retired: the old archive index points at the taste archive. */
export const Route = createFileRoute('/_en/photos/')({
  beforeLoad: () => {
    throw redirect({ to: '/taste', statusCode: 302 })
  },
  component: () => null,
})
