export type Intent = 'book' | 'reschedule' | 'cancel' | 'check_availability' | 'unknown'

export type Topic = 
  | 'KYC/Onboarding'
  | 'SIP/Mandates'
  | 'Statements/Tax Docs'
  | 'Withdrawals & Timelines'
  | 'Account Changes/Nominee'

export type BookingStatus = 'confirmed' | 'cancelled' | 'rescheduled'

export interface ConversationState {
  intent?: Intent
  topic?: Topic
  preferredDate?: string // ISO date string
  preferredTime?: string // Time string (HH:mm format)
  bookingCode?: string
  userEmail?: string
  currentStep?: ConversationStep
  confirmed?: boolean
}

export type ConversationStep = 
  | 'greeting'
  | 'intent_detection'
  | 'topic_selection'
  | 'date_time_collection'
  | 'slot_selection'
  | 'confirmation'
  | 'email_collection'
  | 'booking_complete'
  | 'reschedule_lookup'
  | 'cancel_lookup'
  | 'availability_check'
  | 'waitlist_offer'
  | 'waitlist_confirmation'
  | 'reschedule_complete'
  | 'cancel_complete'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: Date
}

export interface BookingDetails {
  bookingCode: string
  slotId: string
  topic: Topic
  date: string
  time: string
  userEmail?: string
  meetingUrl?: string
  status: BookingStatus
}

