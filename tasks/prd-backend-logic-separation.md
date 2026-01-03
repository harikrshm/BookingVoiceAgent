# PRD: Backend Logic Separation from LLM

## Document Info
- **Feature Name:** Backend Logic Separation
- **Created:** January 3, 2026
- **Status:** Draft
- **Priority:** High

---

## 1. Introduction/Overview

### Problem Statement
The current Voice Booking Agent relies heavily on LLM (Groq) calls for core business logic including:
- Intent detection (book, reschedule, cancel)
- Data extraction (topic, date, time, email, booking code)
- State management and conversation flow
- Booking operations

This approach has several issues:
1. **Inconsistency:** LLM responses vary, causing booking code mismatches and data extraction failures
2. **Reliability:** LLM hallucinations can generate fake booking codes or incorrect data
3. **Cost:** Every interaction requires an LLM API call, even for simple operations
4. **Latency:** LLM calls add 1-3 seconds of latency to each response
5. **Testing:** Difficult to write deterministic tests for LLM-dependent logic

### Solution
Separate the booking logic into deterministic backend code:
- **Backend handles:** Intent detection, data extraction, state management, booking CRUD operations, validation
- **LLM handles:** Natural language response generation and handling ambiguous edge cases

This creates a robust, testable, and cost-effective system while maintaining natural conversation quality.

---

## 2. Goals

1. **Reliability:** Achieve 99%+ accuracy in intent detection and data extraction
2. **Consistency:** Booking codes and data always match between UI and database
3. **Performance:** Reduce average response time by 40% for deterministic operations
4. **Cost Reduction:** Reduce LLM API calls by 60% for standard booking flows
5. **Testability:** Enable unit testing for all booking logic with >90% coverage
6. **Maintainability:** Clear separation of concerns between logic and presentation layers

---

## 3. User Stories

### US-1: Reliable Booking Creation
**As a** user booking an appointment  
**I want** the system to reliably create my booking  
**So that** the booking code I receive matches what's in the database

**Acceptance Criteria:**
- Booking code displayed to user always matches database record
- Booking is created only after all required data is collected and validated
- User receives clear confirmation with accurate details

### US-2: Consistent Rescheduling
**As a** user with an existing booking  
**I want** to reschedule using my booking code  
**So that** the system finds my booking and updates it correctly

**Acceptance Criteria:**
- System validates booking code format before database lookup
- System confirms booking exists before proceeding
- Rescheduled booking reflects new date/time in database

### US-3: Predictable Cancellation
**As a** user wanting to cancel  
**I want** the system to cancel the correct booking  
**So that** I don't accidentally cancel the wrong appointment

**Acceptance Criteria:**
- System requires booking code and confirms booking details before cancellation
- Cancellation is reflected immediately in database
- Slot becomes available for other users after cancellation

### US-4: Natural Conversation
**As a** user  
**I want** the assistant to respond naturally  
**So that** the interaction feels conversational, not robotic

**Acceptance Criteria:**
- Responses are contextually appropriate
- System handles ambiguous inputs gracefully
- LLM generates natural responses based on structured data

---

## 4. Functional Requirements

### 4.1 Intent Detection Engine

**FR-4.1.1:** System MUST detect the following intents using keyword matching:
- `book` - Keywords: book, schedule, appointment, meeting, advisor, slot
- `reschedule` - Keywords: reschedule, change, move, different time/date
- `cancel` - Keywords: cancel, delete, remove, stop
- `check_availability` - Keywords: available, free, open, slots
- `unknown` - No matching keywords

**FR-4.1.2:** System MUST use hybrid detection:
1. First attempt: Keyword/pattern matching (deterministic)
2. Fallback: LLM classification for ambiguous inputs
3. Confidence threshold: Use LLM fallback when keyword confidence < 70%

**FR-4.1.3:** Intent detection MUST return:
```typescript
interface IntentResult {
  intent: 'book' | 'reschedule' | 'cancel' | 'check_availability' | 'unknown'
  confidence: number // 0-1
  method: 'keyword' | 'llm'
  extractedEntities: ExtractedEntities
}
```

### 4.2 Data Extraction Engine (NLP-based)

**FR-4.2.1:** System MUST use an NLP library (compromise.js or similar) to extract:
- **Topic:** Match against predefined topics with fuzzy matching
- **Date:** Parse natural language dates ("tomorrow", "next Monday", "January 5th")
- **Time:** Parse time expressions ("2pm", "14:00", "afternoon", "morning")
- **Email:** Validate email format using regex
- **Booking Code:** Match 6-8 alphanumeric pattern

**FR-4.2.2:** Topic extraction MUST support:
| Input | Extracted Topic |
|-------|-----------------|
| "kyc", "onboarding", "account opening" | KYC/Onboarding |
| "sip", "mandate", "systematic" | SIP/Mandates |
| "statement", "tax", "document" | Statements/Tax Docs |
| "withdrawal", "redeem", "timeline" | Withdrawals & Timelines |
| "nominee", "account change", "update" | Account Changes/Nominee |

**FR-4.2.3:** Date extraction MUST handle:
- Relative dates: "today", "tomorrow", "day after tomorrow"
- Weekdays: "Monday", "next Friday", "this Wednesday"
- Absolute dates: "January 5th", "5/1/2026", "2026-01-05"
- Contextual: "next week", "in 3 days"

**FR-4.2.4:** Time extraction MUST handle:
- 12-hour format: "2pm", "2:30 PM", "10 in the morning"
- 24-hour format: "14:00", "14:30"
- Relative: "morning" (09:00), "afternoon" (14:00), "evening" (17:00)

**FR-4.2.5:** Extraction MUST return:
```typescript
interface ExtractedEntities {
  topic?: Topic
  date?: string // ISO format YYYY-MM-DD
  time?: string // HH:mm format
  email?: string
  bookingCode?: string
  raw: {
    topic?: string
    date?: string
    time?: string
  }
}
```

### 4.3 State Management (Supabase-backed)

**FR-4.3.1:** System MUST store conversation state in Supabase:
```sql
CREATE TABLE conversation_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255) UNIQUE NOT NULL,
  state JSONB NOT NULL DEFAULT '{}',
  current_step VARCHAR(50) NOT NULL DEFAULT 'greeting',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '24 hours'
);
```

**FR-4.3.2:** State MUST include:
```typescript
interface ConversationSession {
  sessionId: string
  state: {
    intent?: Intent
    topic?: Topic
    date?: string
    time?: string
    email?: string
    bookingCode?: string
    slotId?: string
    confirmed?: boolean
  }
  currentStep: ConversationStep
  createdAt: Date
  updatedAt: Date
  expiresAt: Date
}
```

**FR-4.3.3:** System MUST transition through steps:

**Booking Flow:**
```
greeting → intent_detection → topic_selection → date_time_collection 
→ slot_selection → confirmation → email_collection → booking_complete
```

**Booking Flow (No Slots Available):**
```
greeting → intent_detection → topic_selection → date_time_collection 
→ slot_selection [no slots] → waitlist_offer → waitlist_confirmation → complete
```

**Reschedule Flow:**
```
greeting → intent_detection → booking_code_lookup → current_booking_display 
→ date_time_collection → slot_selection → confirmation → reschedule_complete
```

**Cancel Flow:**
```
greeting → intent_detection → booking_code_lookup → current_booking_display 
→ cancel_confirmation → cancel_complete
```

**Availability Check Flow:**
```
greeting → intent_detection → date_collection → show_available_slots → complete
```

**FR-4.3.4:** System MUST validate step transitions:
- Cannot skip required steps
- Cannot go back without explicit user request
- Must have required data before advancing

### 4.4 Conversation Flow Controller

**FR-4.4.1:** System MUST implement a flow controller that:
1. Receives user message
2. **Check guardrails FIRST** (PII detection, investment advice)
3. If guardrails triggered → return warning/refusal, clear PII from memory
4. Extracts entities from message
5. Determines current step from session state
6. Validates extracted data against step requirements
7. Executes step-specific actions (if any)
8. Determines next step
9. Generates response context for LLM
10. Returns structured response

**FR-4.4.1a:** Guardrails check MUST happen before any other processing:
```typescript
interface GuardrailResult {
  passed: boolean
  violation?: 'pii' | 'investment_advice'
  sanitizedMessage?: string // Message with PII removed
  response?: string // Pre-defined warning/refusal response
}
```

**FR-4.4.2:** Flow controller MUST handle:
```typescript
interface FlowResult {
  nextStep: ConversationStep
  action?: 'create_booking' | 'reschedule_booking' | 'cancel_booking' | 'check_slots'
  actionResult?: any
  responseContext: {
    step: ConversationStep
    collectedData: Partial<ConversationState>
    availableSlots?: AvailableSlot[]
    booking?: Booking
    error?: string
    needsClarification?: string
  }
  updatedState: ConversationSession
}
```

**FR-4.4.3:** Each step MUST have defined:
- Required data to enter
- Required data to exit
- Valid transitions
- Associated actions

### 4.5 Booking Operations

**FR-4.5.1:** Create Booking:
- Validate all required fields (slotId, topic, email)
- Generate unique booking code (backend only)
- Create booking record in database
- Mark slot as unavailable
- Return booking details

**FR-4.5.2:** Reschedule Booking:
- Validate booking code format
- Fetch existing booking
- Validate booking exists and is active
- Validate new slot is available
- Update booking with new slot
- Mark old slot as available
- Mark new slot as unavailable
- Return updated booking

**FR-4.5.3:** Cancel Booking:
- Validate booking code format
- Fetch existing booking
- Validate booking exists and is active
- Update booking status to cancelled
- Mark slot as available
- Return cancelled booking

**FR-4.5.4:** Waitlist Entry:
- Triggered when no slots match user's preferred date/time
- Collect preferred date, time, topic, and email
- Create waitlist entry in database
- Return confirmation that user is on waitlist
- Note: No auto-notification for MVP (manual process)

### 4.6 Error Handling & Re-prompting

**FR-4.6.1:** System MUST re-prompt user when:
- Intent cannot be determined (confidence < 50%)
- Required data is missing for current step
- Extracted data fails validation
- Booking code not found
- Slot not available

**FR-4.6.2:** Re-prompt MUST include:
- Clear explanation of what's needed
- Example of valid input (when appropriate)
- Option to start over or get help

**FR-4.6.3:** System MUST NOT proceed without:
- Valid topic (for booking)
- Valid date in the future
- Valid time within business hours
- Valid email format (at final step)
- Valid booking code (for reschedule/cancel)

### 4.7 LLM Response Generation

**FR-4.7.1:** LLM MUST only be used for:
- Generating natural language responses from structured context
- Handling edge cases and ambiguous inputs (with intent fallback)
- Rephrasing system messages in conversational tone

**FR-4.7.2:** LLM MUST receive structured context:
```typescript
interface ResponseContext {
  step: ConversationStep
  intent: Intent
  collectedData: {
    topic?: Topic
    date?: string
    time?: string
    email?: string
  }
  availableSlots?: AvailableSlot[]
  booking?: Booking
  error?: string
  needsClarification?: string
  previousMessages: string[] // Last 3 messages for context
}
```

**FR-4.7.3:** LLM system prompt MUST be updated to:
- Generate responses based on provided context only
- Not invent or hallucinate data
- Not generate booking codes
- Focus on natural, conversational tone

---

## 5. Non-Goals (Out of Scope)

1. **Machine Learning Training:** No custom ML models for intent detection
2. **Multi-language Support:** English only for MVP
3. **Voice Processing:** STT/TTS integration (separate PRD)
4. **Authentication:** No user accounts or login
5. **Booking History:** No past bookings view
6. **Analytics Dashboard:** No admin analytics
7. **Concurrent Session Handling:** One session per user for MVP

---

## 6. Technical Considerations

### Dependencies
- **compromise.js:** NLP library for entity extraction (lightweight, browser-compatible)
- **date-fns:** Date parsing and manipulation
- **Supabase:** Session storage and booking database

### Architecture
```
User Input
    ↓
[Intent Detection] ← Keyword matching + LLM fallback
    ↓
[Entity Extraction] ← compromise.js NLP
    ↓
[Flow Controller] ← Step validation & transitions
    ↓
[Action Executor] ← Booking CRUD operations
    ↓
[Response Generator] ← LLM with structured context
    ↓
Response Output
```

### API Changes
- `/api/chat` - Updated to use flow controller
- `/api/session` - New: session management
- `/api/extract` - New: entity extraction (optional, for debugging)

### Database Changes
- New table: `conversation_sessions`
- Index on `session_id` and `expires_at`

---

## 7. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Booking code accuracy | 100% | Code displayed = code in DB |
| Intent detection accuracy | 95%+ | Correct intent / total |
| Data extraction accuracy | 90%+ | Correct extraction / total |
| LLM calls reduced | 60%+ | Before vs after |
| Response time (deterministic) | < 500ms | P95 latency |
| Test coverage | 90%+ | Unit test coverage |

---

## 8. Open Questions

1. **Session Expiry:** Should expired sessions be cleaned up automatically via Supabase function or external cron?
2. **Retry Logic:** How many times should system re-prompt before offering to start over?
3. **Fuzzy Matching Threshold:** What similarity score for topic matching (0.7, 0.8)?
4. **Time Zone Handling:** Store all times in IST or UTC with conversion?
5. **LLM Fallback Rate Limit:** How many LLM fallbacks per session before flagging?

---

## 9. Implementation Phases

### Phase 1: Core Engine (Priority: High)
- Intent detection with keyword matching
- Entity extraction with compromise.js
- Session storage in Supabase
- Flow controller with step validation

### Phase 2: Integration (Priority: High)
- Update `/api/chat` to use flow controller
- LLM response generation with structured context
- Error handling and re-prompting

### Phase 3: Testing & Refinement (Priority: Medium)
- Unit tests for all components
- Integration tests for flows
- Performance optimization
- Edge case handling

---

## 10. Sample Conversation Flow (New Architecture)

```
User: "I want to book an appointment"

[Backend Processing]
1. Intent Detection: "book" (keyword match, confidence: 0.95)
2. Entity Extraction: {} (no entities)
3. Current Step: greeting → intent_detection
4. Next Step: topic_selection
5. Context: { step: 'topic_selection', intent: 'book' }

[LLM Response Generation]
→ "Great! I'd be happy to help you book an appointment. What topic would you like to discuss?
   1. KYC/Onboarding
   2. SIP/Mandates
   3. Statements/Tax Docs
   4. Withdrawals & Timelines
   5. Account Changes/Nominee"

---

User: "I need help with my SIP"

[Backend Processing]
1. Intent Detection: "book" (carried from state)
2. Entity Extraction: { topic: 'SIP/Mandates' }
3. Current Step: topic_selection
4. Validation: topic is valid ✓
5. Next Step: date_time_collection
6. Context: { step: 'date_time_collection', topic: 'SIP/Mandates' }

[LLM Response Generation]
→ "Perfect! You've selected SIP/Mandates. When would you like to schedule your appointment? Please share your preferred date and time."

---

User: "Tomorrow at 2pm"

[Backend Processing]
1. Entity Extraction: { date: '2026-01-04', time: '14:00' }
2. Current Step: date_time_collection
3. Validation: date is future ✓, time is valid ✓
4. Action: Check slot availability
5. Result: { preferred: slot1, alternatives: [slot2, slot3] }
6. Next Step: slot_selection
7. Context: { step: 'slot_selection', slots: [...], date: '2026-01-04', time: '14:00' }

[LLM Response Generation]
→ "I found availability for tomorrow, January 4th, 2026:
   
   ✓ 2:00 PM IST (your preferred time)
   
   Alternatives:
   • 10:00 AM IST
   • 4:00 PM IST
   
   Would you like to confirm 2:00 PM IST?"

---

User: "Yes, confirm 2pm"

[Backend Processing]
1. Entity Extraction: { confirmation: true }
2. Current Step: slot_selection
3. Validation: slot confirmed ✓
4. Next Step: email_collection
5. Context: { step: 'email_collection', confirmed: true }

[LLM Response Generation]
→ "Excellent! Your appointment is almost ready. Please provide your email address so I can send you the confirmation details."

---

User: "john@example.com"

[Backend Processing]
1. Entity Extraction: { email: 'john@example.com' }
2. Current Step: email_collection
3. Validation: email format valid ✓
4. Action: CREATE BOOKING
5. Result: { bookingCode: 'K2F8MQ', ... }
6. Next Step: booking_complete
7. Context: { step: 'booking_complete', booking: {...} }

[LLM Response Generation]
→ "✅ Your booking is confirmed!
   
   📋 Booking Code: K2F8MQ
   📅 Date: January 4th, 2026
   🕐 Time: 2:00 PM IST
   📧 Confirmation sent to: john@example.com
   
   Please save your booking code for future reference. Is there anything else I can help you with?"
```

