import { createFileRoute } from '@tanstack/react-router'
import { FingerprintRegistrar } from '@/src/features/engagement'
import { NightHome } from '@/src/features/home'
import { getHomeNewsFn, NewsFeed } from '@/src/features/news'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/_en/')({
  loader: ({ context }) => getHomeNewsFn({ data: { locale: context.locale } }),
  head: () => pageHead('en', 'HomePage'),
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
