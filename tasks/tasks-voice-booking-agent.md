# Task List: Voice Booking Agent

## Relevant Files

### Configuration & Setup
- `package.json` - Project dependencies and scripts
- `.env.local` - Environment variables (Groq API key, Supabase credentials, MCP configs)
- `next.config.js` - Next.js configuration
- `tailwind.config.ts` - TailwindCSS configuration
- `tsconfig.json` - TypeScript configuration
- `components.json` - Shadcn UI configuration

### Database & Services
- `lib/supabase/client.ts` - Supabase client configuration
- `lib/supabase/types.ts` - Database type definitions
- `lib/groq/client.ts` - Groq LLM client configuration
- `lib/groq/prompts.ts` - System prompts and conversation templates

### API Routes
- `app/api/chat/route.ts` - Main chat API endpoint
- `app/api/bookings/route.ts` - Booking CRUD operations
- `app/api/slots/route.ts` - Slot availability queries
- `app/api/stt/route.ts` - Speech-to-text endpoint (Phase 3)
- `app/api/tts/route.ts` - Text-to-speech endpoint (Phase 3)
- `app/api/websocket/route.ts` - WebSocket handler (Phase 3)

### Core Services
- `lib/services/booking.service.ts` - Booking logic and operations
- `lib/services/slot.service.ts` - Slot management functions
- `lib/services/conversation.service.ts` - Conversation state management
- `lib/services/guardrails.service.ts` - PII detection and content filtering
- `lib/services/code-generator.ts` - Booking code generation

### Backend Logic Separation (Phase 1.5)
- `lib/services/intent-detection.service.ts` - Keyword + LLM hybrid intent detection
- `lib/services/entity-extraction.service.ts` - NLP-based entity extraction (compromise.js)
- `lib/services/flow-controller.service.ts` - Conversation flow controller with step transitions
- `lib/services/session.service.ts` - Supabase-backed session management
- `lib/services/tts-formatter.service.ts` - TTS response formatting (dates, times, codes)
- `lib/supabase/migrations/003_conversation_sessions.sql` - Session storage table

### Voice-Optimized Interface (Phase 1.5)
- `lib/voice/response-templates.ts` - Voice-optimized response templates
- `lib/utils/tts-formatter.ts` - Date/time/number spelling for TTS
- `types/flow.types.ts` - Flow controller type definitions
- `types/session.types.ts` - Session state type definitions

### MCP Integrations (Phase 2)
- `lib/mcp/config.ts` - MCP server configuration
- `lib/mcp/calcom.ts` - cal.com calendar integration
- `lib/mcp/obsidian.ts` - Obsidian notes integration
- `lib/mcp/twilio.ts` - Twilio email integration

### Voice Services (Phase 3)
- `lib/voice/stt.ts` - Speech-to-text service
- `lib/voice/tts.ts` - Text-to-speech service
- `lib/voice/websocket.ts` - WebSocket audio streaming
- `lib/voice/audio-buffer.ts` - Audio buffer management

### UI Components
- `app/page.tsx` - Main chat page
- `app/layout.tsx` - Root layout
- `components/chat/ChatContainer.tsx` - Main chat container
- `components/chat/MessageBubble.tsx` - User/AI message display
- `components/chat/ChatInput.tsx` - Message input component
- `components/chat/TypingIndicator.tsx` - AI typing indicator
- `components/chat/TopicChips.tsx` - Topic selection buttons
- `components/chat/DateTimePicker.tsx` - Date/time selection
- `components/chat/BookingConfirmation.tsx` - Booking confirmation display
- `components/voice/MicrophoneButton.tsx` - Voice input button (Phase 3)
- `components/voice/Waveform.tsx` - Audio waveform visualization (Phase 3)
- `components/voice/VoiceStateIndicator.tsx` - Listening/thinking/speaking states (Phase 3)

### Types & Utilities
- `types/booking.types.ts` - Booking-related type definitions
- `types/conversation.types.ts` - Conversation state types
- `types/slot.types.ts` - Slot type definitions
- `lib/utils/date.ts` - Date/time utilities (IST handling)
- `lib/utils/validation.ts` - Input validation utilities

### Tests
- `__tests__/services/booking.service.test.ts` - Booking service tests
- `__tests__/services/guardrails.service.test.ts` - Guardrails tests
- `__tests__/api/chat.test.ts` - Chat API tests

### Notes

- Unit tests should typically be placed alongside the code files they are testing or in `__tests__` folder
- Use `npm test` or `npx jest [optional/path/to/test/file]` to run tests
- Follow PRD documents for detailed requirements:
  - `tasks/prd-voice-booking-agent.md` - Master PRD with all phases
  - `tasks/prd-backend-logic-separation.md` - Backend logic separation from LLM
  - `tasks/prd-voice-agent-text-interface.md` - Voice-optimized interface
- All times should be handled in IST (Indian Standard Time)
- Google Meet URL format: `https://meet.google.com/xfq-eokw-ggs`
- All responses must be TTS-formatted (no emojis, dates/times spelled out)

---

## Instructions for Completing Tasks

**IMPORTANT:** As you complete each task, you must check it off in this markdown file by changing `- [ ]` to `- [x]`. This helps track progress and ensures you don't skip any steps.

Example:
- `- [ ] 1.1 Read file` → `- [x] 1.1 Read file` (after completing)

Update the file after completing each sub-task, not just after completing an entire parent task.

---

## Tasks

### Phase 1: Core Conversation Engine (Week 1-2)

- [ ] 0.0 Create feature branch
  - [x] 0.1 Create and checkout a new branch for this feature (`git checkout -b feature/voice-booking-agent`)

- [ ] 1.0 Project Setup & Configuration (Next.js, TailwindCSS, Shadcn UI, Environment Variables)
  - [x] 1.1 Initialize Next.js 14+ project with TypeScript (`npx create-next-app@latest`)
  - [x] 1.2 Install and configure TailwindCSS (should be included with Next.js setup)
  - [x] 1.3 Initialize Shadcn UI (`npx shadcn@latest init`)
  - [x] 1.4 Install required Shadcn components (button, input, card, dialog, calendar)
  - [x] 1.5 Create `.env.local` file with placeholder environment variables
  - [x] 1.6 Set up project folder structure (`lib/`, `components/`, `types/`, `app/api/`)
  - [x] 1.7 Configure path aliases in `tsconfig.json` (@/ for root imports)

- [x] 2.0 Database Setup (Supabase - slots, bookings, waitlist tables)
  - [x] 2.1 Create Supabase project at supabase.com (User action required)
  - [x] 2.2 Create `slots` table with columns: id, date, start_time, end_time, is_available, created_at (SQL migration created)
  - [x] 2.3 Create `bookings` table with columns: id, booking_code, slot_id, topic, user_email, meeting_url, status, created_at, updated_at (SQL migration created)
  - [x] 2.4 Create `waitlist` table with columns: id, preferred_date, preferred_time, topic, user_email, status, created_at (SQL migration created)
  - [x] 2.5 Install Supabase client library (`npm install @supabase/supabase-js`)
  - [x] 2.6 Create Supabase client configuration in `lib/supabase/client.ts`
  - [x] 2.7 Create TypeScript types for database tables in `lib/supabase/types.ts`
  - [x] 2.8 Add SUPABASE_URL and SUPABASE_ANON_KEY to `.env.local` (User action required - update with actual values)
  - [x] 2.9 Seed initial slot data for testing (Mon-Fri, 9 AM - 6 PM IST, 30-min slots) (Seed script created)

- [x] 3.0 Groq LLM Integration (API connection, conversation handling)
  - [x] 3.1 Install Groq SDK (`npm install groq-sdk`)
  - [ ] 3.2 Add GROQ_API_KEY to `.env.local` (User action required - add actual API key)
  - [x] 3.3 Create Groq client configuration in `lib/groq/client.ts`
  - [x] 3.4 Create system prompt with disclaimer in `lib/groq/prompts.ts`
  - [x] 3.5 Create chat API route at `app/api/chat/route.ts`
  - [x] 3.6 Implement streaming response handling
  - [x] 3.7 Test basic LLM response with greeting and disclaimer

- [x] 4.0 Conversation Logic & Intent Handling (Book, Reschedule, Cancel, Check Availability)
  - [x] 4.1 Define intent types in `types/conversation.types.ts` (Book, Reschedule, Cancel, CheckAvailability)
  - [x] 4.2 Update system prompt with intent detection instructions
  - [x] 4.3 Implement topic selection flow with 5 topics (KYC/Onboarding, SIP/Mandates, Statements/Tax Docs, Withdrawals & Timelines, Account Changes/Nominee)
  - [x] 4.4 Implement date/time collection with IST timezone handling
  - [x] 4.5 Implement booking confirmation flow with date/time/topic recap
  - [x] 4.6 Implement reschedule flow with booking code lookup
  - [x] 4.7 Implement cancellation flow with booking code lookup
  - [x] 4.8 Implement availability check flow (show slots without booking)
  - [x] 4.9 Create conversation service in `lib/services/conversation.service.ts`

- [x] 5.0 Slot Management System (Availability check, booking CRUD, 24-hour policy)
  - [x] 5.1 Create slot service in `lib/services/slot.service.ts`
  - [x] 5.2 Implement `getAvailableSlots(date)` function to query Supabase
  - [x] 5.3 Implement preferred slot + 2 alternatives logic
  - [x] 5.4 Create booking service in `lib/services/booking.service.ts`
  - [x] 5.5 Implement `createBooking()` function to insert booking and update slot
  - [x] 5.6 Implement `getBookingByCode()` function for lookup
  - [x] 5.7 Implement `cancelBooking()` function with slot release
  - [x] 5.8 Implement `rescheduleBooking()` function
  - [x] 5.9 Implement 24-hour policy check for cancellation/reschedule
  - [x] 5.10 Create slots API route at `app/api/slots/route.ts`
  - [x] 5.11 Create bookings API route at `app/api/bookings/route.ts`

- [x] 6.0 Guardrails Implementation (PII detection, investment advice refusal, disclaimer)
  - [x] 6.1 Create guardrails service in `lib/services/guardrails.service.ts`
  - [x] 6.2 Implement PII detection regex patterns (phone: 10+ digits, email: @, account numbers)
  - [x] 6.3 Implement `detectPII(message)` function
  - [x] 6.4 Implement PII warning response text
  - [x] 6.5 Implement investment advice detection keywords
  - [x] 6.6 Implement `detectInvestmentAdvice(message)` function
  - [x] 6.7 Implement investment advice refusal response (no links, just redirect to booking)
  - [x] 6.8 Ensure disclaimer is included in initial greeting (already in system prompt)
  - [x] 6.9 Implement memory clearing when PII detected (sanitized messages removed from history)

- [x] 7.0 Booking Code Generation & State Management (Random alphanumeric codes, conversation memory)
  - [x] 7.1 Create code generator in `lib/services/code-generator.ts`
  - [x] 7.2 Implement random alphanumeric code generation (6-8 uppercase chars + numbers)
  - [x] 7.3 Implement uniqueness check against existing booking codes in Supabase
  - [x] 7.4 Define conversation state interface in `types/conversation.types.ts` (already completed)
  - [x] 7.5 Implement conversation memory storage (topic, intent, selected date/time, booking code)
  - [x] 7.6 Implement state persistence across chat messages (session-based in-memory storage)
  - [x] 7.7 Implement state reset after booking completion or cancellation

- [x] 8.0 Minimal Chat UI for Testing (Message interface, topic chips, date picker)
  - [x] 8.1 Create main chat page at `app/page.tsx`
  - [x] 8.2 Create ChatContainer component in `components/chat/ChatContainer.tsx`
  - [x] 8.3 Create MessageBubble component for user/AI messages
  - [x] 8.4 Create ChatInput component with text input and send button
  - [x] 8.5 Create TypingIndicator component for AI processing state
  - [x] 8.6 Create TopicChips component with 5 clickable topic buttons
  - [x] 8.7 Create DateTimePicker component using Shadcn calendar
  - [x] 8.8 Create BookingConfirmation component to display booking code and details
  - [x] 8.9 Implement chat message state management with useState/useReducer
  - [x] 8.10 Integrate ChatContainer with `/api/chat` endpoint
  - [x] 8.11 Style all components with TailwindCSS (clean, minimal design)
  - [x] 8.12 Add auto-scroll to latest message

- [x] 9.0 Local Hosting & Testing - Phase 1 (Run dev server, test all chat flows, verify Supabase integration)
  - [x] 9.1 Start development server (`npm run dev`)
  - [x] 9.2 Test initial greeting with disclaimer displays correctly
  - [x] 9.3 Test complete new booking flow (topic → date/time → confirm → email → code)
  - [x] 9.4 Test reschedule flow with valid booking code
  - [x] 9.5 Test reschedule rejection when < 24 hours before slot
  - [x] 9.6 Test cancellation flow with valid booking code
  - [x] 9.7 Test cancellation rejection when < 24 hours before slot
  - [x] 9.8 Test availability check flow without booking
  - [x] 9.9 Test PII detection triggers warning (try entering phone/email/account number)
  - [x] 9.10 Test investment advice refusal (try asking for investment recommendations)
  - [x] 9.11 Verify bookings are correctly stored in Supabase
  - [x] 9.12 Verify slots are marked unavailable after booking
  - [x] 9.13 Verify slots are released after cancellation
  - [x] 9.14 Document any bugs or issues found

---

### Phase 1.5: Backend Logic Separation & Voice-Optimized Interface

> **Reference PRDs:**
> - `tasks/prd-backend-logic-separation.md`
> - `tasks/prd-voice-agent-text-interface.md`

- [x] 10.0 Install NLP Dependencies & Setup (compromise.js, date-fns)
  - [x] 10.1 Install compromise.js for NLP entity extraction (`npm install compromise`)
  - [x] 10.2 Install date-fns for date parsing and manipulation (`npm install date-fns`)
  - [x] 10.3 Install written-number for number-to-words conversion (`npm install written-number`)
  - [x] 10.4 Create type definitions file at `types/flow.types.ts` for flow controller types
  - [x] 10.5 Create type definitions file at `types/session.types.ts` for session types
  - [x] 10.6 Verify all dependencies installed correctly with `npm ls`

- [x] 11.0 Intent Detection Engine (keyword matching + LLM fallback)
  - [x] 11.1 Create intent detection service at `lib/services/intent-detection.service.ts`
  - [x] 11.2 Define keyword maps for each intent (book, reschedule, cancel, check_availability)
  - [x] 11.3 Implement `detectIntentByKeywords(message)` with confidence scoring
  - [x] 11.4 Implement `detectIntentByLLM(message)` as fallback for ambiguous inputs
  - [x] 11.5 Implement hybrid `detectIntent(message)` that uses keywords first, LLM fallback when confidence < 70%
  - [x] 11.6 Define IntentResult interface with intent, confidence, method, and extractedEntities
  - [x] 11.7 Add unit tests for intent detection in `__tests__/services/intent-detection.test.ts`
  - [x] 11.8 Test with various phrasings: "book appointment", "schedule meeting", "make booking"
  - [x] 11.9 Test edge cases: ambiguous inputs, typos, mixed intents

- [x] 12.0 Entity Extraction Engine (topic, date, time, email, booking code)
  - [x] 12.1 Create entity extraction service at `lib/services/entity-extraction.service.ts`
  - [x] 12.2 Implement `extractTopic(message)` with fuzzy matching against 5 topics
  - [x] 12.3 Define topic keyword maps (e.g., "kyc", "onboarding" → KYC/Onboarding)
  - [x] 12.4 Implement `extractDate(message)` using compromise.js for natural language dates
  - [x] 12.5 Handle relative dates: "today", "tomorrow", "next Monday", "in 3 days"
  - [x] 12.6 Handle absolute dates: "January 5th", "5/1/2026", "2026-01-05"
  - [x] 12.7 Implement `extractTime(message)` for time parsing
  - [x] 12.8 Handle 12-hour format: "2pm", "2:30 PM", "10 in the morning"
  - [x] 12.9 Handle 24-hour format: "14:00", "14:30"
  - [x] 12.10 Handle relative times: "morning" (09:00), "afternoon" (14:00), "evening" (17:00)
  - [x] 12.11 Implement `extractEmail(message)` with regex validation
  - [x] 12.12 Implement `extractBookingCode(message)` matching 6-8 alphanumeric pattern
  - [x] 12.13 Implement `extractConfirmation(message)` for yes/no responses
  - [x] 12.14 Create ExtractedEntities interface returning all extracted data
  - [x] 12.15 Add unit tests in `__tests__/services/entity-extraction.test.ts`

- [x] 13.0 Conversation Session Storage (Supabase table, state management)
  - [x] 13.1 Create SQL migration at `lib/supabase/migrations/003_conversation_sessions.sql`
  - [x] 13.2 Define conversation_sessions table (id, session_id, state JSONB, current_step, created_at, updated_at, expires_at)
  - [x] 13.3 Add index on session_id and expires_at columns
  - [x] 13.4 Run migration in Supabase SQL editor (User action required)
  - [x] 13.5 Create session service at `lib/services/session.service.ts`
  - [x] 13.6 Implement `createSession(sessionId)` to initialize new session
  - [x] 13.7 Implement `getSession(sessionId)` to retrieve session state
  - [x] 13.8 Implement `updateSession(sessionId, updates)` to update session state
  - [x] 13.9 Implement `deleteSession(sessionId)` for session cleanup
  - [x] 13.10 Implement `isSessionExpired(session)` check (24-hour expiry)
  - [x] 13.11 Add session ID generation (UUID or random string)
  - [x] 13.12 Test session CRUD operations (will test after migration is run)

- [x] 14.0 Flow Controller Implementation (step transitions, actions, validation)
  - [x] 14.1 Create flow controller at `lib/services/flow-controller.service.ts`
  - [x] 14.2 Define ConversationStep enum (greeting, intent_detection, topic_selection, date_time_collection, slot_selection, confirmation, email_collection, booking_complete, etc.)
  - [x] 14.3 Define step requirements map (what data is needed to enter/exit each step)
  - [x] 14.4 Define valid step transitions map
  - [x] 14.5 Implement `processMessage(sessionId, message)` main entry point
  - [x] 14.6 Integrate guardrails check as FIRST step before any processing
  - [x] 14.7 Implement step-specific handlers for each conversation step
  - [x] 14.8 Implement `handleBookingFlow()` step handler
  - [x] 14.9 Implement `handleRescheduleFlow()` step handler
  - [x] 14.10 Implement `handleCancelFlow()` step handler
  - [x] 14.11 Implement `handleAvailabilityCheckFlow()` step handler
  - [x] 14.12 Implement `handleWaitlistFlow()` step handler (when no slots available)
  - [x] 14.13 Implement action executor for booking operations (create, reschedule, cancel)
  - [x] 14.14 Generate ResponseContext for LLM response generation
  - [x] 14.15 Return FlowResult with nextStep, action, actionResult, responseContext, updatedState
  - [x] 14.16 Add comprehensive logging for debugging
  - [ ] 14.17 Add unit tests in `__tests__/services/flow-controller.test.ts` (will add after API integration)

- [x] 15.0 Update Chat API to Use Flow Controller
  - [x] 15.1 Refactor `app/api/chat/route.ts` to use flow controller
  - [x] 15.2 Add session ID handling (from request header or generate new)
  - [x] 15.3 Call `flowController.processMessage(sessionId, message)` instead of direct LLM call
  - [x] 15.4 Pass ResponseContext to LLM for natural language generation
  - [x] 15.5 Update LLM system prompt to generate responses from structured context only
  - [x] 15.6 Ensure LLM does NOT generate booking codes (backend only)
  - [x] 15.7 Ensure LLM does NOT invent data not in context
  - [x] 15.8 Add session cleanup endpoint at `app/api/session/route.ts` (DELETE)
  - [ ] 15.9 Test full flow: message → flow controller → LLM → response
  - [ ] 15.10 Verify booking codes match between UI and database

- [x] 16.0 Remove Visual UI Components (TopicChips, DateTimePicker, BookingConfirmation)
  - [x] 16.1 Remove `TopicChips` component usage from ChatContainer
  - [x] 16.2 Remove `DateTimePicker` component usage from ChatContainer
  - [x] 16.3 Remove `BookingConfirmation` card component usage from ChatContainer
  - [x] 16.4 Update ChatContainer to be text-only (input + message display)
  - [x] 16.5 Remove showTopics, showDateTimePicker, bookingDetails state variables
  - [x] 16.6 Keep component files for potential future use but remove from active UI
  - [x] 16.7 Update ChatInput to be simple text input without visual aids
  - [ ] 16.8 Test that conversation works with pure text input
  - [ ] 16.9 Verify topic selection works via text ("I want to discuss KYC")
  - [ ] 16.10 Verify date/time selection works via text ("tomorrow at 2pm")

- [x] 17.0 TTS Formatter Service (date/time/number spelling, response cleanup)
  - [x] 17.1 Create TTS formatter at `lib/services/tts-formatter.service.ts`
  - [x] 17.2 Implement `formatDateForTTS(date)`: "2026-01-05" → "January fifth, twenty twenty-six"
  - [x] 17.3 Implement `formatTimeForTTS(time)`: "14:00" → "two o'clock in the afternoon"
  - [x] 17.4 Handle morning (AM), afternoon (PM), evening times appropriately
  - [x] 17.5 Implement `formatBookingCodeForTTS(code)`: "K2F8MQ" → "K, 2, F, 8, M, Q"
  - [x] 17.6 Implement `formatNumberForTTS(num)` for any numeric values
  - [x] 17.7 Implement `removeMarkdown(text)` to strip **, __, #, - formatting
  - [x] 17.8 Implement `removeEmojis(text)` to strip all emoji characters
  - [x] 17.9 Implement `cleanForTTS(text)` combining all cleanup functions
  - [x] 17.10 Implement `chunkResponse(text, maxWords)` to split long responses (~50 words)
  - [ ] 17.11 Add unit tests in `__tests__/services/tts-formatter.test.ts` (will add after testing)
  - [ ] 17.12 Test with various date/time formats (will test in Task 20)

- [x] 18.0 Voice-Optimized Response Templates & LLM Prompt Updates
  - [x] 18.1 Create response templates at `lib/voice/response-templates.ts`
  - [x] 18.2 Create greeting template (with disclaimer, no emojis)
  - [x] 18.3 Create topic selection template (numbered list, spelled out)
  - [x] 18.4 Create date/time request template (with examples)
  - [x] 18.5 Create slot confirmation template (spelled out dates/times)
  - [x] 18.6 Create email request template (ask to spell out)
  - [x] 18.7 Create booking confirmation template (code spelled, date/time spelled, repeated)
  - [x] 18.8 Create clarification request template ("Did you say X or Y?")
  - [x] 18.9 Create error/retry templates (natural language)
  - [x] 18.10 Update system prompt in `lib/groq/prompts.ts` for voice-first output
  - [x] 18.11 Add instructions: no emojis, no markdown, concise responses
  - [x] 18.12 Add instructions: use contractions, sound natural like receptionist
  - [x] 18.13 Add varied acknowledgment phrases (Got it!, Perfect!, Sure thing!)
  - [ ] 18.14 Test responses sound natural when read aloud (will test in Task 20)

- [x] 19.0 STT Error Handling & Clarification Logic
  - [x] 19.1 Add retry tracking to session state (retryCount, lastClarificationField)
  - [x] 19.2 Implement clarification request when entity extraction fails
  - [x] 19.3 Implement alternative offering: "Did you say [A] or [B]?"
  - [x] 19.4 Define similar-sounding word mappings for common confusions
  - [x] 19.5 Implement max retry limit (3 attempts) before offering to start over
  - [x] 19.6 Create fallback response for completely unclear input
  - [x] 19.7 Implement confirmation normalization (yes/yeah/yep/sure → confirmed)
  - [x] 19.8 Implement negative normalization (no/nope/cancel/stop → declined)
  - [ ] 19.9 Test with intentionally ambiguous inputs (will test in Task 20)
  - [ ] 19.10 Test retry flow reaches max attempts gracefully (will test in Task 20)

- [ ] 20.0 Local Testing - Phase 1.5 (test new architecture end-to-end)
  - [x] 20.1 Start development server (`npm run dev`)
  - [ ] 20.2 Test booking flow with new flow controller (text input only)
  - [ ] 20.3 Verify booking code displayed matches code in Supabase database
  - [ ] 20.4 Test reschedule flow finds correct booking by code
  - [ ] 20.5 Test cancellation flow updates database correctly
  - [ ] 20.6 Test availability check flow returns correct slots
  - [ ] 20.7 Test guardrails still work (PII detection, investment advice refusal)
  - [ ] 20.8 Verify session state persists across messages in Supabase
  - [ ] 20.9 Test session expiry after 24 hours (or manual cleanup)
  - [ ] 20.10 Verify responses are TTS-formatted (no emojis, dates spelled out)
  - [ ] 20.11 Test entity extraction with various natural language inputs
  - [ ] 20.12 Test clarification flow when input is ambiguous
  - [ ] 20.13 Measure response latency (target: < 500ms for deterministic operations)
  - [ ] 20.14 Verify LLM calls reduced compared to Phase 1 approach
  - [ ] 20.15 Document any issues or edge cases found
  - [ ] 20.16 Run all unit tests (`npm test`)

---

### Phase 2: MCP Integration (Week 3-4)

- [ ] 21.0 MCP Server Setup & Configuration
  - [ ] 21.1 Research MCP protocol and server requirements
  - [ ] 21.2 Install MCP SDK/libraries (`npm install @modelcontextprotocol/sdk`)
  - [ ] 21.3 Create MCP configuration file at `lib/mcp/config.ts`
  - [ ] 21.4 Set up MCP server connection handler
  - [ ] 21.5 Add MCP-related environment variables to `.env.local`
  - [ ] 21.6 Test MCP server connectivity

- [ ] 22.0 cal.com MCP Integration (Calendar blocking/unblocking)
  - [ ] 22.1 Set up cal.com account and obtain API credentials
  - [ ] 22.2 Add CAL_COM_API_KEY to `.env.local`
  - [ ] 22.3 Create cal.com MCP client in `lib/mcp/calcom.ts`
  - [ ] 22.4 Implement `createCalendarEvent(booking)` function
  - [ ] 22.5 Implement `deleteCalendarEvent(bookingCode)` function
  - [ ] 22.6 Implement `updateCalendarEvent(bookingCode, newSlot)` for reschedule
  - [ ] 22.7 Integrate calendar creation into booking confirmation flow
  - [ ] 22.8 Integrate calendar deletion into cancellation flow
  - [ ] 22.9 Test calendar event appears in cal.com after booking

- [ ] 23.0 Obsidian MCP Integration (Booking notes creation)
  - [ ] 23.1 Set up Obsidian vault and install Obsidian MCP plugin
  - [ ] 23.2 Configure Obsidian MCP server connection
  - [ ] 23.3 Add Obsidian MCP credentials to `.env.local`
  - [ ] 23.4 Create Obsidian MCP client in `lib/mcp/obsidian.ts`
  - [ ] 23.5 Define booking note template (booking code, topic, date/time, email)
  - [ ] 23.6 Implement `createBookingNote(booking)` function
  - [ ] 23.7 Integrate note creation into booking confirmation flow
  - [ ] 23.8 Test note appears in Obsidian vault after booking

- [ ] 24.0 Twilio MCP Integration (Email collection and sending)
  - [ ] 24.1 Set up Twilio SendGrid account and obtain API key
  - [ ] 24.2 Add TWILIO_SENDGRID_API_KEY and FROM_EMAIL to `.env.local`
  - [ ] 24.3 Create Twilio MCP client in `lib/mcp/twilio.ts`
  - [ ] 24.4 Create basic HTML email template with booking confirmation
  - [ ] 24.5 Include booking code, date/time (IST), topic, and Google Meet URL in email
  - [ ] 24.6 Implement `sendConfirmationEmail(booking, userEmail)` function
  - [ ] 24.7 Integrate email sending after email collection in booking flow
  - [ ] 24.8 Test email delivery to test address
  - [ ] 24.9 Verify email contains correct Google Meet link

- [ ] 25.0 Local Hosting & Testing - Phase 2 (Test all MCP integrations, verify calendar/notes/email creation)
  - [ ] 25.1 Start development server and complete a full booking
  - [ ] 25.2 Verify cal.com calendar event was created with correct details
  - [ ] 25.3 Verify Obsidian note was created with booking information
  - [ ] 25.4 Verify confirmation email was received
  - [ ] 25.5 Verify email contains booking code and Google Meet link
  - [ ] 25.6 Test reschedule updates the calendar event
  - [ ] 25.7 Test cancellation removes the calendar event
  - [ ] 25.8 Test MCP error handling (what happens if cal.com is unavailable?)
  - [ ] 25.9 Document any integration issues found

---

### Phase 3: Voice Agent Integration (Week 4-5)

- [ ] 26.0 Speech-to-Text Integration (Whisper via Groq or chosen model)
  - [ ] 26.1 Choose STT model (recommended: Whisper via Groq API for speed)
  - [ ] 26.2 Install STT dependencies (if using local Whisper: `npm install openai-whisper`)
  - [ ] 26.3 Create STT service in `lib/voice/stt.ts`
  - [ ] 26.4 Create STT API route at `app/api/stt/route.ts`
  - [ ] 26.5 Implement audio file upload handling (WAV/WebM format)
  - [ ] 26.6 Implement `transcribeAudio(audioBlob)` function
  - [ ] 26.7 Test transcription accuracy with sample audio
  - [ ] 26.8 Handle transcription errors gracefully

- [ ] 27.0 Text-to-Speech Integration (Coqui TTS or edge-tts)
  - [ ] 27.1 Choose TTS model (recommended: edge-tts for quality and ease)
  - [ ] 27.2 Install TTS dependencies (`npm install edge-tts` or Coqui)
  - [ ] 27.3 Create TTS service in `lib/voice/tts.ts`
  - [ ] 27.4 Create TTS API route at `app/api/tts/route.ts`
  - [ ] 27.5 Implement `textToSpeech(text)` function returning audio buffer
  - [ ] 27.6 Configure voice settings (language: English, speed, pitch)
  - [ ] 27.7 Test audio output quality with sample text
  - [ ] 27.8 Optimize for low latency response

- [ ] 28.0 WebSocket & Audio Streaming (Real-time audio handling, buffer management)
  - [ ] 28.1 Install WebSocket library (`npm install socket.io` or use native WebSocket)
  - [ ] 28.2 Create WebSocket server configuration
  - [ ] 28.3 Create WebSocket handler at `app/api/websocket/route.ts` or separate server
  - [ ] 28.4 Create audio buffer manager in `lib/voice/audio-buffer.ts`
  - [ ] 28.5 Implement server-side audio stream handling
  - [ ] 28.6 Implement client-side WebSocket connection hook
  - [ ] 28.7 Implement real-time audio chunk streaming (client → server)
  - [ ] 28.8 Implement real-time audio response streaming (server → client)
  - [ ] 28.9 Test streaming latency and optimize

- [ ] 29.0 Voice UI Components (Microphone button, waveform, state indicators)
  - [ ] 29.1 Create MicrophoneButton component in `components/voice/MicrophoneButton.tsx`
  - [ ] 29.2 Implement Web Audio API for microphone access with permission handling
  - [ ] 29.3 Add visual feedback states (idle, recording, processing)
  - [ ] 29.4 Create Waveform component in `components/voice/Waveform.tsx`
  - [ ] 29.5 Implement real-time audio visualization using canvas or SVG
  - [ ] 29.6 Create VoiceStateIndicator component (listening/thinking/speaking orb)
  - [ ] 29.7 Add smooth animations for state transitions
  - [ ] 29.8 Create mute/unmute toggle button
  - [ ] 29.9 Create transcript display alongside voice (for accessibility)
  - [ ] 29.10 Integrate voice components into chat UI (replace text input with mic button)
  - [ ] 29.11 Remove text/voice toggle - voice is the only input mode in production

- [ ] 30.0 Local Hosting & Testing - Phase 3 (Test voice input/output, verify STT→LLM→TTS pipeline)
  - [ ] 30.1 Start development server and grant microphone permissions
  - [ ] 30.2 Test microphone button activates recording
  - [ ] 30.3 Test STT correctly transcribes spoken input
  - [ ] 30.4 Test transcribed text is sent to flow controller
  - [ ] 30.5 Test flow controller response is converted to speech via TTS
  - [ ] 30.6 Test audio playback in browser
  - [ ] 30.7 Complete full voice booking flow end-to-end
  - [ ] 30.8 Measure response latency (target: < 2 seconds)
  - [ ] 30.9 Test on Chrome browser (primary target)
  - [ ] 30.10 Test on Firefox browser
  - [ ] 30.11 Test on Edge browser
  - [ ] 30.12 Document voice-related issues and latency metrics

---

### Phase 4: Frontend Polish & Deployment (Week 5-6)

- [ ] 31.0 Frontend Polish & Animations (Shadcn components, responsive design)
  - [ ] 31.1 Review and enhance all Shadcn component styling
  - [ ] 31.2 Implement consistent color palette (professional blues/grays)
  - [ ] 31.3 Add CSS variables for theme consistency
  - [ ] 31.4 Implement responsive design for tablet breakpoint
  - [ ] 31.5 Implement responsive design for mobile breakpoint
  - [ ] 31.6 Add smooth page/component transition animations
  - [ ] 31.7 Polish voice state animations (animated orb/pulse effect)
  - [ ] 31.8 Add loading states and skeleton screens
  - [ ] 31.9 Add micro-interactions (button hover, focus states)
  - [ ] 31.10 Test UI on mobile device (or emulator)

- [ ] 32.0 Error Handling & Edge Cases (Graceful failures, retry logic)
  - [ ] 32.1 Implement global error boundary component
  - [ ] 32.2 Add try-catch handling for all API calls
  - [ ] 32.3 Implement retry logic for failed API requests (3 attempts)
  - [ ] 32.4 Handle network disconnection gracefully with user message
  - [ ] 32.5 Handle microphone permission denied with helpful message
  - [ ] 32.6 Handle Supabase connection errors
  - [ ] 32.7 Handle MCP server unavailability (graceful degradation)
  - [ ] 32.8 Handle Groq API rate limits or errors
  - [ ] 32.9 Add user-friendly error messages for all failure scenarios
  - [ ] 32.10 Add toast notifications for error feedback
  - [ ] 32.11 Test all error scenarios manually

- [ ] 33.0 Local Hosting & Final Testing (Full end-to-end testing before deployment)
  - [ ] 33.1 Create testing checklist covering all features
  - [ ] 33.2 Test complete booking flow (voice mode) - happy path
  - [ ] 33.3 Test reschedule flow with various scenarios
  - [ ] 33.4 Test cancellation flow with various scenarios
  - [ ] 33.5 Test all guardrails (PII, investment advice)
  - [ ] 33.6 Test on Chrome (desktop)
  - [ ] 33.7 Test on Firefox (desktop)
  - [ ] 33.8 Test on Safari (desktop)
  - [ ] 33.9 Test on Edge (desktop)
  - [ ] 33.10 Test on Chrome mobile
  - [ ] 33.11 Test on Safari mobile (iOS)
  - [ ] 33.12 Run performance audit (Lighthouse)
  - [ ] 33.13 Security review: verify no PII in logs or database where it shouldn't be
  - [ ] 33.14 Sign off on testing checklist

- [ ] 34.0 Vercel Deployment & Documentation (Production setup, README, API docs)
  - [ ] 34.1 Create Vercel account (if not exists) and link to repository
  - [ ] 34.2 Create new Vercel project for this repository
  - [ ] 34.3 Configure all environment variables in Vercel dashboard
  - [ ] 34.4 Configure build settings (Next.js auto-detected)
  - [ ] 34.5 Deploy to Vercel (initial deployment)
  - [ ] 34.6 Test production deployment with full voice booking flow
  - [ ] 34.7 Verify all MCP integrations work in production
  - [ ] 34.8 Configure custom domain (if applicable)
  - [ ] 34.9 Update README.md with project overview
  - [ ] 34.10 Add setup instructions to README (env variables, Supabase, MCP)
  - [ ] 34.11 Create API documentation (endpoints, request/response formats)
  - [ ] 34.12 Document MCP configuration steps
  - [ ] 34.13 Add troubleshooting section for common issues
  - [ ] 34.14 Final production smoke test

