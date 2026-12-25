import { createFileRoute, redirect } from '@tanstack/react-router'

/** Photography is retired: the old archive index points at the taste archive. */
export const Route = createFileRoute('/zh/photos/')({
  beforeLoad: () => {
    throw redirect({ to: '/zh/taste', statusCode: 302 })
  },
  component: () => null,
})
