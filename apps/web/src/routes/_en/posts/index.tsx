import { createFileRoute } from '@tanstack/react-router'
import { loadPostsIndexFn, PostsClient } from '@/src/features/posts'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/posts/')({
  validateSearch: (search: Record<string, unknown>) => {
    const q = typeof search.q === 'string' ? search.q : ''
    return q ? { q } : {}
  },
  loader: ({ context }) => loadPostsIndexFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('en', 'PostsPage.meta.title') ?? 'Notes — Max Zhang'
    const description = getMessage('en', 'PostsPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'en',
      path: '/posts',
      namespace: 'PostsPage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('en', { path: '/posts', name: title, description }),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.posts') ?? 'Notes', path: '/posts' },
        ]),
      ],
    })
  },
  component: PostsIndexComponent,
})

function PostsIndexComponent() {
  const posts = Route.useLoaderData()
  const search = Route.useSearch()
  return <PostsClient posts={posts} initialSearch={search} />
}
