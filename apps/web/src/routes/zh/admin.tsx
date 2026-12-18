import { createFileRoute } from '@tanstack/react-router'
import { AdminConsole } from '@/src/features/photos'
import { getMessage } from '@/src/i18n/messages'
import { privateHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/admin')({
  head: () => privateHead(`${getMessage('zh', 'AdminConsole.title') ?? 'Admin'} — Max Zhang`),
  component: AdminConsole,
})
