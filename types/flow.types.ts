/**
 * Flow Controller Type Definitions
 * Based on prd-backend-logic-separation.md
 */

import { Intent, Topic, ConversationStep } from './conversation.types'
import { Booking } from './booking.types'
import { AvailableSlot } from './slot.types'

/**
 * Extended conversation state for flow controller
 * Extends the base ConversationState with additional fields needed for flow control
 */
export interface FlowConversationState {
  intent?: Intent
  topic?: Topic
  date?: string // ISO format YYYY-MM-DD (preferredDate renamed to date)
  time?: string // HH:mm format (preferredTime renamed to time)
  email?: string // userEmail renamed to email
  bookingCode?: string
  slotId?: string
  confirmed?: boolean
}

/**
 * Result of intent detection
 */
export interface IntentResult {
  intent: Intent
  confidence: number // 0-1
  method: 'keyword' | 'llm'
  extractedEntities: ExtractedEntities
}

/**
 * Extracted entities from user message
 */
export interface ExtractedEntities {
  topic?: Topic
  date?: string // ISO format YYYY-MM-DD
  time?: string // HH:mm format
  email?: string
  bookingCode?: string
  confirmation?: boolean // true for yes, false for no, undefined if not found
  raw: {
    topic?: string
    date?: string
    time?: string
  }
}

/**
 * Conversation session stored in Supabase
 */
export interface ConversationSession {
  id: string
  sessionId: string
  state: FlowConversationState
  currentStep: ConversationStep
  createdAt: Date
  updatedAt: Date
  expiresAt: Date
}


/**
 * Result from flow controller processing
 */
export interface FlowResult {
  nextStep: ConversationStep
  action?: 'create_booking' | 'reschedule_booking' | 'cancel_booking' | 'check_slots' | 'create_waitlist'
  actionResult?: any
  responseContext: ResponseContext
  updatedState: ConversationSession
}

/**
 * Context passed to LLM for response generation
 */
export interface ResponseContext {
  step: ConversationStep
  intent: Intent
  collectedData: {
    topic?: Topic
    date?: string
    time?: string
    email?: string
    bookingCode?: string
  }
  availableSlots?: AvailableSlot[]
  booking?: Booking
  error?: string
  needsClarification?: string
  previousMessages: string[] // Last 3 messages for context
}

/**
 * Guardrail check result
 */
export interface GuardrailResult {
  passed: boolean
  violation?: 'pii' | 'investment_advice'
  sanitizedMessage?: string // Message with PII removed
  response?: string // Pre-defined warning/refusal response
}

/**
 * Clarification request for ambiguous input
 */
export interface ClarificationRequest {
  type: 'topic' | 'date' | 'time' | 'confirmation' | 'general'
  possibleOptions?: string[]
  askToRepeat: boolean
}

