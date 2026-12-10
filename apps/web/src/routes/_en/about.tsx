import { createFileRoute } from '@tanstack/react-router'
import { AboutPage } from '@/src/features/about'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/_en/about')({
  component: AboutPage,
  head: () => pageHead('en', 'AboutPage'),
})
