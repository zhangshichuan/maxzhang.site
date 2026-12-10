import { createFileRoute } from '@tanstack/react-router'
import { loadPostsIndexFn, PostsClient } from '@/src/features/posts'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/zh/posts/')({
  loader: ({ context }) => loadPostsIndexFn({ data: { locale: context.locale } }),
  head: () => pageHead('zh', 'PostsPage'),
  component: PostsIndexComponent,
})

function PostsIndexComponent() {
  const posts = Route.useLoaderData()
  return <PostsClient posts={posts} />
}
