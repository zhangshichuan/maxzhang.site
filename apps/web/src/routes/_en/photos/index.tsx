import { createFileRoute } from '@tanstack/react-router'
import { PhotosIndex } from '@/src/features/photos'
import { listPhotoWorksFn } from '@/src/features/photos/server-functions'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, collectionPageJsonLd, pageSeoHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/photos/')({
  loader: ({ context }) => listPhotoWorksFn({ data: { locale: context.locale } }),
  head: () => {
    const title = getMessage('en', 'PhotosPage.meta.title') ?? 'Photography — Max Zhang'
    const description = getMessage('en', 'PhotosPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'en',
      path: '/photos',
      namespace: 'PhotosPage',
      type: 'website',
      jsonLd: [
        collectionPageJsonLd('en', { path: '/photos', name: title, description }),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.photos') ?? 'Photography', path: '/photos' },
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
