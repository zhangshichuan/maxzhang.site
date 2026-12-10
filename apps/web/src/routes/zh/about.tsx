import { createFileRoute } from '@tanstack/react-router'
import { AboutPage } from '@/src/features/about'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/zh/about')({
  component: AboutPage,
  head: () => pageHead('zh', 'AboutPage'),
})
