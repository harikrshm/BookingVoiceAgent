/**
 * Unit tests for Entity Extraction Service
 */

import {
  extractTopic,
  extractDate,
  extractTime,
  extractEmail,
  extractBookingCode,
  extractConfirmation,
  extractEntities
} from '@/lib/services/entity-extraction.service'

describe('Entity Extraction Service', () => {
  describe('extractTopic', () => {
    it('should extract KYC/Onboarding', () => {
      expect(extractTopic('I need help with KYC')).toBe('KYC/Onboarding')
      expect(extractTopic('onboarding process')).toBe('KYC/Onboarding')
    })

    it('should extract SIP/Mandates', () => {
      expect(extractTopic('I want to discuss SIP')).toBe('SIP/Mandates')
      expect(extractTopic('systematic investment plan')).toBe('SIP/Mandates')
    })

    it('should extract topic by number', () => {
      expect(extractTopic('I choose option 1')).toBe('KYC/Onboarding')
      expect(extractTopic('number 5')).toBe('Account Changes/Nominee')
    })

    it('should return null for no topic', () => {
      expect(extractTopic('Hello')).toBeNull()
    })
  })

  describe('extractDate', () => {
    it('should extract relative dates', () => {
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      const result = extractDate('tomorrow', today)
      expect(result).toBeTruthy()
    })

    it('should extract weekday names', () => {
      const result = extractDate('next Monday')
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should extract ISO format dates', () => {
      expect(extractDate('2026-01-05')).toBe('2026-01-05')
    })

    it('should return null for invalid dates', () => {
      expect(extractDate('sometime')).toBeNull()
    })
  })

  describe('extractTime', () => {
    it('should extract 24-hour format', () => {
      expect(extractTime('14:00')).toBe('14:00')
      expect(extractTime('9:30')).toBe('09:30')
    })

    it('should extract 12-hour format with AM/PM', () => {
      expect(extractTime('2pm')).toBe('14:00')
      expect(extractTime('10:30 AM')).toBe('10:30')
      expect(extractTime('2:30 PM')).toBe('14:30')
    })

    it('should extract relative times', () => {
      expect(extractTime('morning')).toBe('09:00')
      expect(extractTime('afternoon')).toBe('14:00')
      expect(extractTime('evening')).toBe('17:00')
    })

    it('should return null for invalid time', () => {
      expect(extractTime('sometime')).toBeNull()
    })
  })

  describe('extractEmail', () => {
    it('should extract valid email', () => {
      expect(extractEmail('my email is john@example.com')).toBe('john@example.com')
      expect(extractEmail('contact me at test.user@domain.co.uk')).toBe('test.user@domain.co.uk')
    })

    it('should return null for invalid email', () => {
      expect(extractEmail('not an email')).toBeNull()
    })
  })

  describe('extractBookingCode', () => {
    it('should extract 6-8 character codes', () => {
      expect(extractBookingCode('my code is K2F8MQ')).toBe('K2F8MQ')
      expect(extractBookingCode('A4789X')).toBe('A4789X')
    })

    it('should return null for invalid codes', () => {
      expect(extractBookingCode('ABC123')).toBeNull() // Too short
      expect(extractBookingCode('K2F8MQ123')).toBeNull() // Too long
    })
  })

  describe('extractConfirmation', () => {
    it('should extract positive confirmations', () => {
      expect(extractConfirmation('yes')).toBe(true)
      expect(extractConfirmation('sure thing')).toBe(true)
      expect(extractConfirmation('correct')).toBe(true)
    })

    it('should extract negative confirmations', () => {
      expect(extractConfirmation('no')).toBe(false)
      expect(extractConfirmation('not yet')).toBe(false)
      expect(extractConfirmation('cancel')).toBe(false)
    })

    it('should return null for unclear input', () => {
      expect(extractConfirmation('maybe')).toBeNull()
    })
  })

  describe('extractEntities', () => {
    it('should extract multiple entities', () => {
      const result = extractEntities('I want to book KYC appointment tomorrow at 2pm')
      expect(result.topic).toBe('KYC/Onboarding')
      expect(result.time).toBe('14:00')
      expect(result.date).toBeTruthy()
    })

    it('should handle partial entities', () => {
      const result = extractEntities('I need help with SIP')
      expect(result.topic).toBe('SIP/Mandates')
      expect(result.date).toBeUndefined()
      expect(result.time).toBeUndefined()
    })
  })
})

