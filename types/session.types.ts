/**
 * Session Management Type Definitions
 * Based on prd-backend-logic-separation.md
 */

import { ConversationStep } from './conversation.types'
import { FlowConversationState } from './flow.types'

/**
 * Voice-specific session state extensions
 */
export interface VoiceSessionState extends FlowConversationState {
  retryCount?: number
  lastClarificationField?: string
  chunkedResponseQueue?: string[]
}

/**
 * Session stored in Supabase conversation_sessions table
 */
export interface SessionRecord {
  id: string
  session_id: string
  state: FlowConversationState // JSONB in database
  current_step: ConversationStep
  created_at: string // ISO timestamp
  updated_at: string // ISO timestamp
  expires_at: string // ISO timestamp
}

/**
 * Session creation parameters
 */
export interface CreateSessionParams {
  sessionId: string
  initialState?: Partial<FlowConversationState>
  currentStep?: ConversationStep
}

/**
 * Session update parameters
 */
export interface UpdateSessionParams {
  state?: Partial<FlowConversationState>
  currentStep?: ConversationStep
}

/**
 * Session query result
 */
export interface SessionQueryResult {
  session: SessionRecord | null
  error?: string
}

