/**
 * Session Management Service
 * Supabase-backed conversation session storage
 * Based on prd-backend-logic-separation.md FR-4.3
 */

import { supabase } from '@/lib/supabase/client'
import { ConversationStep } from '@/types/conversation.types'
import { FlowConversationState } from '@/types/flow.types'
import { SessionRecord, CreateSessionParams, UpdateSessionParams, SessionQueryResult } from '@/types/session.types'
import { v4 as uuidv4 } from 'uuid'

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return uuidv4()
}

/**
 * Create a new conversation session
 */
export async function createSession(params: CreateSessionParams): Promise<SessionRecord> {
  const { sessionId, initialState = {}, currentStep = 'greeting' } = params
  
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 24) // 24-hour expiry

  const { data, error } = await supabase
    .from('conversation_sessions')
    .insert({
      session_id: sessionId,
      state: initialState,
      current_step: currentStep,
      expires_at: expiresAt.toISOString()
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating session:', error)
    throw new Error(`Failed to create session: ${error.message}`)
  }

  return {
    id: data.id,
    session_id: data.session_id,
    state: data.state as FlowConversationState,
    current_step: data.current_step as ConversationStep,
    created_at: data.created_at,
    updated_at: data.updated_at,
    expires_at: data.expires_at
  }
}

/**
 * Get session by session ID
 */
export async function getSession(sessionId: string): Promise<SessionRecord | null> {
  const { data, error } = await supabase
    .from('conversation_sessions')
    .select('*')
    .eq('session_id', sessionId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned
      console.log('📭 No session found for:', sessionId)
      return null
    }
    console.error('Error fetching session:', error)
    throw new Error(`Failed to fetch session: ${error.message}`)
  }

  // Check if session is expired
  const expiresAt = new Date(data.expires_at)
  if (new Date() > expiresAt) {
    // Session expired, delete it
    console.log('⏰ Session expired, deleting:', sessionId)
    await deleteSession(sessionId)
    return null
  }

  const session = {
    id: data.id,
    session_id: data.session_id,
    state: data.state as FlowConversationState,
    current_step: data.current_step as ConversationStep,
    created_at: data.created_at,
    updated_at: data.updated_at,
    expires_at: data.expires_at
  }
  
  console.log('📖 Retrieved session:', {
    sessionId,
    currentStep: session.current_step,
    state: {
      intent: session.state.intent,
      topic: session.state.topic,
      date: session.state.date,
      time: session.state.time,
      email: session.state.email
    }
  })
  
  return session
}

/**
 * Update session state and/or current step
 */
export async function updateSession(
  sessionId: string,
  params: UpdateSessionParams
): Promise<SessionRecord> {
  const updateData: any = {}
  
  if (params.state !== undefined) {
    // Merge with existing state
    const existingSession = await getSession(sessionId)
    if (existingSession) {
      updateData.state = { ...existingSession.state, ...params.state }
    } else {
      updateData.state = params.state
    }
  }
  
  if (params.currentStep !== undefined) {
    updateData.current_step = params.currentStep
  }

  console.log('💾 Updating session:', {
    sessionId,
    updateData: {
      currentStep: updateData.current_step,
      stateKeys: updateData.state ? Object.keys(updateData.state) : []
    }
  })
  
  const { data, error } = await supabase
    .from('conversation_sessions')
    .update(updateData)
    .eq('session_id', sessionId)
    .select()
    .single()

  if (error) {
    console.error('❌ Error updating session:', error)
    throw new Error(`Failed to update session: ${error.message}`)
  }

  const updated = {
    id: data.id,
    session_id: data.session_id,
    state: data.state as FlowConversationState,
    current_step: data.current_step as ConversationStep,
    created_at: data.created_at,
    updated_at: data.updated_at,
    expires_at: data.expires_at
  }
  
  console.log('✅ Session updated:', {
    sessionId,
    currentStep: updated.current_step,
    state: {
      intent: updated.state.intent,
      topic: updated.state.topic,
      date: updated.state.date,
      time: updated.state.time,
      email: updated.state.email
    }
  })
  
  return updated
}

/**
 * Delete session
 */
export async function deleteSession(sessionId: string): Promise<void> {
  const { error } = await supabase
    .from('conversation_sessions')
    .delete()
    .eq('session_id', sessionId)

  if (error) {
    console.error('Error deleting session:', error)
    throw new Error(`Failed to delete session: ${error.message}`)
  }
}

/**
 * Check if session is expired
 */
export function isSessionExpired(session: SessionRecord): boolean {
  const expiresAt = new Date(session.expires_at)
  return new Date() > expiresAt
}

/**
 * Get or create session (convenience function)
 */
export async function getOrCreateSession(sessionId?: string): Promise<SessionRecord> {
  const id = sessionId || generateSessionId()
  
  let session = await getSession(id)
  
  if (!session) {
    session = await createSession({ sessionId: id })
  }
  
  return session
}

