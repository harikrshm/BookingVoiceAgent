import { supabase } from '@/lib/supabase/client'
import { Slot, AvailableSlot } from '@/types/booking.types'

/**
 * Get available slots for a specific date
 */
export async function getAvailableSlots(date: string): Promise<AvailableSlot[]> {
  try {
    const { data, error } = await supabase
      .from('slots')
      .select('*')
      .eq('date', date)
      .eq('is_available', true)
      .order('start_time', { ascending: true })

    if (error) {
      console.error('Error fetching available slots:', error)
      throw error
    }

    return (data || []).map((slot: Slot) => ({
      date: slot.date,
      startTime: slot.start_time,
      endTime: slot.end_time,
      slotId: slot.id,
    }))
  } catch (error) {
    console.error('Failed to get available slots:', error)
    throw error
  }
}

/**
 * Get preferred slot and 2 alternative slots
 * Returns preferred slot if available, plus 2 alternatives
 */
export async function getPreferredAndAlternatives(
  preferredDate: string,
  preferredTime: string
): Promise<{
  preferred: AvailableSlot | null
  alternatives: AvailableSlot[]
}> {
  try {
    // Get all available slots for the preferred date
    const availableSlots = await getAvailableSlots(preferredDate)

    // Find preferred slot
    const preferred = availableSlots.find(
      (slot) => slot.startTime === preferredTime
    ) || null

    // Get alternatives (preferred date first, then next available dates)
    const alternatives: AvailableSlot[] = []

    if (preferred) {
      // If preferred slot is available, get 2 other slots from same date
      const otherSlots = availableSlots.filter(
        (slot) => slot.slotId !== preferred.slotId
      )
      alternatives.push(...otherSlots.slice(0, 2))
    } else {
      // If preferred slot not available, get 2 slots from preferred date
      alternatives.push(...availableSlots.slice(0, 2))
    }

    // If we don't have enough alternatives, get from next available dates
    if (alternatives.length < 2) {
      const nextDate = new Date(preferredDate)
      nextDate.setDate(nextDate.getDate() + 1)

      // Try up to 5 days ahead
      for (let i = 0; i < 5 && alternatives.length < 2; i++) {
        const checkDate = nextDate.toISOString().split('T')[0]
        const nextSlots = await getAvailableSlots(checkDate)
        alternatives.push(...nextSlots.slice(0, 2 - alternatives.length))
        nextDate.setDate(nextDate.getDate() + 1)
      }
    }

    return {
      preferred,
      alternatives: alternatives.slice(0, 2),
    }
  } catch (error) {
    console.error('Failed to get preferred and alternatives:', error)
    throw error
  }
}

/**
 * Mark slot as unavailable
 */
export async function markSlotUnavailable(slotId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('slots')
      .update({ is_available: false })
      .eq('id', slotId)

    if (error) {
      console.error('Error marking slot unavailable:', error)
      throw error
    }
  } catch (error) {
    console.error('Failed to mark slot unavailable:', error)
    throw error
  }
}

/**
 * Mark slot as available
 */
export async function markSlotAvailable(slotId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('slots')
      .update({ is_available: true })
      .eq('id', slotId)

    if (error) {
      console.error('Error marking slot available:', error)
      throw error
    }
  } catch (error) {
    console.error('Failed to mark slot available:', error)
    throw error
  }
}

/**
 * Get slot details by ID
 */
export async function getSlotById(slotId: string): Promise<Slot | null> {
  try {
    const { data, error } = await supabase
      .from('slots')
      .select('*')
      .eq('id', slotId)
      .single()

    if (error) {
      console.error('Error fetching slot:', error)
      return null
    }

    return data as Slot
  } catch (error) {
    console.error('Failed to get slot by ID:', error)
    return null
  }
}

