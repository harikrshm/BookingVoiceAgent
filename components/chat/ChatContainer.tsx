'use client'

import { useState, useEffect, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'
import { ChatInput } from './ChatInput'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Initialize session ID from localStorage or generate new one
  useEffect(() => {
    const storedSessionId = localStorage.getItem('bookingSessionId')
    if (storedSessionId) {
      console.log('📦 Restored session ID from localStorage:', storedSessionId)
      setSessionId(storedSessionId)
    } else {
      const newSessionId = uuidv4()
      console.log('🆕 Generated new session ID:', newSessionId)
      localStorage.setItem('bookingSessionId', newSessionId)
      setSessionId(newSessionId)
    }
  }, [])

  // Initialize with greeting
  useEffect(() => {
    const greeting: Message = {
      role: 'assistant',
      content: 'Hello! Welcome to the Advisor Booking Service. Please note that this service is for general information only and does not provide investment advice. How can I help you today?',
      timestamp: new Date(),
    }
    console.log('Setting initial greeting message')
    setMessages([greeting])
  }, [])
  
  // Debug: Log messages when they change
  useEffect(() => {
    console.log('Messages updated:', messages.length, messages)
  }, [messages])

  const sendMessage = async (content: string) => {
    const userMessage: Message = {
      role: 'user',
      content,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          stream: false,
          sessionId: sessionId || undefined, // Pass sessionId if we have one
        }),
      })

      const data = await response.json()

      // Store sessionId from response (should match what we sent, but update if different)
      if (data.sessionId) {
        if (data.sessionId !== sessionId) {
          console.log('🔄 Session ID updated:', data.sessionId)
          setSessionId(data.sessionId)
          localStorage.setItem('bookingSessionId', data.sessionId)
        }
      }

      if (data.blocked) {
        // Guardrail response
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.message,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
      } else if (data.message) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.message,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])

        // Log booking code if provided
        if (data.flowResult?.bookingCode) {
          console.log('Booking created with code:', data.flowResult.bookingCode)
        }
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-background">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            Starting conversation...
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble 
                key={`message-${index}`}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
              />
            ))}
          </>
        )}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      <div className="flex-shrink-0">
        <ChatInput onSend={sendMessage} disabled={isLoading} />
      </div>
    </div>
  )
}
