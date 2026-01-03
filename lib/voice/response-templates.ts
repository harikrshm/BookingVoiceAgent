/**
 * Voice-Optimized Response Templates
 * Based on prd-voice-agent-text-interface.md FR-4.7
 */

import { Topic } from '@/types/conversation.types'
import { formatDateForTTS, formatTimeForTTS, formatBookingCodeForTTS } from '@/lib/services/tts-formatter.service'

/**
 * Greeting template
 */
export function getGreetingTemplate(): string {
  return `Hello! Welcome to the Advisor Booking Service. 
Just so you know, this is for general information only, not investment advice.
How can I help you today? You can book a new appointment, reschedule, or cancel an existing one.`
}

/**
 * Topic selection template
 */
export function getTopicSelectionTemplate(): string {
  return `Great! I can help you book an appointment. 
We have five topics available.
Number one: K Y C and Onboarding.
Number two: S I P and Mandates.
Number three: Statements and Tax Documents.
Number four: Withdrawals and Timelines.
Number five: Account Changes and Nominee updates.
Which topic would you like to discuss?`
}

/**
 * Date/time request template
 */
export function getDateTimeRequestTemplate(topic?: Topic): string {
  const topicText = topic ? `Perfect, you've selected ${topic}. ` : ''
  return `${topicText}When would you like to schedule your appointment?
You can say something like 'tomorrow at two p m' or 'next Monday morning'.`
}

/**
 * Slot confirmation template
 */
export function getSlotConfirmationTemplate(
  date: string,
  preferredTime: string,
  alternatives?: string[]
): string {
  const dateText = formatDateForTTS(date)
  const timeText = formatTimeForTTS(preferredTime)
  
  let response = `I found an available slot for ${dateText} at ${timeText}.`
  
  if (alternatives && alternatives.length > 0) {
    const altTexts = alternatives.map(alt => formatTimeForTTS(alt))
    response += ` I also have alternatives at ${altTexts.join(' and ')}.`
  }
  
  response += ` Would you like to go with ${timeText}, or would you prefer one of the alternatives?`
  
  return response
}

/**
 * Email request template
 */
export function getEmailRequestTemplate(): string {
  return `Wonderful! Your appointment is almost ready.
I just need your email address to send you the confirmation.
Please spell it out or say it slowly.`
}

/**
 * Booking confirmation template
 */
export function getBookingConfirmationTemplate(
  bookingCode: string,
  date: string,
  time: string
): string {
  const codeText = formatBookingCodeForTTS(bookingCode)
  const dateText = formatDateForTTS(date)
  const timeText = formatTimeForTTS(time)
  
  return `Your booking is confirmed!
Your booking code is ${codeText}.
Let me repeat that: ${codeText}.
Your appointment is on ${dateText} at ${timeText}.
I'll send the details to your email.
Is there anything else I can help you with?`
}

/**
 * Clarification request template
 */
export function getClarificationTemplate(options: string[]): string {
  if (options.length === 2) {
    return `I didn't quite catch that. Did you say ${options[0]} or ${options[1]}?`
  } else if (options.length > 2) {
    const lastOption = options.pop()
    return `Just to make sure, did you say ${options.join(', ')}, or ${lastOption}?`
  }
  return `I didn't quite catch that. Could you say that again?`
}

/**
 * Error/retry template
 */
export function getErrorTemplate(error: string, suggestion?: string): string {
  if (suggestion) {
    return `I'm having trouble ${error}. Could you ${suggestion}?`
  }
  return `Sorry, I didn't catch that. Could you say it again?`
}

/**
 * Retry limit reached template
 */
export function getRetryLimitTemplate(): string {
  return `I'm having trouble understanding. Would you like to try a different way or start over?`
}

