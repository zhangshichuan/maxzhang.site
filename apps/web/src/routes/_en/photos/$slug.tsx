import { createFileRoute, redirect } from '@tanstack/react-router'

/** Legacy photo detail links land on the taste archive. */
export const Route = createFileRoute('/_en/photos/$slug')({
  beforeLoad: () => {
    throw redirect({ to: '/taste', statusCode: 302 })
  },
  component: () => null,
})
