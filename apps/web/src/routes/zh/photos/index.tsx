import { createFileRoute } from '@tanstack/react-router'
import { PhotosIndex } from '@/src/features/photos'
import { listPhotoWorksFn } from '@/src/features/photos/server-functions'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/photos/')({
  loader: ({ context }) => listPhotoWorksFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('zh', 'PhotosPage.meta.title') ?? 'Photography — Max Zhang'
    const description = getMessage('zh', 'PhotosPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'zh',
      path: '/photos',
      namespace: 'PhotosPage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('zh', { path: '/photos', name: title, description }),
        breadcrumbJsonLd('zh', [
          { name: getMessage('zh', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('zh', 'Common.nav.photos') ?? 'Photography', path: '/photos' },
        ]),
      ],
    })
  },
  component: PhotosIndexComponent,
})

function PhotosIndexComponent() {
  const works = Route.useLoaderData()
  return <PhotosIndex works={works} />
}
