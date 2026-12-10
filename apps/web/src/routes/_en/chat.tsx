import { createFileRoute } from '@tanstack/react-router'
import { ChatInterface } from '@/src/features/chat'
import { pageHead } from '@/src/i18n/messages'

export const Route = createFileRoute('/_en/chat')({
  component: ChatComponent,
  head: () => pageHead('en', 'Chat'),
})

function ChatComponent() {
  return <ChatInterface />
}
