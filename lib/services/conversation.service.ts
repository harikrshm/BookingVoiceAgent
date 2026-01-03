import { Intent, Topic, ConversationState, ConversationStep, ChatMessage } from '@/types/conversation.types'
import { supabase } from '@/lib/supabase/client'

// In-memory state storage (for server-side sessions)
// In production, consider using Redis or database for persistence
const stateStore = new Map<string, ConversationState>()

export class ConversationService {
  private sessionId?: string
  private state: ConversationState = {}

  /**
   * Initialize service with session ID for state persistence
   */
  initialize(sessionId: string): void {
    this.sessionId = sessionId
    // Load state from store if exists
    if (stateStore.has(sessionId)) {
      this.state = { ...stateStore.get(sessionId)! }
    } else {
      this.state = {}
    }
  }

  /**
   * Detect user intent from message
   */
  detectIntent(message: string): Intent {
    const lowerMessage = message.toLowerCase()
    
    // Reschedule detection
    if (lowerMessage.match(/\b(reschedule|change time|change date|move appointment|different time|postpone)\b/)) {
      return 'reschedule'
    }
    
    // Cancel detection
    if (lowerMessage.match(/\b(cancel|cancel appointment|don't need|remove booking|delete)\b/)) {
      return 'cancel'
    }
    
    // Availability check detection
    if (lowerMessage.match(/\b(available|free slots|what times|show slots|when can i|check availability)\b/)) {
      return 'check_availability'
    }
    
    // Book detection (default if other intents not detected)
    if (lowerMessage.match(/\b(book|schedule|appointment|consultation|meeting|slot|i want to|i need to|can i book)\b/)) {
      return 'book'
    }
    
    return 'unknown'
  }

  /**
   * Extract topic from message
   */
  extractTopic(message: string): Topic | null {
    const lowerMessage = message.toLowerCase()
    
    // Check by number
    if (lowerMessage.includes('1') || lowerMessage.match(/\b(kyc|onboarding)\b/)) {
      return 'KYC/Onboarding'
    }
    if (lowerMessage.includes('2') || lowerMessage.match(/\b(sip|mandates)\b/)) {
      return 'SIP/Mandates'
    }
    if (lowerMessage.includes('3') || lowerMessage.match(/\b(statements|tax docs|tax documents)\b/)) {
      return 'Statements/Tax Docs'
    }
    if (lowerMessage.includes('4') || lowerMessage.match(/\b(withdrawals|timelines)\b/)) {
      return 'Withdrawals & Timelines'
    }
    if (lowerMessage.includes('5') || lowerMessage.match(/\b(account changes|nominee|nominee changes)\b/)) {
      return 'Account Changes/Nominee'
    }
    
    return null
  }

  /**
   * Extract date from message (simplified - LLM will handle complex parsing)
   */
  extractDate(message: string): string | null {
    // This is a simplified version - the LLM will do the actual parsing
    // We'll rely on the LLM to extract and format dates properly
    return null
  }

  /**
   * Extract time from message
   */
  extractTime(message: string): string | null {
    // Simplified - LLM will handle time parsing
    return null
  }

  /**
   * Extract booking code from message
   */
  extractBookingCode(message: string): string | null {
    // Booking codes are 6-8 alphanumeric characters
    const match = message.match(/\b([A-Z0-9]{6,8})\b/i)
    return match ? match[1].toUpperCase() : null
  }

  /**
   * Extract email from message (only at final confirmation step)
   */
  extractEmail(message: string): string | null {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
    const match = message.match(emailRegex)
    return match ? match[0] : null
  }

  /**
   * Update conversation state
   */
  updateState(updates: Partial<ConversationState>): void {
    this.state = { ...this.state, ...updates }
    // Persist state if session ID is set
    if (this.sessionId) {
      stateStore.set(this.sessionId, { ...this.state })
    }
  }

  /**
   * Get current conversation state
   */
  getState(): ConversationState {
    return { ...this.state }
  }

  /**
   * Reset conversation state
   * Called after booking completion or cancellation
   */
  resetState(): void {
    this.state = {}
    // Clear persisted state
    if (this.sessionId) {
      stateStore.delete(this.sessionId)
    }
  }

  /**
   * Reset state after booking completion
   */
  resetAfterBooking(): void {
    // Keep booking code for reference, reset everything else
    const bookingCode = this.state.bookingCode
    this.state = { bookingCode }
    if (this.sessionId) {
      stateStore.set(this.sessionId, { bookingCode })
    }
  }

  /**
   * Reset state after cancellation
   */
  resetAfterCancellation(): void {
    this.resetState()
  }

  /**
   * Save state to persistent storage (for future database integration)
   */
  async saveStateToDatabase(sessionId: string): Promise<void> {
    // Future: Save to database for cross-device persistence
    // For now, state is stored in memory
    // This method is a placeholder for future enhancement
  }

  /**
   * Load state from persistent storage
   */
  async loadStateFromDatabase(sessionId: string): Promise<ConversationState | null> {
    // Future: Load from database
    // For now, return from memory store
    return stateStore.get(sessionId) || null
  }

  /**
   * Check if state has required fields for booking
   */
  canProceedToBooking(): boolean {
    return !!(
      this.state.intent === 'book' &&
      this.state.topic &&
      this.state.preferredDate &&
      this.state.preferredTime &&
      this.state.confirmed
    )
  }

  /**
   * Check if state has required fields for reschedule
   */
  canProceedToReschedule(): boolean {
    return !!(
      this.state.intent === 'reschedule' &&
      this.state.bookingCode &&
      this.state.preferredDate &&
      this.state.preferredTime &&
      this.state.confirmed
    )
  }

  /**
   * Check if state has required fields for cancellation
   */
  canProceedToCancel(): boolean {
    return !!(
      this.state.intent === 'cancel' &&
      this.state.bookingCode &&
      this.state.confirmed
    )
  }

  /**
   * Get current conversation step based on state
   */
  getCurrentStep(): ConversationStep {
    if (!this.state.intent || this.state.intent === 'unknown') {
      return 'intent_detection'
    }

    if (this.state.intent === 'book') {
      if (!this.state.topic) return 'topic_selection'
      if (!this.state.preferredDate || !this.state.preferredTime) return 'date_time_collection'
      if (!this.state.confirmed) return 'confirmation'
      if (!this.state.userEmail) return 'email_collection'
      return 'booking_complete'
    }

    if (this.state.intent === 'reschedule') {
      if (!this.state.bookingCode) return 'reschedule_lookup'
      if (!this.state.preferredDate || !this.state.preferredTime) return 'date_time_collection'
      if (!this.state.confirmed) return 'confirmation'
      return 'booking_complete'
    }

    if (this.state.intent === 'cancel') {
      if (!this.state.bookingCode) return 'cancel_lookup'
      if (!this.state.confirmed) return 'confirmation'
      return 'booking_complete'
    }

    if (this.state.intent === 'check_availability') {
      return 'availability_check'
    }

    return 'greeting'
  }
}

// Singleton instance
export const conversationService = new ConversationService()

