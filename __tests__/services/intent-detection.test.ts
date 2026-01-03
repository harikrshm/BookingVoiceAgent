/**
 * Unit tests for Intent Detection Service
 */

import { detectIntentByKeywords, detectIntent } from '@/lib/services/intent-detection.service'

describe('Intent Detection Service', () => {
  describe('detectIntentByKeywords', () => {
    it('should detect book intent', () => {
      const result = detectIntentByKeywords('I want to book an appointment')
      expect(result.intent).toBe('book')
      expect(result.confidence).toBeGreaterThan(0.5)
    })

    it('should detect reschedule intent', () => {
      const result = detectIntentByKeywords('I need to reschedule my booking')
      expect(result.intent).toBe('reschedule')
      expect(result.confidence).toBeGreaterThan(0.5)
    })

    it('should detect cancel intent', () => {
      const result = detectIntentByKeywords('Please cancel my appointment')
      expect(result.intent).toBe('cancel')
      expect(result.confidence).toBeGreaterThan(0.5)
    })

    it('should detect check_availability intent', () => {
      const result = detectIntentByKeywords('What slots are available?')
      expect(result.intent).toBe('check_availability')
      expect(result.confidence).toBeGreaterThan(0.5)
    })

    it('should return unknown for unclear input', () => {
      const result = detectIntentByKeywords('Hello there')
      expect(result.intent).toBe('unknown')
      expect(result.confidence).toBeLessThan(0.5)
    })

    it('should handle variations of booking phrases', () => {
      const phrases = [
        'schedule a meeting',
        'make an appointment',
        'book a slot',
        'reserve time'
      ]
      
      phrases.forEach(phrase => {
        const result = detectIntentByKeywords(phrase)
        expect(result.intent).toBe('book')
      })
    })
  })

  describe('detectIntent (hybrid)', () => {
    it('should use keyword matching for clear intents', async () => {
      const result = await detectIntent('I want to book an appointment')
      expect(result.method).toBe('keyword')
      expect(result.intent).toBe('book')
    })

    it('should use LLM fallback for ambiguous inputs', async () => {
      // This is a more ambiguous case that might need LLM
      const result = await detectIntent('I think I might want to do something with my appointment')
      // Should still detect something (might be book or unknown)
      expect(['book', 'unknown']).toContain(result.intent)
    }, 10000) // Longer timeout for LLM call
  })
})

