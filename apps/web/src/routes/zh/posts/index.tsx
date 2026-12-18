import { createFileRoute } from '@tanstack/react-router'
import { loadPostsIndexFn, PostsClient } from '@/src/features/posts'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/zh/posts/')({
  validateSearch: (search: Record<string, unknown>) => {
    const q = typeof search.q === 'string' ? search.q : ''
    return q ? { q } : {}
  },
  loader: ({ context }) => loadPostsIndexFn({ data: { locale: context.locale } }),
  head: () => pageHead('zh', 'PostsPage'),
  component: PostsIndexComponent,
})

function PostsIndexComponent() {
  const posts = Route.useLoaderData()
  const search = Route.useSearch()
  return <PostsClient posts={posts} initialSearch={search} />
}
