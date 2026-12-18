import { createFileRoute } from '@tanstack/react-router'
import { ChatInterface } from '@/src/features/chat'
import { getMessage } from '@/src/i18n/messages'
import { pageSeoHead, webPageJsonLd } from '@/src/i18n/seo'

export const Route = createFileRoute('/zh/chat')({
  component: ChatComponent,
  head: () => {
    const title = getMessage('zh', 'Chat.meta.title') ?? 'The Long Table — Max Zhang'
    const description = getMessage('zh', 'Chat.meta.description') ?? ''
    return pageSeoHead({
      locale: 'zh',
      path: '/chat',
      namespace: 'Chat',
      type: 'website',
      jsonLd: webPageJsonLd('zh', { path: '/chat', name: title, description }),
    })
  },
})

function ChatComponent() {
  return <ChatInterface />
}
