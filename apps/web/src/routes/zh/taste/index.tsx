import { createFileRoute } from '@tanstack/react-router'
import { loadTasteIndexFn, TasteIndex } from '@/src/features/taste'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/taste/')({
  loader: ({ context }) => loadTasteIndexFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('zh', 'TastePage.meta.title') ?? '书影音 — Max Zhang'
    const description = getMessage('zh', 'TastePage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'zh',
      path: '/taste',
      namespace: 'TastePage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('zh', { path: '/taste', name: title, description }),
        breadcrumbJsonLd('zh', [
          { name: getMessage('zh', 'Common.nav.home') ?? '首页', path: '/' },
          { name: getMessage('zh', 'Common.nav.taste') ?? '书影音', path: '/taste' },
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
