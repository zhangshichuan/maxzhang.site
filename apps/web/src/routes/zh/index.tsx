import { createFileRoute } from '@tanstack/react-router'
import { FingerprintRegistrar } from '@/src/features/engagement'
import { NightHome } from '@/src/features/home'
import { getHomeNewsFn, NewsFeed } from '@/src/features/news'
import { pageSeoHead, personJsonLd, websiteJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/')({
  loader: ({ context }) => getHomeNewsFn({ data: { locale: context.locale } }),
  head: () =>
    pageSeoHead({
      locale: 'zh',
      path: '/',
      namespace: 'HomePage',
      type: 'website',
      jsonLd: [websiteJsonLd('zh'), personJsonLd('zh')],
    }),
  component: HomeComponent,
})

function HomeComponent() {
  const news = Route.useLoaderData()
  return (
    <>
      <FingerprintRegistrar />
      <NightHome />
      <NewsFeed feed={news} />
    </>
  )
}
