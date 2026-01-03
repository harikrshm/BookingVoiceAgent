import { NextRequest, NextResponse } from 'next/server'
import { getAvailableSlots, getPreferredAndAlternatives } from '@/lib/services/slot.service'

/**
 * GET /api/slots?date=YYYY-MM-DD
 * Get available slots for a specific date
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const date = searchParams.get('date')
    const preferredTime = searchParams.get('preferredTime')

    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter is required (format: YYYY-MM-DD)' },
        { status: 400 }
      )
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: 'Invalid date format. Use YYYY-MM-DD' },
        { status: 400 }
      )
    }

    if (preferredTime) {
      // Return preferred slot + alternatives
      const result = await getPreferredAndAlternatives(date, preferredTime)
      return NextResponse.json({
        preferred: result.preferred,
        alternatives: result.alternatives,
      })
    } else {
      // Return all available slots for the date
      const slots = await getAvailableSlots(date)
      return NextResponse.json({ slots })
    }
  } catch (error) {
    console.error('Error fetching slots:', error)
    return NextResponse.json(
      { error: 'Failed to fetch slots' },
      { status: 500 }
    )
  }
}

