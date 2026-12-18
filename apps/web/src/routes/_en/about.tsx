import { createFileRoute } from '@tanstack/react-router'
import { AboutPage } from '@/src/features/about'
import { getMessage } from '@/src/i18n/messages'
import { pageSeoHead, personJsonLd, profilePageJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/about')({
  component: AboutPage,
  head: () => {
    const title = getMessage('en', 'AboutPage.meta.title') ?? 'About — Max Zhang'
    const description = getMessage('en', 'AboutPage.meta.description') ?? ''
    return pageSeoHead({
      locale: 'en',
      path: '/about',
      namespace: 'AboutPage',
      type: 'profile',
      jsonLd: [profilePageJsonLd('en', { path: '/about', name: title, description }), personJsonLd('en')],
    })
  },
})
