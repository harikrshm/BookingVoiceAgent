import { NextRequest, NextResponse } from 'next/server'
import {
  createBooking,
  getBookingByCode,
  cancelBooking,
  rescheduleBooking,
  canModifyBooking,
} from '@/lib/services/booking.service'
import { Topic } from '@/types/conversation.types'

/**
 * POST /api/bookings
 * Create a new booking
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('POST /api/bookings - Request body:', body)
    const { slotId, topic, userEmail, meetingUrl } = body

    if (!slotId || !topic) {
      console.error('Missing required fields:', { slotId, topic })
      return NextResponse.json(
        { error: 'slotId and topic are required' },
        { status: 400 }
      )
    }

    // Validate topic
    const validTopics: Topic[] = [
      'KYC/Onboarding',
      'SIP/Mandates',
      'Statements/Tax Docs',
      'Withdrawals & Timelines',
      'Account Changes/Nominee',
    ]

    if (!validTopics.includes(topic as Topic)) {
      console.error('Invalid topic:', topic)
      return NextResponse.json(
        { error: 'Invalid topic' },
        { status: 400 }
      )
    }

    console.log('Creating booking with:', { slotId, topic, userEmail, meetingUrl })
    const booking = await createBooking({
      slotId,
      topic: topic as Topic,
      userEmail,
      meetingUrl,
    })

    console.log('Booking created successfully:', booking)
    return NextResponse.json({ booking }, { status: 201 })
  } catch (error) {
    console.error('Error creating booking:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to create booking'
    const errorStack = error instanceof Error ? error.stack : undefined
    console.error('Error stack:', errorStack)
    return NextResponse.json(
      { error: errorMessage, details: process.env.NODE_ENV === 'development' ? errorStack : undefined },
      { status: 500 }
    )
  }
}

/**
 * GET /api/bookings?code=BOOKING_CODE
 * Get booking by code
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json(
        { error: 'Booking code is required' },
        { status: 400 }
      )
    }

    const booking = await getBookingByCode(code)

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ booking })
  } catch (error) {
    console.error('Error fetching booking:', error)
    return NextResponse.json(
      { error: 'Failed to fetch booking' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/bookings
 * Cancel or reschedule a booking
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, bookingCode, newSlotId } = body

    if (!action || !bookingCode) {
      return NextResponse.json(
        { error: 'action and bookingCode are required' },
        { status: 400 }
      )
    }

    if (action === 'cancel') {
      const booking = await cancelBooking(bookingCode)
      return NextResponse.json({ booking })
    } else if (action === 'reschedule') {
      if (!newSlotId) {
        return NextResponse.json(
          { error: 'newSlotId is required for rescheduling' },
          { status: 400 }
        )
      }
      const booking = await rescheduleBooking(bookingCode, newSlotId)
      return NextResponse.json({ booking })
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "cancel" or "reschedule"' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error updating booking:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to update booking'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}

