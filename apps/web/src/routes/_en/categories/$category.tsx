import { createFileRoute, notFound } from '@tanstack/react-router'
import { breadcrumbJsonLd, buildSeoHead, collectionPageJsonLd, itemListJsonLd, privateHead } from '@/src/i18n/seo'
import { getMessage } from '@/src/i18n/messages'
import { CategoryPage } from '@/src/features/posts/components/category-page'
import { categoryDescription, categoryTitle } from '@/src/features/posts/model/categories'
import { loadCategoryPageFn } from '@/src/features/posts/server-functions'
import { NotFoundPage } from '@/src/shared/components'

export const Route = createFileRoute('/_en/categories/$category')({
  loader: async ({ params, context }) => {
    try {
      return await loadCategoryPageFn({ data: { category: params.category, locale: context.locale } })
    } catch {
      throw notFound()
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return privateHead(`${getMessage('en', 'Common.notFound.title') ?? 'Page not found'} — Max Zhang`)
    }
    const { category, posts } = loaderData
    const path = `/categories/${category.slug}`
    const name = categoryTitle(category, 'en')
    const title = `${name} — ${getMessage('en', 'Common.nav.posts') ?? 'Notes'} — Max Zhang`
    const description = categoryDescription(category, 'en')
    return buildSeoHead({
      locale: 'en',
      path,
      title,
      description,
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('en', { path, name: title, description }),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.posts') ?? 'Notes', path: '/posts' },
          { name, path },
        ]),
        itemListJsonLd(
          'en',
          posts.map((post) => ({ name: post.title, path: `/posts/${post.slug}` })),
          name,
        ),
      ],
    })
  },
  component: CategoryRouteComponent,
  notFoundComponent: NotFoundPage,
})

function CategoryRouteComponent() {
  const data = Route.useLoaderData()
  return <CategoryPage category={data.category} posts={data.posts} counts={data.counts} />
}
