import { createFileRoute } from '@tanstack/react-router'
import { AdminConsole } from '@/src/features/photos'
import { getMessage } from '@/src/i18n/messages'
import { privateHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/admin')({
  head: () => privateHead(`${getMessage('en', 'AdminConsole.title') ?? 'Admin'} — Max Zhang`),
  component: AdminConsole,
})
