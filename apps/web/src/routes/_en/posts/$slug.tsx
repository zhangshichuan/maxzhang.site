import { createFileRoute, notFound } from '@tanstack/react-router'
import { loadPostPageFn, PostPage } from '@/src/features/posts'
import { getMessage } from '@/src/i18n/messages'
import { NotFoundPage } from '@/src/shared/components'

export const Route = createFileRoute('/_en/posts/$slug')({
  loader: async ({ params, context }) => {
    try {
      return await loadPostPageFn({ data: { slug: params.slug, locale: context.locale } })
    } catch {
      throw notFound()
    }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.post.title} — Max Zhang` },
          { name: 'description', content: loaderData.post.summary },
          { name: 'keywords', content: loaderData.post.tags.join(', ') },
        ]
      : [{ title: `${getMessage('en', 'Common.notFound.title')} — Max Zhang` }],
  }),
  component: PostComponent,
  notFoundComponent: NotFoundPage,
})

function PostComponent() {
  const { post, commentCount } = Route.useLoaderData()
  const { locale } = Route.useRouteContext()
  return <PostPage post={post} commentCount={commentCount} locale={locale} />
}
