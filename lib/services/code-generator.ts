import { supabase } from '@/lib/supabase/client'

/**
 * Generate a random alphanumeric booking code
 * Format: 6-8 uppercase letters and numbers
 * Examples: K2F8MQ, A4789X, 7YQ3PZ, BX92KL
 */
export function generateBookingCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const length = Math.floor(Math.random() * 3) + 6 // 6-8 characters
  let code = ''
  
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return code
}

/**
 * Check if booking code is unique in the database
 */
export async function isBookingCodeUnique(code: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('booking_code')
      .eq('booking_code', code.toUpperCase())
      .single()

    if (error && error.code === 'PGRST116') {
      // No rows found - code is unique
      return true
    }

    return !data
  } catch (error) {
    console.error('Error checking booking code uniqueness:', error)
    return false
  }
}

/**
 * Generate a unique booking code
 * Retries up to 10 times if code is not unique
 */
export async function generateUniqueBookingCode(): Promise<string> {
  let code = generateBookingCode()
  let attempts = 0
  const maxAttempts = 10

  while (!(await isBookingCodeUnique(code)) && attempts < maxAttempts) {
    code = generateBookingCode()
    attempts++
  }

  if (attempts >= maxAttempts) {
    throw new Error('Failed to generate unique booking code after multiple attempts')
  }

  return code.toUpperCase()
}

/**
 * Validate booking code format
 */
export function isValidBookingCodeFormat(code: string): boolean {
  // 6-8 alphanumeric characters, case-insensitive
  const regex = /^[A-Z0-9]{6,8}$/i
  return regex.test(code)
}

