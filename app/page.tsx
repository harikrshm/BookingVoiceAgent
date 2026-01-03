import { ChatContainer } from '@/components/chat/ChatContainer'

export default function Home() {
  return (
    <main className="flex flex-col h-screen w-full">
      <div className="border-b bg-background p-4 flex-shrink-0">
        <h1 className="text-2xl font-bold">Voice Booking Agent</h1>
        <p className="text-sm text-muted-foreground">
          Book advisor consultations - General information only, not investment advice
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <ChatContainer />
      </div>
    </main>
  )
}

