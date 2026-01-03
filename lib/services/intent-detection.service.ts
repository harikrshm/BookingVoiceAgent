/**
 * Intent Detection Service
 * Hybrid approach: keyword matching first, LLM fallback for ambiguous inputs
 * Based on prd-backend-logic-separation.md FR-4.1
 */

import { Intent } from '@/types/conversation.types'
import { IntentResult, ExtractedEntities } from '@/types/flow.types'
import { groq } from '@/lib/groq/client'

/**
 * Keyword maps for each intent
 */
const INTENT_KEYWORDS: Record<Intent, string[]> = {
  book: ['book', 'schedule', 'appointment', 'meeting', 'advisor', 'slot', 'booking', 'reserve', 'set up'],
  reschedule: ['reschedule', 'change', 'move', 'different time', 'different date', 'postpone', 'shift', 'modify'],
  cancel: ['cancel', 'delete', 'remove', 'stop', 'abort', 'call off', 'withdraw'],
  check_availability: ['available', 'free', 'open', 'slots', 'when', 'what times', 'availability', 'check'],
  unknown: []
}

/**
 * Detect intent using keyword matching
 * Returns intent with confidence score (0-1)
 */
export function detectIntentByKeywords(message: string): { intent: Intent; confidence: number } {
  const lowerMessage = message.toLowerCase()
  const scores: Record<Intent, number> = {
    book: 0,
    reschedule: 0,
    cancel: 0,
    check_availability: 0,
    unknown: 0
  }

  // Count keyword matches for each intent
  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (intent === 'unknown') continue
    
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        scores[intent as Intent] += 1
      }
    }
  }

  // Calculate confidence based on matches
  const totalMatches = Object.values(scores).reduce((sum, score) => sum + score, 0)
  
  if (totalMatches === 0) {
    return { intent: 'unknown', confidence: 0 }
  }

  // Find intent with highest score
  let maxIntent: Intent = 'unknown'
  let maxScore = 0
  
  for (const [intent, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score
      maxIntent = intent as Intent
    }
  }

  // Confidence is based on ratio of matches for winning intent vs total matches
  const confidence = Math.min(0.95, maxScore / totalMatches + (maxScore > 1 ? 0.1 : 0))

  return { intent: maxIntent, confidence }
}

/**
 * Detect intent using LLM fallback
 * Used when keyword confidence < 70%
 */
export async function detectIntentByLLM(message: string): Promise<{ intent: Intent; confidence: number }> {
  const prompt = `You are an intent classifier for a booking system. Classify the user's intent into one of these categories:
- book: User wants to book a new appointment
- reschedule: User wants to change an existing appointment
- cancel: User wants to cancel an appointment
- check_availability: User wants to see available slots without booking
- unknown: Intent cannot be determined

User message: "${message}"

Respond with ONLY the intent name (book, reschedule, cancel, check_availability, or unknown).`

  try {
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1, // Low temperature for deterministic classification
      max_tokens: 10,
    })

    const response = completion.choices[0]?.message?.content?.trim().toLowerCase() || 'unknown'
    const intent = Object.keys(INTENT_KEYWORDS).includes(response) ? (response as Intent) : 'unknown'
    
    // LLM fallback has lower confidence (0.6-0.8) since it's a fallback
    const confidence = intent !== 'unknown' ? 0.7 : 0.3

    return { intent, confidence }
  } catch (error) {
    console.error('LLM intent detection failed:', error)
    return { intent: 'unknown', confidence: 0 }
  }
}

/**
 * Hybrid intent detection: keywords first, LLM fallback
 * Based on prd-backend-logic-separation.md FR-4.1.2
 */
export async function detectIntent(message: string): Promise<IntentResult> {
  // First attempt: keyword matching
  const keywordResult = detectIntentByKeywords(message)
  
  // If confidence >= 70%, use keyword result
  if (keywordResult.confidence >= 0.7) {
    return {
      intent: keywordResult.intent,
      confidence: keywordResult.confidence,
      method: 'keyword',
      extractedEntities: {} // Entities extracted separately
    }
  }

  // Fallback to LLM for ambiguous inputs
  const llmResult = await detectIntentByLLM(message)
  
  return {
    intent: llmResult.intent,
    confidence: llmResult.confidence,
    method: 'llm',
    extractedEntities: {} // Entities extracted separately
  }
}

