import { createFileRoute } from '@tanstack/react-router'
import { AdminLoginPage } from '@/src/features/photos'
import { getMessage } from '@/src/i18n/messages'
import { privateHead } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/login')({
  head: () => privateHead(`${getMessage('zh', 'AdminPage.title') ?? 'Admin sign-in'} — Max Zhang`),
  component: AdminLoginPage,
})
