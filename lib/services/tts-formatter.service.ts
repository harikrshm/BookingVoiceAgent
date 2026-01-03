/**
 * TTS Formatter Service
 * Formats text for Text-to-Speech output
 * Based on prd-voice-agent-text-interface.md FR-4.2
 */

import { format } from 'date-fns'
import writtenNumber from 'written-number'

/**
 * Format date for TTS: "2026-01-05" → "January fifth, twenty twenty-six"
 */
export function formatDateForTTS(date: string): string {
  try {
    const dateObj = new Date(date + 'T00:00:00')
    const month = format(dateObj, 'MMMM')
    const day = parseInt(format(dateObj, 'd'))
    const year = parseInt(format(dateObj, 'yyyy'))
    
    const dayOrdinal = getOrdinal(day)
    const yearWords = writtenNumber(year, { lang: 'en' })
    
    return `${month} ${dayOrdinal}, ${yearWords}`
  } catch (error) {
    console.error('Error formatting date for TTS:', error)
    return date
  }
}

/**
 * Get ordinal suffix for day (1st, 2nd, 3rd, 4th, etc.)
 */
function getOrdinal(day: number): string {
  const suffix = ['th', 'st', 'nd', 'rd']
  const v = day % 100
  return day + (suffix[(v - 20) % 10] || suffix[v] || suffix[0])
}

/**
 * Format time for TTS: "14:00" → "two o'clock in the afternoon"
 */
export function formatTimeForTTS(time: string): string {
  try {
    const [hourStr, minuteStr] = time.split(':')
    const hour = parseInt(hourStr)
    const minute = parseInt(minuteStr || '0')
    
    const hourWords = writtenNumber(hour, { lang: 'en' })
    const minuteWords = minute > 0 ? writtenNumber(minute, { lang: 'en' }) : null
    
    // Determine period
    let period = ''
    if (hour >= 5 && hour < 12) {
      period = 'in the morning'
    } else if (hour >= 12 && hour < 17) {
      period = 'in the afternoon'
    } else if (hour >= 17 && hour < 21) {
      period = 'in the evening'
    } else {
      period = 'at night'
    }
    
    if (minute === 0) {
      return `${hourWords} o'clock ${period}`
    } else {
      return `${hourWords} ${minuteWords} ${period}`
    }
  } catch (error) {
    console.error('Error formatting time for TTS:', error)
    return time
  }
}

/**
 * Format booking code for TTS: "K2F8MQ" → "K, 2, F, 8, M, Q"
 */
export function formatBookingCodeForTTS(code: string): string {
  return code.split('').join(', ')
}

/**
 * Format number for TTS: 123 → "one hundred twenty-three"
 */
export function formatNumberForTTS(num: number): string {
  try {
    return writtenNumber(num, { lang: 'en' })
  } catch (error) {
    console.error('Error formatting number for TTS:', error)
    return num.toString()
  }
}

/**
 * Remove markdown formatting from text
 */
export function removeMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1') // Italic
    .replace(/__(.*?)__/g, '$1') // Bold alt
    .replace(/_(.*?)_/g, '$1') // Italic alt
    .replace(/^(#{1,6})\s+(.*)$/gm, '$2') // Headers
    .replace(/^[-*+]\s+(.*)$/gm, '$1') // List items
    .replace(/^\d+\.\s+(.*)$/gm, '$1') // Numbered lists
    .trim()
}

/**
 * Remove emojis from text
 */
export function removeEmojis(text: string): string {
  // Remove common emoji patterns
  return text
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '') // Emoticons
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '') // Misc Symbols
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '') // Transport
    .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '') // Flags
    .replace(/[\u{2600}-\u{26FF}]/gu, '') // Misc symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '') // Dingbats
    .trim()
}

/**
 * Clean text for TTS (remove markdown and emojis)
 */
export function cleanForTTS(text: string): string {
  let cleaned = removeMarkdown(text)
  cleaned = removeEmojis(cleaned)
  return cleaned.trim()
}

/**
 * Chunk response into smaller pieces (~50 words)
 * Splits at natural pause points (sentences, list items)
 */
export function chunkResponse(text: string, maxWords: number = 50): string[] {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const chunks: string[] = []
  let currentChunk = ''
  
  for (const sentence of sentences) {
    const trimmed = sentence.trim()
    const words = trimmed.split(/\s+/).length
    const currentWords = currentChunk.split(/\s+/).length
    
    if (currentWords + words <= maxWords) {
      currentChunk += (currentChunk ? '. ' : '') + trimmed
    } else {
      if (currentChunk) {
        chunks.push(currentChunk + '.')
      }
      currentChunk = trimmed
    }
  }
  
  if (currentChunk) {
    chunks.push(currentChunk + '.')
  }
  
  return chunks.length > 0 ? chunks : [text]
}

/**
 * Format complete response for TTS
 * Replaces dates, times, booking codes with TTS-friendly versions
 */
export function formatResponseForTTS(text: string): string {
  let formatted = text
  
  // Replace booking codes (6-8 alphanumeric)
  formatted = formatted.replace(/\b([A-Z0-9]{6,8})\b/g, (match) => {
    return formatBookingCodeForTTS(match)
  })
  
  // Replace ISO dates (YYYY-MM-DD)
  formatted = formatted.replace(/\b(\d{4}-\d{2}-\d{2})\b/g, (match) => {
    return formatDateForTTS(match)
  })
  
  // Replace times (HH:mm)
  formatted = formatted.replace(/\b(\d{1,2}):(\d{2})\b/g, (match) => {
    return formatTimeForTTS(match)
  })
  
  // Clean markdown and emojis
  formatted = cleanForTTS(formatted)
  
  return formatted
}

