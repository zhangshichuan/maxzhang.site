import { createFileRoute, redirect } from '@tanstack/react-router'

/** Legacy photo detail links land on the taste archive. */
export const Route = createFileRoute('/zh/photos/$slug')({
  beforeLoad: () => {
    throw redirect({ to: '/zh/taste', statusCode: 302 })
  },
  component: () => null,
})
