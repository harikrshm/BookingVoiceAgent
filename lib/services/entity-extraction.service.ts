/**
 * Entity Extraction Service
 * Uses compromise.js for NLP-based entity extraction
 * Based on prd-backend-logic-separation.md FR-4.2
 */

import nlp from 'compromise'
import { Topic } from '@/types/conversation.types'
import { ExtractedEntities } from '@/types/flow.types'
import { addDays, format } from 'date-fns'

/**
 * Topic keyword maps for fuzzy matching
 */
const TOPIC_KEYWORDS: Record<Topic, string[]> = {
  'KYC/Onboarding': ['kyc', 'onboarding', 'account opening', 'account setup', 'new account', 'verification'],
  'SIP/Mandates': ['sip', 'mandate', 'systematic', 'systematic investment', 'recurring', 'auto debit'],
  'Statements/Tax Docs': ['statement', 'statements', 'tax', 'tax document', 'tax documents', 'document', 'documents', 'tax docs'],
  'Withdrawals & Timelines': ['withdrawal', 'withdrawals', 'redeem', 'redemption', 'timeline', 'timelines', 'when', 'how long'],
  'Account Changes/Nominee': ['nominee', 'nominee change', 'account change', 'account changes', 'update', 'modify', 'change account']
}

/**
 * Extract topic from message using keyword matching
 */
export function extractTopic(message: string): Topic | null {
  const lowerMessage = message.toLowerCase()
  
  // Check for full topic names first
  for (const topic of Object.keys(TOPIC_KEYWORDS) as Topic[]) {
    if (lowerMessage.includes(topic.toLowerCase())) {
      return topic
    }
  }

  // Check for topic numbers (1-5)
  const topicNumberMatch = lowerMessage.match(/\b([1-5])\b/)
  if (topicNumberMatch) {
    const topicMap: Record<string, Topic> = {
      '1': 'KYC/Onboarding',
      '2': 'SIP/Mandates',
      '3': 'Statements/Tax Docs',
      '4': 'Withdrawals & Timelines',
      '5': 'Account Changes/Nominee'
    }
    return topicMap[topicNumberMatch[1]]
  }

  // Check for keywords
  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        return topic as Topic
      }
    }
  }

  return null
}

/**
 * Extract date from message using compromise.js and date-fns
 * Returns ISO format YYYY-MM-DD
 */
export function extractDate(message: string, referenceDate: Date = new Date()): string | null {
  try {
    const doc = nlp(message)
    
    // Try to extract dates using compromise
    const dates = doc.dates()
    
    if (dates.length > 0) {
      const dateMatch = dates.json()[0]
      if (dateMatch?.dates?.[0]) {
        const dateStr = dateMatch.dates[0].start
        if (dateStr) {
          // Parse the date string
          const parsed = new Date(dateStr)
          if (!isNaN(parsed.getTime())) {
            return format(parsed, 'yyyy-MM-dd')
          }
        }
      }
    }

    // Handle relative dates manually
    const lowerMessage = message.toLowerCase()
    const today = referenceDate
    const tomorrow = addDays(today, 1)
    
    if (lowerMessage.includes('today')) {
      return format(today, 'yyyy-MM-dd')
    }
    
    if (lowerMessage.includes('tomorrow')) {
      return format(tomorrow, 'yyyy-MM-dd')
    }
    
    if (lowerMessage.includes('day after tomorrow')) {
      return format(addDays(today, 2), 'yyyy-MM-dd')
    }

    // Handle weekdays
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    for (let i = 0; i < dayNames.length; i++) {
      if (lowerMessage.includes(dayNames[i])) {
        const targetDay = i
        const currentDay = today.getDay()
        let daysToAdd = (targetDay - currentDay + 7) % 7
        if (daysToAdd === 0) {
          // If today is the target day, use next week
          daysToAdd = 7
        }
        // Check if "next" is mentioned
        if (lowerMessage.includes('next')) {
          daysToAdd += 7
        }
        const targetDate = addDays(today, daysToAdd)
        return format(targetDate, 'yyyy-MM-dd')
      }
    }

    // Handle "in X days"
    const inDaysMatch = lowerMessage.match(/in (\d+) days?/)
    if (inDaysMatch) {
      const days = parseInt(inDaysMatch[1])
      const targetDate = addDays(today, days)
      return format(targetDate, 'yyyy-MM-dd')
    }

    // Handle "next week"
    if (lowerMessage.includes('next week')) {
      return format(addDays(today, 7), 'yyyy-MM-dd')
    }

    // Try to parse absolute dates (YYYY-MM-DD, MM/DD/YYYY, etc.)
    const isoDateMatch = message.match(/\b(\d{4}-\d{2}-\d{2})\b/)
    if (isoDateMatch) {
      return isoDateMatch[1]
    }

    const usDateMatch = message.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/)
    if (usDateMatch) {
      const [, month, day, year] = usDateMatch
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
      if (!isNaN(date.getTime())) {
        return format(date, 'yyyy-MM-dd')
      }
    }

    return null
  } catch (error) {
    console.error('Error extracting date:', error)
    return null
  }
}

/**
 * Extract time from message
 * Returns HH:mm format (24-hour)
 */
export function extractTime(message: string): string | null {
  const lowerMessage = message.toLowerCase()

  // Handle 24-hour format (14:00, 14:30)
  const time24Match = message.match(/\b(\d{1,2}):(\d{2})\b/)
  if (time24Match) {
    let hour = parseInt(time24Match[1])
    const minute = parseInt(time24Match[2])
    
    // Assume 24-hour if hour > 12 or if no AM/PM indicator
    if (hour <= 23 && minute <= 59) {
      return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
    }
  }

  // Handle 12-hour format with AM/PM
  const time12Match = lowerMessage.match(/\b(\d{1,2}):?(\d{2})?\s*(am|pm)\b/)
  if (time12Match) {
    let hour = parseInt(time12Match[1])
    const minute = time12Match[2] ? parseInt(time12Match[2]) : 0
    const period = time12Match[3].toLowerCase()
    
    if (period === 'pm' && hour !== 12) hour += 12
    if (period === 'am' && hour === 12) hour = 0
    
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
  }

  // Handle time without colon (2pm, 10am)
  const timeSimpleMatch = lowerMessage.match(/\b(\d{1,2})\s*(am|pm)\b/)
  if (timeSimpleMatch) {
    let hour = parseInt(timeSimpleMatch[1])
    const period = timeSimpleMatch[2].toLowerCase()
    
    if (period === 'pm' && hour !== 12) hour += 12
    if (period === 'am' && hour === 12) hour = 0
    
    return `${hour.toString().padStart(2, '0')}:00`
  }

  // Handle relative times
  if (lowerMessage.includes('morning')) {
    return '09:00'
  }
  if (lowerMessage.includes('afternoon')) {
    return '14:00'
  }
  if (lowerMessage.includes('evening')) {
    return '17:00'
  }

  return null
}

/**
 * Extract email from message
 * Returns email address if valid format
 */
export function extractEmail(message: string): string | null {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
  const match = message.match(emailRegex)
  return match ? match[0] : null
}

/**
 * Extract booking code from message
 * Returns 6-8 alphanumeric code
 */
export function extractBookingCode(message: string): string | null {
  const codeMatch = message.match(/\b([A-Z0-9]{6,8})\b/i)
  return codeMatch ? codeMatch[1].toUpperCase() : null
}

/**
 * Extract confirmation (yes/no) from message
 */
export function extractConfirmation(message: string): boolean | null {
  const lowerMessage = message.toLowerCase()
  
  const positiveResponses = ['yes', 'yeah', 'yep', 'sure', 'correct', 'right', 'okay', 'ok', 'confirm', 'proceed', 'y', 'correct', 'that\'s right']
  const negativeResponses = ['no', 'nope', 'nah', 'cancel', 'stop', 'wait', 'hold on', 'not yet', 'n', 'incorrect', 'wrong']
  
  for (const response of positiveResponses) {
    if (lowerMessage.includes(response)) {
      return true
    }
  }
  
  for (const response of negativeResponses) {
    if (lowerMessage.includes(response)) {
      return false
    }
  }
  
  return null
}

/**
 * Extract all entities from message
 * Main entry point for entity extraction
 */
export function extractEntities(message: string, referenceDate?: Date): ExtractedEntities {
  const topic = extractTopic(message)
  const date = extractDate(message, referenceDate)
  const time = extractTime(message)
  const email = extractEmail(message)
  const bookingCode = extractBookingCode(message)
  const confirmation = extractConfirmation(message)

  return {
    topic: topic || undefined,
    date: date || undefined,
    time: time || undefined,
    email: email || undefined,
    bookingCode: bookingCode || undefined,
    confirmation: confirmation !== null ? confirmation : undefined,
    raw: {
      topic: topic || undefined,
      date: date || undefined,
      time: time || undefined
    }
  }
}

