/**
 * Groq Model Configuration
 * Available models with their characteristics:
 * 
 * Fast models (higher rate limits):
 * - llama-3.1-8b-instant: Fast, good for simple tasks
 * - gemma2-9b-it: Fast, good performance
 * 
 * Balanced models:
 * - llama-3.1-70b-versatile: Better quality, moderate speed
 * - mixtral-8x7b-32768: Good balance
 * 
 * High quality (may have stricter rate limits):
 * - llama-3.3-70b-versatile: Best quality, may have rate limits
 */

export const GROQ_MODELS = {
  FAST: 'llama-3.1-8b-instant',
  BALANCED: 'llama-3.1-70b-versatile',
  HIGH_QUALITY: 'llama-3.3-70b-versatile',
  MIXTRAL: 'mixtral-8x7b-32768',
  GEMMA: 'gemma2-9b-it',
} as const

// Default model - can be changed via environment variable
export const DEFAULT_MODEL = process.env.GROQ_MODEL || GROQ_MODELS.FAST

// Retry configuration
export const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
}

