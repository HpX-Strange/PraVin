import type { ChatMessage } from '../../api/types'
import Skeleton from './Skeleton'

type ChatBubbleProps = {
  message: ChatMessage
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[min(100%,552px)] rounded-xl px-3.5 text-sm ${
          isUser
            ? 'bg-brand-tint py-2 leading-5 text-[#1E2A78]'
            : 'border border-border bg-page py-3 leading-[22px] text-ink-2'
        }`}
      >
        {message.text ? (
          <p className="m-0 whitespace-pre-wrap">{message.text}</p>
        ) : (
          <Skeleton className="h-4 w-28 rounded" />
        )}
        {!isUser && message.sources && (
          <p className="mt-2 mb-0 text-xs leading-4 text-muted">
            Sources: {message.sources.join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}
