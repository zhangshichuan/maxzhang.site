import { createServerFn } from '@tanstack/react-start'
import type { Locale } from '@/i18n/routing'
import { TASTE_WORKS } from '../data/works'
import { selectCollectionPreview } from '../model'
import { loadTasteIndex, loadTasteWork } from '../queries/taste.server'

export const loadTasteIndexFn = createServerFn({ method: 'GET' })
  .validator((data: { locale: Locale }) => data)
  .handler(async () => loadTasteIndex())

export const loadTasteWorkFn = createServerFn({ method: 'GET' })
  .validator((data: { slug: string; locale: Locale }) => data)
  .handler(async ({ data }) => loadTasteWork(data.slug, data.locale))

export const getCollectionPreviewFn = createServerFn({ method: 'GET' })
  .validator((data: { locale: Locale }) => data)
  .handler(({ data }) => selectCollectionPreview(TASTE_WORKS, data.locale))
