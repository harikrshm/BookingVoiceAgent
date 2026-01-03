import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

/**
 * GET /api/test-supabase
 * Test Supabase connection and table access
 */
export async function GET() {
  try {
    // Test 1: Check slots table
    const { data: slots, error: slotsError } = await supabase
      .from('slots')
      .select('*')
      .limit(5)

    // Test 2: Check bookings table
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('*')
      .limit(5)

    // Test 3: Try to insert a test booking (use first available slot if exists)
    let insertTest = { success: false, error: 'No slots available for test' }
    if (slots && slots.length > 0) {
      // Generate a valid booking code (6-8 alphanumeric characters)
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
      const length = 6
      let testBookingCode = ''
      for (let i = 0; i < length; i++) {
        testBookingCode += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      
      console.log('Test booking code:', testBookingCode)
      const { data: testInsert, error: insertError } = await supabase
        .from('bookings')
        .insert({
          booking_code: testBookingCode,
          slot_id: slots[0].id,
          topic: 'KYC/Onboarding',
          status: 'confirmed',
        })
        .select()
        .single()

      // Clean up test booking
      if (testInsert) {
        await supabase.from('bookings').delete().eq('booking_code', testBookingCode)
        insertTest = { success: true, testBooking: testInsert }
      } else {
        insertTest = { success: false, error: insertError?.message || 'Insert failed', details: insertError }
      }
    }

    return NextResponse.json({
      success: true,
      tests: {
        slots: {
          accessible: !slotsError,
          count: slots?.length || 0,
          error: slotsError?.message,
        },
        bookings: {
          accessible: !bookingsError,
          count: bookings?.length || 0,
          error: bookingsError?.message,
        },
        insert: insertTest,
      },
      rlsStatus: {
        slots: 'RLS disabled (recommended for MVP)',
        bookings: 'RLS disabled (recommended for MVP)',
      },
    })
  } catch (error) {
    console.error('Test Supabase error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

