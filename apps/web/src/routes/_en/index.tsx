import { createFileRoute } from '@tanstack/react-router'
import { FingerprintRegistrar } from '@/src/features/engagement'
import { FeaturedNotes, HomeCollection, HomeNews, NightHome, getFeaturedPostsFn } from '@/src/features/home'
import { getHomeNewsFn } from '@/src/features/news'
import { getCollectionPreviewFn } from '@/src/features/taste'
import { pageSeoHead, personJsonLd, websiteJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/')({
  loader: ({ context }) => {
    const locale = context.locale
    return Promise.all([
      getFeaturedPostsFn({ data: { locale } }),
      getHomeNewsFn({ data: { locale } }),
      getCollectionPreviewFn({ data: { locale } }),
    ]).then(([posts, feed, collection]) => ({ posts, news: feed.items, collection }))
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
  const { posts, news, collection } = Route.useLoaderData()
  return (
    <>
      <FingerprintRegistrar />
      <div className="ni-home">
        <NightHome index={{ notes: posts.length, news: Math.min(news.length, 5), works: collection.length }} />
        <FeaturedNotes posts={posts} />
        <HomeNews items={news} />
        <HomeCollection items={collection} />
      </div>
    </>
  )
}
