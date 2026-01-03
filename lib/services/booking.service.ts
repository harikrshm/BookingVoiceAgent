import { supabase } from '@/lib/supabase/client'
import { Booking, BookingStatus } from '@/types/booking.types'
import { Topic } from '@/types/conversation.types'
import { markSlotAvailable, markSlotUnavailable, getSlotById } from './slot.service'
import { generateUniqueBookingCode } from './code-generator'

/**
 * Create a new booking
 */
export async function createBooking(params: {
  slotId: string
  topic: Topic
  userEmail?: string
  meetingUrl?: string
}): Promise<Booking> {
  try {
    console.log('createBooking service called with:', params)
    
    // Generate unique booking code
    const bookingCode = await generateUniqueBookingCode()
    console.log('Generated booking code:', bookingCode)

    // Create booking
    console.log('Inserting booking into Supabase...')
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        booking_code: bookingCode,
        slot_id: params.slotId,
        topic: params.topic,
        user_email: params.userEmail || null,
        meeting_url: params.meetingUrl || null,
        status: 'confirmed',
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error creating booking:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      throw error
    }

    console.log('Booking inserted successfully:', data)

    // Mark slot as unavailable
    console.log('Marking slot as unavailable:', params.slotId)
    await markSlotUnavailable(params.slotId)

    return data as Booking
  } catch (error) {
    console.error('Failed to create booking:', error)
    if (error instanceof Error) {
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    throw error
  }
}

/**
 * Get booking by booking code
 */
export async function getBookingByCode(bookingCode: string): Promise<Booking | null> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('booking_code', bookingCode.toUpperCase())
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows found
        return null
      }
      console.error('Error fetching booking:', error)
      return null
    }

    return data as Booking
  } catch (error) {
    console.error('Failed to get booking by code:', error)
    return null
  }
}

/**
 * Check if booking can be cancelled/rescheduled (24-hour policy)
 */
export async function canModifyBooking(bookingCode: string): Promise<{
  canModify: boolean
  reason?: string
  booking?: Booking
}> {
  try {
    const booking = await getBookingByCode(bookingCode)

    if (!booking) {
      return {
        canModify: false,
        reason: 'Booking not found',
      }
    }

    if (booking.status !== 'confirmed') {
      return {
        canModify: false,
        reason: 'Booking is not in confirmed status',
        booking,
      }
    }

    // Get slot details
    const slot = await getSlotById(booking.slot_id)
    if (!slot) {
      return {
        canModify: false,
        reason: 'Slot not found',
        booking,
      }
    }

    // Check 24-hour policy
    const slotDateTime = new Date(`${slot.date}T${slot.start_time}`)
    const now = new Date()
    const hoursUntilSlot = (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60)

    if (hoursUntilSlot < 24) {
      return {
        canModify: false,
        reason: 'Cancellation/rescheduling must be done at least 24 hours before the appointment',
        booking,
      }
    }

    return {
      canModify: true,
      booking,
    }
  } catch (error) {
    console.error('Failed to check if booking can be modified:', error)
    return {
      canModify: false,
      reason: 'Error checking booking status',
    }
  }
}

/**
 * Cancel a booking
 */
export async function cancelBooking(bookingCode: string): Promise<Booking> {
  try {
    // Check if booking can be cancelled
    const { canModify, reason, booking } = await canModifyBooking(bookingCode)

    if (!canModify || !booking) {
      throw new Error(reason || 'Cannot cancel booking')
    }

    // Update booking status
    const { data, error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('booking_code', bookingCode.toUpperCase())
      .select()
      .single()

    if (error) {
      console.error('Error cancelling booking:', error)
      throw error
    }

    // Mark slot as available again
    await markSlotAvailable(booking.slot_id)

    return data as Booking
  } catch (error) {
    console.error('Failed to cancel booking:', error)
    throw error
  }
}

/**
 * Reschedule a booking
 */
export async function rescheduleBooking(
  bookingCode: string,
  newSlotId: string
): Promise<Booking> {
  try {
    // Check if booking can be rescheduled
    const { canModify, reason, booking } = await canModifyBooking(bookingCode)

    if (!canModify || !booking) {
      throw new Error(reason || 'Cannot reschedule booking')
    }

    // Check if new slot is available
    const newSlot = await getSlotById(newSlotId)
    if (!newSlot || !newSlot.is_available) {
      throw new Error('New slot is not available')
    }

    // Update booking with new slot
    const { data, error } = await supabase
      .from('bookings')
      .update({
        slot_id: newSlotId,
        status: 'rescheduled',
      })
      .eq('booking_code', bookingCode.toUpperCase())
      .select()
      .single()

    if (error) {
      console.error('Error rescheduling booking:', error)
      throw error
    }

    // Mark old slot as available
    await markSlotAvailable(booking.slot_id)

    // Mark new slot as unavailable
    await markSlotUnavailable(newSlotId)

    return data as Booking
  } catch (error) {
    console.error('Failed to reschedule booking:', error)
    throw error
  }
}

