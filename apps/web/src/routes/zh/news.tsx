import { createFileRoute } from '@tanstack/react-router'
import { NewsPage, getHomeNewsFn } from '@/src/features/news'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/news')({
  loader: ({ context }) => getHomeNewsFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('zh', 'NewsPage.meta.title') ?? 'AI 资讯 — Max Zhang'
    const description = getMessage('zh', 'NewsPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'zh',
      path: '/news',
      namespace: 'NewsPage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('zh', { path: '/news', name: title, description }),
        breadcrumbJsonLd('zh', [
          { name: getMessage('zh', 'Common.nav.home') ?? '概览', path: '/' },
          { name: getMessage('zh', 'Common.nav.news') ?? 'AI 资讯', path: '/news' },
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
