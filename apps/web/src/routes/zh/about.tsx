import { createFileRoute } from '@tanstack/react-router'
import { AboutPage } from '@/src/features/about'
import { getMessage } from '@/src/i18n/messages'
import { pageSeoHead, personJsonLd, profilePageJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/about')({
  component: AboutPage,
  head: () => {
    const title = getMessage('zh', 'AboutPage.meta.title') ?? 'About — Max Zhang'
    const description = getMessage('zh', 'AboutPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'zh',
      path: '/about',
      namespace: 'AboutPage',
      type: 'profile',
      jsonLd: [profilePageJsonLd('zh', { path: '/about', name: title, description }), personJsonLd('zh')],
    })
  },
})
