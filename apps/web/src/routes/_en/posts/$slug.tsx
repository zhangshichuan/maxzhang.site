import { createFileRoute, notFound } from '@tanstack/react-router'
import { loadPostPageFn, PostPage } from '@/src/features/posts'
import { getMessage } from '@/src/i18n/messages'
import { blogPostingJsonLd, breadcrumbJsonLd, buildSeoHead, privateHead } from '@/src/i18n/seo'
import { NotFoundPage } from '@/src/shared/components'

export const Route = createFileRoute('/_en/posts/$slug')({
  loader: async ({ params, context }) => {
    try {
      return await loadPostPageFn({ data: { slug: params.slug, locale: context.locale } })
    } catch {
      throw notFound()
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return privateHead(`${getMessage('en', 'Common.notFound.title') ?? 'Page not found'} — Max Zhang`)
    }
    const { post } = loaderData
    const path = `/posts/${post.slug}`
    return buildSeoHead({
      locale: 'en',
      path,
      title: `${post.title} — Max Zhang`,
      description: post.summary,
      type: 'article',
      keywords: Array.from(new Set([...post.tags, post.category])),
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      author: post.author,
      section: post.category,
      jsonLd: [
        blogPostingJsonLd('en', post),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.posts') ?? 'Notes', path: '/posts' },
          { name: post.title, path },
        ]),
      ],
    })
  },
  component: PostComponent,
  notFoundComponent: NotFoundPage,
})

function PostComponent() {
  const { post, commentCount, related } = Route.useLoaderData()
  const { locale } = Route.useRouteContext()
  return <PostPage post={post} commentCount={commentCount} related={related} locale={locale} />
}
