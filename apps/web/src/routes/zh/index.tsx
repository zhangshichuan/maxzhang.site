import { createFileRoute } from '@tanstack/react-router'
import { FingerprintRegistrar } from '@/src/features/engagement'
import { FeaturedNotes, NightHome, getFeaturedPostsFn } from '@/src/features/home'
import { pageSeoHead, personJsonLd, websiteJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/')({
  loader: ({ context }) => getFeaturedPostsFn({ data: { locale: context.locale } }),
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
  const featured = Route.useLoaderData()
  return (
    <>
      <FingerprintRegistrar />
      <NightHome />
      <FeaturedNotes posts={featured} />
    </>
  )
}
