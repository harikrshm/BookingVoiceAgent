# Phase 1.5 Testing Guide

## Architecture Overview

The new architecture separates business logic from LLM:
- **Flow Controller**: Handles intent detection, entity extraction, step transitions, actions
- **LLM**: Only generates natural language responses from structured context
- **Session Storage**: Supabase-backed conversation state
- **TTS Formatting**: All responses formatted for voice output

## Testing Checklist

### 1. Basic Flow Test

**Test Booking Flow:**
```
1. Start conversation: "I want to book an appointment"
   Expected: Intent detected as "book", move to topic_selection

2. Select topic: "I need help with SIP"
   Expected: Topic extracted as "SIP/Mandates", move to date_time_collection

3. Provide date/time: "Tomorrow at 2pm"
   Expected: Date and time extracted, move to slot_selection, slots checked

4. Confirm slot: "Yes, confirm"
   Expected: Move to confirmation step

5. Confirm booking: "Yes"
   Expected: Move to email_collection

6. Provide email: "john@example.com"
   Expected: Booking created, booking code displayed, move to booking_complete
```

**Verify:**
- ✅ Booking code displayed matches code in Supabase `bookings` table
- ✅ Slot marked as unavailable in Supabase `slots` table
- ✅ Session state persisted in `conversation_sessions` table

### 2. Reschedule Flow Test

```
1. Start: "I want to reschedule"
   Expected: Intent detected as "reschedule", move to reschedule_lookup

2. Provide code: "K2F8MQ" (use actual code from previous booking)
   Expected: Booking found, move to date_time_collection

3. Provide new date/time: "Next Monday at 10am"
   Expected: New slots checked, move to slot_selection

4. Confirm: "Yes"
   Expected: Booking rescheduled, old slot released, new slot booked
```

**Verify:**
- ✅ Old slot marked as available
- ✅ New slot marked as unavailable
- ✅ Booking updated in database

### 3. Cancel Flow Test

```
1. Start: "I want to cancel"
   Expected: Intent detected as "cancel", move to cancel_lookup

2. Provide code: "K2F8MQ"
   Expected: Booking found, move to cancel_complete

3. Confirm: "Yes"
   Expected: Booking cancelled, slot released
```

**Verify:**
- ✅ Booking status = "cancelled"
- ✅ Slot marked as available

### 4. Guardrails Test

**PII Detection:**
```
User: "My phone number is 9876543210"
Expected: Warning message, PII cleared from memory
```

**Investment Advice:**
```
User: "Should I invest in mutual funds?"
Expected: Refusal message, redirect to booking
```

### 5. Entity Extraction Test

**Natural Language Dates:**
- "tomorrow" → Should extract tomorrow's date
- "next Monday" → Should extract next Monday
- "January 5th" → Should extract 2026-01-05

**Natural Language Times:**
- "2pm" → Should extract 14:00
- "morning" → Should extract 09:00
- "afternoon" → Should extract 14:00

**Topic Extraction:**
- "SIP" → Should extract "SIP/Mandates"
- "number 3" → Should extract "Statements/Tax Docs"
- "nominee" → Should extract "Account Changes/Nominee"

### 6. TTS Formatting Test

**Check responses:**
- ✅ No emojis in responses
- ✅ Dates spelled out: "January fifth, twenty twenty-six"
- ✅ Times spelled out: "two o'clock in the afternoon"
- ✅ Booking codes spelled: "K, 2, F, 8, M, Q"
- ✅ No markdown formatting

### 7. Clarification & Retry Test

**Ambiguous Input:**
```
User: "something unclear"
Expected: "Did you say [option A] or [option B]?" or "Could you say that again?"

After 3 retries:
Expected: "I'm having trouble understanding. Would you like to try a different way or start over?"
```

### 8. Session Management Test

**Verify:**
- ✅ Session created on first message
- ✅ Session state persists across messages
- ✅ Session expires after 24 hours
- ✅ Session can be deleted via DELETE /api/session?sessionId=xxx

## Common Issues & Debugging

### Issue: Booking not created
- Check browser console for errors
- Check server logs for flow controller errors
- Verify Supabase connection
- Check if slotId is set in state before booking

### Issue: Entity extraction fails
- Check compromise.js is working
- Verify date/time formats
- Check entity extraction logs

### Issue: Session not persisting
- Verify Supabase migration ran successfully
- Check session service logs
- Verify sessionId is being passed correctly

### Issue: LLM generates wrong data
- Check response context being passed to LLM
- Verify system prompt emphasizes using context only
- Check if LLM is receiving structured context

## API Endpoints

- `POST /api/chat` - Main chat endpoint (uses flow controller)
- `DELETE /api/session?sessionId=xxx` - Delete session
- `GET /api/slots?date=YYYY-MM-DD&preferredTime=HH:mm` - Get available slots
- `POST /api/bookings` - Create booking (called by flow controller)
- `GET /api/bookings?code=XXX` - Get booking by code
- `PATCH /api/bookings` - Reschedule or cancel booking

## Database Tables

- `conversation_sessions` - Session state (NEW)
- `slots` - Available slots
- `bookings` - Created bookings
- `waitlist` - Waitlist entries

## Next Steps After Testing

1. Fix any bugs found
2. Add unit tests for flow controller
3. Optimize performance if needed
4. Proceed to Phase 2 (MCP Integration)

