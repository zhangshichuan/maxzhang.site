import { createServerFn } from '@tanstack/react-start'
import { parseLocaleInput, parseTasteWorkInput } from '@/src/server/validation.server'
import { TASTE_WORKS } from '../data/works'
import { selectCollectionPreview } from '../model'
import { loadTasteIndex, loadTasteWork } from '../queries/taste.server'

export const loadTasteIndexFn = createServerFn({ method: 'GET' })
  .validator(parseLocaleInput)
  .handler(async () => loadTasteIndex())

export const loadTasteWorkFn = createServerFn({ method: 'GET' })
  .validator(parseTasteWorkInput)
  .handler(async ({ data }) => loadTasteWork(data.slug, data.locale))

export const getCollectionPreviewFn = createServerFn({ method: 'GET' })
  .validator(parseLocaleInput)
  .handler(({ data }) => selectCollectionPreview(TASTE_WORKS, data.locale))
