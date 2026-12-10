import { createFileRoute } from '@tanstack/react-router'
import { ChatInterface } from '@/src/features/chat'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/zh/chat')({
  component: ChatComponent,
  head: () => pageHead('zh', 'Chat'),
})

function ChatComponent() {
  return <ChatInterface />
}
