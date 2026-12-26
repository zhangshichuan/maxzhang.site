import { createFileRoute } from '@tanstack/react-router'
import { loadTasteIndexFn, TasteIndex } from '@/src/features/taste'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/taste/')({
  loader: ({ context }) => loadTasteIndexFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('en', 'TastePage.meta.title') ?? 'Collection — Max Zhang'
    const description = getMessage('en', 'TastePage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'en',
      path: '/taste',
      namespace: 'TastePage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('en', { path: '/taste', name: title, description }),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.taste') ?? 'Collection', path: '/taste' },
        ]),
      ],
    })
  },
  component: TasteIndexComponent,
})

function TasteIndexComponent() {
  const { works, commentCounts } = Route.useLoaderData()
  return <TasteIndex works={works} commentCounts={commentCounts} />
}
