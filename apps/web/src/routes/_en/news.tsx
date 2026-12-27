import { createFileRoute } from '@tanstack/react-router'
import { NewsPage, getHomeNewsFn } from '@/src/features/news'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/news')({
  loader: ({ context }) => getHomeNewsFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('en', 'NewsPage.meta.title') ?? 'Daily brief — Max Zhang'
    const description = getMessage('en', 'NewsPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'en',
      path: '/news',
      namespace: 'NewsPage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('en', { path: '/news', name: title, description }),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.news') ?? 'AI News', path: '/news' },
        ]),
      ],
    })
  },
  component: NewsRouteComponent,
})

function NewsRouteComponent() {
  const feed = Route.useLoaderData()
  return <NewsPage feed={feed} />
}
