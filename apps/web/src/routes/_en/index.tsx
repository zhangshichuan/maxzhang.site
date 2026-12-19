import { createFileRoute } from '@tanstack/react-router'
import { FingerprintRegistrar } from '@/src/features/engagement'
import { FeaturedNotes, NightHome, getFeaturedPostsFn } from '@/src/features/home'
import { getHomeNewsFn, NewsFeed } from '@/src/features/news'
import { pageSeoHead, personJsonLd, websiteJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/')({
  loader: async ({ context }) => {
    const [news, featured] = await Promise.all([
      getHomeNewsFn({ data: { locale: context.locale } }),
      getFeaturedPostsFn({ data: { locale: context.locale } }),
    ])
    return { news, featured }
  },
  head: () =>
    pageSeoHead({
      locale: 'en',
      path: '/',
      namespace: 'HomePage',
      type: 'website',
      jsonLd: [websiteJsonLd('en'), personJsonLd('en')],
    }),
  component: HomeComponent,
})

function HomeComponent() {
  const { news, featured } = Route.useLoaderData()
  return (
    <>
      <FingerprintRegistrar />
      <NightHome />
      <FeaturedNotes posts={featured} />
      <NewsFeed feed={news} index="03" />
    </>
  )
}
