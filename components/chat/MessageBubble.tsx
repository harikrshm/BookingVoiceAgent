import { cn } from '@/lib/utils/cn'

interface MessageBubbleProps {
  role: 'user' | 'assistant'
  content: string
  timestamp?: Date
}

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
  const isUser = role === 'user'

  if (!content) {
    return null
  }

  return (
    <div
      className={cn(
        'flex w-full mb-2',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3 shadow-sm',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground border border-border'
        )}
        style={isUser ? {} : { backgroundColor: '#f5f5f4', color: '#1c1917' }}
      >
        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{content}</p>
        {timestamp && (
          <p className={cn(
            'text-xs mt-2 opacity-70',
            isUser ? 'text-primary-foreground' : 'text-muted-foreground'
          )}>
            {timestamp.toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  )
}

