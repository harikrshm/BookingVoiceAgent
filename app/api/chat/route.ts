import { NextRequest } from 'next/server'
import { groq } from '@/lib/groq/client'
import { DEFAULT_MODEL, RETRY_CONFIG } from '@/lib/groq/config'
import { getSystemPromptWithDate } from '@/lib/groq/prompts'
import { processMessage } from '@/lib/services/flow-controller.service'
import { generateSessionId, getOrCreateSession } from '@/lib/services/session.service'
import { formatResponseForTTS } from '@/lib/services/tts-formatter.service'

/**
 * Retry Groq API call with exponential backoff
 */
async function retryGroqCall<T>(
  apiCall: () => Promise<T>,
  retries = RETRY_CONFIG.maxRetries,
  delay = RETRY_CONFIG.initialDelay
): Promise<T> {
  try {
    return await apiCall()
  } catch (error: any) {
    const errorMessage = error?.message || String(error)
    const isRateLimit = errorMessage.includes('rate limit') || 
                       errorMessage.includes('429') || 
                       errorMessage.includes('quota') ||
                       error?.status === 429
    
    if (isRateLimit && retries > 0) {
      console.warn(`Rate limit hit, retrying in ${delay}ms... (${retries} retries left)`)
      await new Promise(resolve => setTimeout(resolve, delay))
      return retryGroqCall(
        apiCall, 
        retries - 1, 
        Math.min(delay * RETRY_CONFIG.backoffMultiplier, RETRY_CONFIG.maxDelay)
      )
    }
    throw error
  }
}

/**
 * Generate LLM prompt from response context
 */
function generateLLMPrompt(context: any): string {
  const basePrompt = getSystemPromptWithDate()
  
  const contextPrompt = `
Current Conversation Context:
- Step: ${context.step}
- Intent: ${context.intent}
- Collected Data:
  ${context.collectedData.topic ? `- Topic: ${context.collectedData.topic} (ALREADY COLLECTED - DO NOT ASK AGAIN)` : '- Topic: NOT COLLECTED'}
  ${context.collectedData.date ? `- Date: ${context.collectedData.date} (ALREADY COLLECTED - DO NOT ASK AGAIN)` : '- Date: NOT COLLECTED'}
  ${context.collectedData.time ? `- Time: ${context.collectedData.time} (ALREADY COLLECTED - DO NOT ASK AGAIN)` : '- Time: NOT COLLECTED'}
  ${context.collectedData.email ? `- Email: ${context.collectedData.email} (ALREADY COLLECTED - DO NOT ASK AGAIN)` : '- Email: NOT COLLECTED'}
  ${context.collectedData.bookingCode ? `- Booking Code: ${context.collectedData.bookingCode} (ALREADY COLLECTED - DO NOT ASK AGAIN)` : '- Booking Code: NOT COLLECTED'}

CRITICAL RULES:
- If data is marked "ALREADY COLLECTED", DO NOT ask for it again
- Only ask for data marked "NOT COLLECTED"
- If all required data is collected, proceed to next step (confirmation or booking)
- Do NOT repeat questions for data already collected

${context.availableSlots && context.availableSlots.length > 0 ? `
Available Slots:
${context.availableSlots.map((slot: any, i: number) => 
  `- Option ${i + 1}: ${slot.date} at ${slot.startTime}`
).join('\n')}
` : ''}

${context.booking ? `
Current Booking:
- Code: ${context.booking.booking_code}
- Date: ${context.booking.date}
- Time: ${context.booking.start_time}
- Topic: ${context.booking.topic}
` : ''}

${context.error ? `Error: ${context.error}` : ''}
${context.needsClarification ? `Needs Clarification: ${context.needsClarification}` : ''}

Generate a natural, conversational response based on this context. 
- Do NOT generate booking codes (they are provided in context)
- Do NOT invent data not in context
- Do NOT ask for data already collected (check Collected Data above)
- Be concise and natural
- Use contractions for natural speech
- No emojis or markdown formatting
`

  return `${basePrompt}\n\n${contextPrompt}`
}

export async function POST(request: NextRequest) {
  try {
    const { messages, stream = true, sessionId } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get or create session
    const currentSessionId = sessionId || generateSessionId()
    
    // Get last user message
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || lastMessage.role !== 'user') {
      return new Response(
        JSON.stringify({ error: 'Last message must be from user' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Extract previous messages for context
    const previousMessages = messages
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => m.content)

    // Process message through flow controller
    const flowResult = await processMessage(
      currentSessionId,
      lastMessage.content,
      previousMessages
    )

    // If guardrails blocked, return early
    if (flowResult.responseContext.error && 
        (flowResult.responseContext.error.includes('PII') || 
         flowResult.responseContext.error.includes('investment advice'))) {
      return new Response(
        JSON.stringify({
          message: flowResult.responseContext.error,
          role: 'assistant',
          blocked: true,
          sessionId: currentSessionId
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Generate LLM prompt from response context
    const llmPrompt = generateLLMPrompt(flowResult.responseContext)
    
    // Prepare messages for LLM (last 3 for context)
    const conversationMessages = [
      {
        role: 'system' as const,
        content: llmPrompt,
      },
      ...previousMessages.slice(-3).map((content, idx) => {
        const role: 'user' | 'assistant' = idx % 2 === 0 ? 'user' : 'assistant'
        return { role, content }
      }),
      {
        role: 'user' as const,
        content: lastMessage.content
      }
    ]

    if (stream) {
      // Streaming response with retry logic
      const completion = await retryGroqCall(() => groq.chat.completions.create({
        messages: conversationMessages,
        model: DEFAULT_MODEL,
        temperature: 0.7,
        max_tokens: 500, // Reduced for more concise responses
        stream: true,
      }))

      // Create a ReadableStream for streaming
      const encoder = new TextEncoder()
      let fullResponse = ''
      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            for await (const chunk of completion) {
              const content = chunk.choices[0]?.delta?.content || ''
              if (content) {
                fullResponse += content
                // Format incrementally for TTS (basic cleanup)
                const formatted = formatResponseForTTS(content)
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: formatted })}\n\n`))
              }
            }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ 
              sessionId: currentSessionId,
              flowResult: {
                nextStep: flowResult.nextStep,
                action: flowResult.action
              }
            })}\n\n`))
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
            controller.close()
          } catch (error) {
            console.error('Streaming error:', error)
            controller.error(error)
          }
        },
      })

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      })
    } else {
      // Non-streaming response with retry logic
      const completion = await retryGroqCall(() => groq.chat.completions.create({
        messages: conversationMessages,
        model: DEFAULT_MODEL,
        temperature: 0.7,
        max_tokens: 500, // Reduced for more concise responses
        stream: false,
      }))

      let responseMessage = completion.choices[0]?.message?.content

      if (!responseMessage) {
        return new Response(
          JSON.stringify({ error: 'No response from AI' }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        )
      }

      // Format response for TTS (voice-optimized)
      responseMessage = formatResponseForTTS(responseMessage)

      return new Response(
        JSON.stringify({
          message: responseMessage,
          role: 'assistant',
          sessionId: currentSessionId,
          flowResult: {
            nextStep: flowResult.nextStep,
            action: flowResult.action,
            bookingCode: flowResult.actionResult?.booking_code
          }
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }
  } catch (error) {
    console.error('Chat API error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const errorDetails = error instanceof Error ? {
      message: error.message,
      stack: error.stack,
      name: error.name
    } : { error }
    
    // Check if it's a rate limit error
    if (errorMessage.includes('rate limit') || errorMessage.includes('429') || errorMessage.includes('quota')) {
      console.error('Rate limit error detected:', errorDetails)
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded. Please try again in a moment.',
          details: process.env.NODE_ENV === 'development' ? errorDetails : undefined
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }
    
    return new Response(
      JSON.stringify({ 
        error: 'Failed to process chat request',
        details: process.env.NODE_ENV === 'development' ? errorDetails : undefined
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

