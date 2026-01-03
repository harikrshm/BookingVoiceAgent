/**
 * Flow Controller Service
 * Orchestrates conversation flow, step transitions, and actions
 * Based on prd-backend-logic-separation.md FR-4.4
 */

import { ConversationStep, Intent, Topic } from '@/types/conversation.types'
import { FlowResult, ResponseContext, FlowConversationState, GuardrailResult, ClarificationRequest } from '@/types/flow.types'
import { AvailableSlot } from '@/types/booking.types'
import { Booking } from '@/types/booking.types'
import { detectIntent } from './intent-detection.service'
import { extractEntities } from './entity-extraction.service'
import { checkGuardrails } from './guardrails.service'
import { getSession, updateSession, getOrCreateSession } from './session.service'
import { getPreferredAndAlternatives } from './slot.service'
import { createBooking, getBookingByCode, rescheduleBooking, cancelBooking } from './booking.service'

/**
 * Similar-sounding word mappings for STT errors
 */
const SIMILAR_WORDS: Record<string, string[]> = {
  'two': ['to', 'too'],
  'for': ['four'],
  'sip': ['slip', 'ship'],
  'kyc': ['k y c', 'k y see'],
  'nominee': ['nominee', 'nominee change']
}

/**
 * Positive confirmation responses
 */
const POSITIVE_RESPONSES = ['yes', 'yeah', 'yep', 'sure', 'correct', 'right', 'okay', 'ok', 'confirm', 'proceed', 'y']

/**
 * Negative responses
 */
const NEGATIVE_RESPONSES = ['no', 'nope', 'nah', 'cancel', 'stop', 'wait', 'hold on', 'not yet', 'n', 'incorrect', 'wrong']

/**
 * Step requirements: what data is needed to enter/exit each step
 */
const STEP_REQUIREMENTS: Record<ConversationStep, {
  enter: (keyof FlowConversationState)[]
  exit: (keyof FlowConversationState)[]
}> = {
  greeting: { enter: [], exit: [] },
  intent_detection: { enter: [], exit: ['intent'] },
  topic_selection: { enter: ['intent'], exit: ['topic'] },
  date_time_collection: { enter: ['topic'], exit: ['date', 'time'] },
  slot_selection: { enter: ['date', 'time'], exit: ['slotId'] },
  confirmation: { enter: ['slotId'], exit: ['confirmed'] },
  email_collection: { enter: ['confirmed'], exit: ['email'] },
  booking_complete: { enter: ['email'], exit: ['bookingCode'] },
  reschedule_lookup: { enter: ['intent'], exit: ['bookingCode'] },
  cancel_lookup: { enter: ['intent'], exit: ['bookingCode'] },
  availability_check: { enter: ['intent'], exit: [] },
  waitlist_offer: { enter: [], exit: [] },
  waitlist_confirmation: { enter: [], exit: [] },
  reschedule_complete: { enter: [], exit: [] },
  cancel_complete: { enter: [], exit: [] }
}

/**
 * Valid step transitions
 */
const STEP_TRANSITIONS: Record<ConversationStep, ConversationStep[]> = {
  greeting: ['intent_detection'],
  intent_detection: ['topic_selection', 'reschedule_lookup', 'cancel_lookup', 'availability_check'],
  topic_selection: ['date_time_collection'],
  date_time_collection: ['slot_selection', 'waitlist_offer'],
  slot_selection: ['confirmation', 'waitlist_offer'],
  confirmation: ['email_collection'],
  email_collection: ['booking_complete'],
  booking_complete: ['greeting'],
  reschedule_lookup: ['date_time_collection'],
  cancel_lookup: ['cancel_complete'],
  availability_check: ['greeting'],
  waitlist_offer: ['waitlist_confirmation'],
  waitlist_confirmation: ['greeting'],
  reschedule_complete: ['greeting'],
  cancel_complete: ['greeting']
}

/**
 * Check guardrails and return result
 */
function checkGuardrailsFirst(
  message: string,
  currentStep: ConversationStep,
  previousAiMessage: string = ''
): GuardrailResult {
  const guardrailCheck = checkGuardrails(message, currentStep, previousAiMessage)
  
  if (guardrailCheck.blocked) {
    return {
      passed: false,
      violation: guardrailCheck.reason === 'pii' ? 'pii' : 'investment_advice',
      sanitizedMessage: guardrailCheck.sanitizedMessage,
      response: guardrailCheck.response
    }
  }
  
  return { passed: true }
}

/**
 * Validate step transition
 */
function canTransition(currentStep: ConversationStep, nextStep: ConversationStep): boolean {
  return STEP_TRANSITIONS[currentStep]?.includes(nextStep) || false
}

/**
 * Check if step requirements are met
 */
function hasRequiredData(
  state: FlowConversationState,
  requirements: (keyof FlowConversationState)[]
): boolean {
  return requirements.every(key => state[key] !== undefined)
}

/**
 * Determine next step based on current step and state
 */
function determineNextStep(
  currentStep: ConversationStep,
  intent: Intent,
  state: FlowConversationState,
  entities: any
): ConversationStep {
  switch (currentStep) {
    case 'greeting':
      return 'intent_detection'
    
    case 'intent_detection':
      if (intent === 'book') return 'topic_selection'
      if (intent === 'reschedule') return 'reschedule_lookup'
      if (intent === 'cancel') return 'cancel_lookup'
      if (intent === 'check_availability') return 'availability_check'
      return 'intent_detection' // Stay if unknown
    
    case 'topic_selection':
      // Only stay here if we don't have topic yet
      if (state.topic) {
        console.log('✅ Topic already collected, moving to date_time_collection')
        return 'date_time_collection'
      }
      return 'topic_selection'
    
    case 'date_time_collection':
      // Only stay here if we don't have both date and time
      if (state.date && state.time) {
        console.log('✅ Date and time already collected, moving to slot_selection')
        return 'slot_selection'
      }
      // If we have date but not time, or time but not date, stay here
      return 'date_time_collection'
    
    case 'slot_selection':
      // If user confirmed and we have slotId, move to confirmation
      if (entities.confirmation === true && state.slotId) {
        console.log('✅ Slot confirmed, moving to confirmation step')
        return 'confirmation'
      }
      // If user wants different time, go back
      if (entities.confirmation === false) {
        console.log('🔄 User wants different time, going back to date_time_collection')
        return 'date_time_collection'
      }
      // If we have slotId but no confirmation yet, stay here to get confirmation
      // If we don't have slotId yet, stay here to select slot
      return 'slot_selection'
    
    case 'confirmation':
      // If user confirmed, move to email collection
      if (entities.confirmation === true) {
        console.log('✅ Booking confirmed, moving to email_collection')
        return 'email_collection'
      }
      // If user wants to change, go back to slot selection
      if (entities.confirmation === false) {
        console.log('🔄 User wants to change, going back to slot_selection')
        return 'slot_selection'
      }
      // Stay here to get confirmation
      return 'confirmation'
    
    case 'email_collection':
      // Only stay here if we don't have email yet
      if (state.email) {
        console.log('✅ Email already collected, moving to booking_complete')
        return 'booking_complete'
      }
      return 'email_collection'
    
    case 'reschedule_lookup':
      if (state.bookingCode) return 'date_time_collection'
      return 'reschedule_lookup'
    
    case 'cancel_lookup':
      if (state.bookingCode) return 'cancel_complete'
      return 'cancel_lookup'
    
    default:
      return currentStep
  }
}

/**
 * Handle booking flow actions
 */
async function handleBookingActions(
  step: ConversationStep,
  state: FlowConversationState,
  entities: any,
  currentStep?: ConversationStep
): Promise<{ action?: string; actionResult?: any }> {
  // Check slots when transitioning TO slot_selection (have date/time but no slotId yet)
  if (step === 'slot_selection' && state.date && state.time) {
    // Only check if we don't have a slotId yet OR if user wants alternatives
    if (!state.slotId || entities.confirmation === false) {
      try {
        const slots = await getPreferredAndAlternatives(state.date, state.time)
        // Auto-select preferred slot if available and user hasn't selected one
        if (!state.slotId && slots.preferred) {
          state.slotId = slots.preferred.slotId
        }
        return {
          action: 'check_slots',
          actionResult: slots
        }
      } catch (error) {
        console.error('Error checking slots:', error)
        return { actionResult: { error: 'Failed to check slot availability' } }
      }
    }
  }

  // Create booking when transitioning TO booking_complete (have all required data)
  if (step === 'booking_complete' && state.slotId && state.topic && state.email) {
    // Create booking
    try {
      const booking = await createBooking({
        slotId: state.slotId,
        topic: state.topic,
        userEmail: state.email,
        meetingUrl: process.env.MEETING_URL_BASE || 'https://meet.google.com/xfq-eokw-ggs'
      })
      return {
        action: 'create_booking',
        actionResult: booking
      }
    } catch (error) {
      console.error('Error creating booking:', error)
      return { actionResult: { error: 'Failed to create booking' } }
    }
  }

  return {}
}

/**
 * Handle reschedule flow actions
 */
async function handleRescheduleActions(
  step: ConversationStep,
  state: FlowConversationState,
  entities: any
): Promise<{ action?: string; actionResult?: any }> {
  if (step === 'reschedule_lookup' && state.bookingCode) {
    // Fetch existing booking
    try {
      const booking = await getBookingByCode(state.bookingCode)
      if (!booking) {
        return { actionResult: { error: 'Booking not found' } }
      }
      return {
        action: 'check_slots',
        actionResult: { booking }
      }
    } catch (error) {
      console.error('Error fetching booking:', error)
      return { actionResult: { error: 'Failed to fetch booking' } }
    }
  }

  if (step === 'reschedule_complete' && state.bookingCode && state.slotId) {
    // Reschedule booking
    try {
      const booking = await rescheduleBooking(state.bookingCode, state.slotId)
      return {
        action: 'reschedule_booking',
        actionResult: booking
      }
    } catch (error) {
      console.error('Error rescheduling:', error)
      return { actionResult: { error: 'Failed to reschedule booking' } }
    }
  }

  return {}
}

/**
 * Handle cancel flow actions
 */
async function handleCancelActions(
  step: ConversationStep,
  state: FlowConversationState,
  entities: any
): Promise<{ action?: string; actionResult?: any }> {
  if (step === 'cancel_lookup' && state.bookingCode) {
    // Fetch existing booking
    try {
      const booking = await getBookingByCode(state.bookingCode)
      if (!booking) {
        return { actionResult: { error: 'Booking not found' } }
      }
      return {
        action: 'cancel_booking',
        actionResult: { booking }
      }
    } catch (error) {
      console.error('Error fetching booking:', error)
      return { actionResult: { error: 'Failed to fetch booking' } }
    }
  }

  if (step === 'cancel_complete' && state.bookingCode && entities.confirmation === true) {
    // Cancel booking
    try {
      const booking = await cancelBooking(state.bookingCode)
      return {
        action: 'cancel_booking',
        actionResult: booking
      }
    } catch (error) {
      console.error('Error cancelling:', error)
      return { actionResult: { error: 'Failed to cancel booking' } }
    }
  }

  return {}
}

/**
 * Generate clarification request for ambiguous input
 */
function generateClarificationRequest(
  field: 'topic' | 'date' | 'time' | 'confirmation' | 'general',
  possibleOptions?: string[]
): ClarificationRequest {
  return {
    type: field,
    possibleOptions,
    askToRepeat: !possibleOptions || possibleOptions.length === 0
  }
}

/**
 * Check if input needs clarification based on retry count and ambiguity
 */
function needsClarification(
  step: ConversationStep,
  entities: any,
  state: FlowConversationState,
  retryCount: number = 0
): ClarificationRequest | null {
  // Max 3 retries
  if (retryCount >= 3) {
    return generateClarificationRequest('general')
  }

  // Check for ambiguous topic
  if (step === 'topic_selection' && !entities.topic && !state.topic) {
    return generateClarificationRequest('topic', [
      'K Y C',
      'S I P',
      'Statements',
      'Withdrawals',
      'Account Changes'
    ])
  }

  // Check for ambiguous date
  if (step === 'date_time_collection' && !entities.date && !state.date) {
    return generateClarificationRequest('date')
  }

  // Check for ambiguous time
  if (step === 'date_time_collection' && !entities.time && !state.time && state.date) {
    return generateClarificationRequest('time')
  }

  return null
}

/**
 * Normalize confirmation response
 */
function normalizeConfirmation(message: string): boolean | null {
  const lowerMessage = message.toLowerCase()
  
  for (const positive of POSITIVE_RESPONSES) {
    if (lowerMessage.includes(positive)) {
      return true
    }
  }
  
  for (const negative of NEGATIVE_RESPONSES) {
    if (lowerMessage.includes(negative)) {
      return false
    }
  }
  
  return null
}

/**
 * Generate response context for LLM
 */
function generateResponseContext(
  step: ConversationStep,
  intent: Intent,
  state: FlowConversationState,
  actionResult: any,
  previousMessages: string[],
  clarificationRequest?: ClarificationRequest
): ResponseContext {
  const context: ResponseContext = {
    step,
    intent,
    collectedData: {
      topic: state.topic,
      date: state.date,
      time: state.time,
      email: state.email,
      bookingCode: state.bookingCode
    },
    previousMessages: previousMessages.slice(-3) // Last 3 messages
  }

  // Add slots if available
  if (actionResult?.preferred || actionResult?.alternatives) {
    context.availableSlots = [
      ...(actionResult.preferred ? [actionResult.preferred] : []),
      ...(actionResult.alternatives || [])
    ]
  }

  // Add booking if available
  if (actionResult?.booking) {
    context.booking = actionResult.booking
    // Also update collectedData with booking code if available
    if (actionResult.booking.booking_code) {
      context.collectedData.bookingCode = actionResult.booking.booking_code
    }
  }
  
  // Ensure booking code from state is included if available (highest priority)
  if (state.bookingCode) {
    context.collectedData.bookingCode = state.bookingCode
    console.log('📝 Booking code added to response context:', state.bookingCode)
  }

  // Add error if any
  if (actionResult?.error) {
    context.error = actionResult.error
  }

  // Add clarification request
  if (clarificationRequest) {
    if (clarificationRequest.possibleOptions) {
      context.needsClarification = `Did you say ${clarificationRequest.possibleOptions.join(' or ')}?`
    } else {
      context.needsClarification = 'Could you say that again?'
    }
  }

  return context
}

/**
 * Main flow controller entry point
 * Processes a user message and returns flow result
 */
export async function processMessage(
  sessionId: string,
  message: string,
  previousMessages: string[] = []
): Promise<FlowResult> {
  console.log('Flow controller processing message:', { sessionId, message })

  // Get or create session
  let session = await getOrCreateSession(sessionId)
  const currentStep = session.current_step
  let state = session.state

  // Step 1: Check guardrails FIRST
  const previousAiMessage = previousMessages.filter(m => m.includes('assistant')).pop() || ''
  const guardrailResult = checkGuardrailsFirst(message, currentStep, previousAiMessage)
  if (!guardrailResult.passed) {
    return {
      nextStep: currentStep,
      responseContext: {
        step: currentStep,
        intent: state.intent || 'unknown',
        collectedData: {},
        error: guardrailResult.response,
        previousMessages: previousMessages.slice(-3)
      },
      updatedState: session
    }
  }

  // Step 2: Detect intent (if not already set)
  let intent = state.intent
  if (!intent || currentStep === 'greeting' || currentStep === 'intent_detection') {
    const intentResult = await detectIntent(message)
    intent = intentResult.intent
    state.intent = intent
  }

  // Step 3: Extract entities
  const entities = extractEntities(message)
  
  // Step 3a: Normalize confirmation if present
  if (entities.confirmation === undefined) {
    const normalized = normalizeConfirmation(message)
    if (normalized !== null) {
      entities.confirmation = normalized
    }
  }
  
  // Step 4: Get retry count from session state
  const retryCount = (state.retryCount as number) || 0
  const clarificationRequest = needsClarification(currentStep, entities, state, retryCount)
  
  // Step 5: Update state with extracted entities (create new state object to avoid mutation issues)
  let updatedState = { ...state }
  let newRetryCount = retryCount
  let lastClarificationField = state.lastClarificationField
  
  if (entities.topic && !updatedState.topic) {
    updatedState.topic = entities.topic
    newRetryCount = 0
    lastClarificationField = undefined
    console.log('✅ Topic extracted:', entities.topic)
  }
  if (entities.date && !updatedState.date) {
    updatedState.date = entities.date
    newRetryCount = 0
    lastClarificationField = undefined
    console.log('✅ Date extracted:', entities.date)
  }
  if (entities.time && !updatedState.time) {
    updatedState.time = entities.time
    newRetryCount = 0
    lastClarificationField = undefined
    console.log('✅ Time extracted:', entities.time)
  }
  if (entities.email && !updatedState.email) {
    updatedState.email = entities.email
    console.log('✅ Email extracted:', entities.email)
  }
  if (entities.bookingCode && !updatedState.bookingCode) {
    updatedState.bookingCode = entities.bookingCode
    console.log('✅ Booking code extracted:', entities.bookingCode)
  }
  if (entities.confirmation !== undefined) {
    updatedState.confirmed = entities.confirmation
  }
  
  // Increment retry count if clarification needed
  if (clarificationRequest && !entities.topic && !entities.date && !entities.time) {
    newRetryCount = retryCount + 1
    lastClarificationField = clarificationRequest.type
    console.log('⚠️ Clarification needed, retry count:', newRetryCount)
  }
  
  // Update retry tracking in state
  updatedState.retryCount = newRetryCount
  if (lastClarificationField) {
    updatedState.lastClarificationField = lastClarificationField
  } else {
    delete updatedState.lastClarificationField
  }
  
  // Update local state reference
  state = updatedState

  // Step 5: Determine next step
  let nextStep = determineNextStep(currentStep, intent, state, entities)

  // Step 6: Execute step-specific actions
  let actionResult: any = {}
  let action: string | undefined
  
  if (intent === 'book') {
    const result = await handleBookingActions(nextStep, state, entities, currentStep)
    action = result.action
    actionResult = result.actionResult || {}
    
    if (action === 'create_booking') {
      // Extract booking code from actionResult (which is the Booking object)
      const bookingCode = actionResult?.booking_code || actionResult?.booking?.booking_code
      if (bookingCode) {
        state.bookingCode = bookingCode
        console.log('✅ Booking code stored in state:', bookingCode)
      } else {
        console.error('⚠️ Booking created but no booking_code found in result:', actionResult)
      }
      // Booking already created, stay at booking_complete
    }
    
    if (action === 'check_slots') {
      // If no slots available, offer waitlist
      if (!actionResult.preferred && !actionResult.alternatives?.length) {
        nextStep = 'waitlist_offer'
      }
    }
  } else if (intent === 'reschedule') {
    const result = await handleRescheduleActions(nextStep, state, entities)
    action = result.action
    actionResult = result.actionResult || {}
    
    if (action === 'reschedule_booking') {
      nextStep = 'reschedule_complete'
    }
  } else if (intent === 'cancel') {
    const result = await handleCancelActions(nextStep, state, entities)
    action = result.action
    actionResult = result.actionResult || {}
    
    if (action === 'cancel_booking' && entities.confirmation === true) {
      nextStep = 'cancel_complete'
    }
  } else if (intent === 'check_availability') {
    if (state.date) {
      const result = await handleBookingActions('slot_selection', state, entities)
      action = result.action
      actionResult = result.actionResult || {}
    }
  }

  // Step 7: Update session (state already includes retry tracking)
  console.log('💾 Saving state to session:', {
    sessionId,
    state: {
      intent: state.intent,
      topic: state.topic,
      date: state.date,
      time: state.time,
      email: state.email,
      bookingCode: state.bookingCode,
      retryCount: state.retryCount
    },
    currentStep,
    nextStep
  })
  
  session = await updateSession(sessionId, {
    state: state, // State already includes all updates including retryCount
    currentStep: nextStep
  })
  
  console.log('✅ Session updated successfully')

  // Step 8: Generate response context
  const responseContext = generateResponseContext(
    nextStep,
    intent,
    state,
    actionResult,
    previousMessages,
    clarificationRequest || undefined
  )

  return {
    nextStep,
    action,
    actionResult,
    responseContext,
    updatedState: session
  }
}

