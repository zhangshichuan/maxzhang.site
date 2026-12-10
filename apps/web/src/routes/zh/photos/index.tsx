import { createFileRoute } from '@tanstack/react-router'
import { PhotosIndex } from '@/src/features/photos'
import { listPhotoWorksFn } from '@/src/features/photos/server-functions'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/zh/photos/')({
  loader: ({ context }) => listPhotoWorksFn({ data: { locale: context.locale } }),
  head: () => pageHead('zh', 'PhotosPage'),
  component: PhotosIndexComponent,
})

function PhotosIndexComponent() {
  const works = Route.useLoaderData()
  return <PhotosIndex works={works} />
}
