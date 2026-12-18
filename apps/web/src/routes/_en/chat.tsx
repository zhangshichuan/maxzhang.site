import { createFileRoute } from '@tanstack/react-router'
import { ChatInterface } from '@/src/features/chat'
import { getMessage } from '@/src/i18n/messages'
import { pageSeoHead, webPageJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/_en/chat')({
  component: ChatComponent,
  head: () => {
    const title = getMessage('en', 'Chat.meta.title') ?? 'The Long Table — Max Zhang'
    const description = getMessage('en', 'Chat.meta.description') ?? ''
    return pageSeoHead({
      locale: 'en',
      path: '/chat',
      namespace: 'Chat',
      type: 'website',
      jsonLd: webPageJsonLd('en', { path: '/chat', name: title, description }),
    })
  },
})

function ChatComponent() {
  return <ChatInterface />
}
