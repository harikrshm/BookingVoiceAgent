# Product Requirements Document: Voice Booking Agent

## 1. Introduction/Overview

### Problem Statement
Users of an advisory service need an efficient, accessible way to book consultation slots with an advisor. Currently, booking requires manual coordination which is time-consuming and prone to scheduling conflicts.

### Solution
Build an AI-powered Voice Booking Agent that allows users to conversationally book, reschedule, or cancel advisor consultation slots. The agent operates through a chat interface (Phase 1) and later evolves into a full voice-enabled assistant (Phase 3+). The system integrates with calendar services, note-taking apps, and email services via MCP (Model Context Protocol) servers.

### Key Value Proposition
- **24/7 Availability**: Users can interact with the booking agent anytime
- **Natural Conversation**: AI understands context and guides users through booking
- **Automated Coordination**: Calendar blocking, email confirmations, and record-keeping happen automatically
- **Compliance-First**: Built-in guardrails for PII protection and investment advice refusal

---

## 2. Goals

| Goal | Description | Measurable Target |
|------|-------------|-------------------|
| G1 | Enable conversational booking flow | 90% of bookings completed without human intervention |
| G2 | Ensure compliance with regulations | Zero PII captured during calls, 100% disclaimer delivery |
| G3 | Reduce booking friction | Average booking time under 3 minutes |
| G4 | Provide reliable slot management | 100% calendar sync accuracy |
| G5 | Deliver MVP in aggressive timeline | Phase 1 complete in 2 weeks |

---

## 3. User Stories

### US1: New User Booking
> As a **new customer**, I want to **book an advisor consultation slot** so that I can **get help with my query topic**.

**Acceptance Criteria:**
- User hears/sees greeting with disclaimer
- User can select from predefined topics
- User receives available time slots in IST
- User receives booking confirmation with code

### US2: Existing User Rescheduling
> As an **existing customer with a booking**, I want to **reschedule my appointment** so that I can **attend at a more convenient time**.

**Acceptance Criteria:**
- User can provide booking code to retrieve appointment
- System shows current booking details
- User can select new slot from available options
- Rescheduling allowed up to 24 hours before original slot

### US3: Booking Cancellation
> As a **user with an existing booking**, I want to **cancel my appointment** so that the **slot becomes available for others**.

**Acceptance Criteria:**
- User provides booking code
- System confirms cancellation intent
- Cancellation allowed up to 24 hours before slot
- Calendar is unblocked and records updated

### US4: Availability Check
> As a **potential customer**, I want to **check available slots** so that I can **plan my schedule before committing**.

**Acceptance Criteria:**
- User can ask for availability without booking
- System shows available slots for requested date range
- No commitment required

### US5: Waitlist Registration
> As a **user**, when **no preferred slots are available**, I want to **join a waitlist** so that I can be **notified when a slot opens up**.

**Acceptance Criteria:**
- System detects no matching slots
- Offers waitlist option
- Creates waitlist hold and draft email notification

---

## 4. Functional Requirements

### 4.1 Conversation Engine

| ID | Requirement | Priority |
|----|-------------|----------|
| FR1.1 | System MUST greet user and deliver disclaimer: "This call is for general information only, not investment advice" | P0 |
| FR1.2 | System MUST recognize and categorize user intent into: Book, Reschedule, Cancel, Check Availability | P0 |
| FR1.3 | System MUST present topic selection: KYC/Onboarding, SIP/Mandates, Statements/Tax Docs, Withdrawals & Timelines, Account Changes/Nominee | P0 |
| FR1.4 | System MUST collect preferred date and time in IST timezone | P0 |
| FR1.5 | System MUST confirm topic selection before proceeding | P0 |
| FR1.6 | System MUST repeat date/time and state timezone (IST) during confirmation | P0 |
| FR1.7 | System MUST generate unique random alphanumeric booking code (6-8 chars, e.g., K2F8MQ) | P0 |
| FR1.8 | System MUST maintain conversation state/memory across messages | P0 |

### 4.2 Slot Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR2.1 | Slots MUST be 30 minutes in duration | P0 |
| FR2.2 | Slots MUST be available Monday-Friday, 9 AM - 6 PM IST only | P0 |
| FR2.3 | System MUST query Supabase backend to check slot availability | P0 |
| FR2.4 | System MUST offer user's preferred slot OR two alternative available slots | P0 |
| FR2.5 | System MUST update Supabase backend when slot is booked/cancelled | P0 |
| FR2.6 | System MUST block calendar in cal.com via MCP when booking confirmed | P1 |
| FR2.7 | Free rescheduling/cancellation MUST be allowed up to 24 hours before slot | P0 |

### 4.3 Guardrails & Compliance

| ID | Requirement | Priority |
|----|-------------|----------|
| FR3.1 | System MUST detect and refuse to process PII (phone numbers, email during conversation, account numbers) | P0 |
| FR3.2 | System MUST refuse investment advice requests and NOT provide any links or information | P0 |
| FR3.3 | System MUST NOT store or log any detected PII | P0 |
| FR3.4 | Email collection MUST only occur at final confirmation step for sending booking details | P0 |

### 4.4 MCP Integrations (Phase 2)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR4.1 | System MUST block calendar slot in cal.com using cal.com MCP server | P1 |
| FR4.2 | System MUST create booking note in Obsidian using Obsidian MCP server | P1 |
| FR4.3 | System MUST collect user's email address as input, then send confirmation email using Twilio MCP server | P1 |
| FR4.4 | System MUST use Google Meet URL format for meetings (e.g., https://meet.google.com/xfq-eokw-ggs) | P1 |
| FR4.5 | System MUST support voice input/output via MiniMax MCP server for TTS/STT | P2 |

### 4.5 Voice Agent (Phase 3)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR5.1 | System MUST support microphone input via Web Audio API | P2 |
| FR5.2 | System MUST stream audio to backend for STT processing | P2 |
| FR5.3 | System MUST convert AI responses to speech via TTS | P2 |
| FR5.4 | System MUST manage audio buffer for smooth playback | P2 |
| FR5.5 | System MUST support WebSocket for real-time audio streaming | P2 |

### 4.6 Waitlist Handling

| ID | Requirement | Priority |
|----|-------------|----------|
| FR6.1 | When no slots match user preference, system MUST offer waitlist option | P1 |
| FR6.2 | System MUST create waitlist hold entry in Supabase | P1 |
| FR6.3 | System MUST draft notification email for waitlist users (manual notification, no auto-notify for MVP) | P1 |

---

## 5. Non-Goals (Out of Scope)

| Item | Reason |
|------|--------|
| Real phone/telephony integration | Using web-based voice only; no PSTN/VoIP calls |
| Multi-advisor routing | Single advisor calendar for MVP (design for future expansion) |
| Payment processing | Consultation is free; no payment flow needed |
| User authentication/accounts | Users identified by booking code only |
| Mobile native app | Web-responsive only; no iOS/Android app |
| Investment advice or recommendations | Explicitly refused; no links or information provided |
| Multi-language support | English only for MVP |
| SMS notifications | Email only for MVP |

---

## 6. Design Considerations

### 6.1 UI/UX Requirements

#### Chat Interface (Phase 1)
- Clean, minimal chat interface for testing conversation flows
- Message bubbles distinguishing user vs AI
- Typing indicator during AI processing
- Topic selection as clickable chips/buttons
- Date/time picker component for slot selection
- Clear display of booking confirmation with code

#### Voice Interface (Phase 3+)
- Prominent microphone button with visual feedback
- Audio waveform visualization during speaking/listening
- Animated orb or visual indicator showing AI state (listening, thinking, speaking)
- Mute/unmute toggle
- Text transcript alongside voice for accessibility

### 6.2 Visual Design
- Use Shadcn UI components for consistency
- TailwindCSS for styling
- Responsive design (mobile-first)
- Professional, trustworthy color palette (blues, grays)
- Smooth animations for voice state transitions

### 6.3 Reference Designs
- Inspired by: OpenAI's ChatGPT voice mode, Vapi.ai interface, Bland.ai dashboard

---

## 7. Technical Considerations

### 7.1 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14+, React 18+, TailwindCSS, Shadcn UI |
| Backend | Next.js API Routes, Supabase (PostgreSQL) |
| AI/LLM | Groq API (Llama/Mixtral models) |
| Voice STT | OpenAI Whisper (OSS) or Deepgram |
| Voice TTS | ElevenLabs, Coqui TTS (OSS), or edge-tts |
| MCP Servers | cal.com MCP, Obsidian MCP, Twilio MCP, MiniMax MCP |
| Deployment | Vercel |
| Real-time | WebSocket (Socket.io or native) |

### 7.2 STT/TTS Recommendations (Open Source)

**Speech-to-Text (STT):**
1. **Whisper (OpenAI)** - Best accuracy, can run locally or via API
2. **Vosk** - Lightweight, offline-capable, good for real-time
3. **Deepgram** - Not fully OSS but has generous free tier, excellent streaming

**Text-to-Speech (TTS):**
1. **Coqui TTS** - High quality, multiple voices, fully open source
2. **Piper** - Fast, lightweight, good for real-time
3. **edge-tts** - Uses Microsoft Edge's TTS, free, high quality

**Recommendation:** Use **Whisper** for STT (via Groq API for speed) and **Coqui TTS** or **edge-tts** for TTS.

### 7.3 Database Schema (Supabase)

```sql
-- Slots table
CREATE TABLE slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code VARCHAR(10) UNIQUE NOT NULL,
  slot_id UUID REFERENCES slots(id),
  topic VARCHAR(100) NOT NULL,
  user_email VARCHAR(255), -- Only stored at final confirmation
  meeting_url TEXT, -- Google Meet URL format
  status VARCHAR(20) DEFAULT 'confirmed', -- confirmed, cancelled, rescheduled
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Waitlist table
CREATE TABLE waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  preferred_date DATE,
  preferred_time TIME,
  topic VARCHAR(100),
  user_email VARCHAR(255),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 7.4 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Chat UI     │  │ Voice UI    │  │ Booking Management      │  │
│  │ (Phase 1)   │  │ (Phase 3)   │  │ (Confirmation/Cancel)   │  │
│  └──────┬──────┘  └──────┬──────┘  └────────────┬────────────┘  │
└─────────┼────────────────┼──────────────────────┼───────────────┘
          │                │                      │
          ▼                ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js API Routes                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ /api/chat   │  │ /api/voice  │  │ /api/bookings           │  │
│  └──────┬──────┘  └──────┬──────┘  └────────────┬────────────┘  │
└─────────┼────────────────┼──────────────────────┼───────────────┘
          │                │                      │
          ▼                ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Core Services                                │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────────┐  │
│  │ Groq LLM   │ │ STT        │ │ TTS        │ │ State Mgmt   │  │
│  │ Integration│ │ (Whisper)  │ │ (Coqui)    │ │ (Memory)     │  │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └──────┬───────┘  │
└────────┼──────────────┼──────────────┼───────────────┼──────────┘
         │              │              │               │
         ▼              ▼              ▼               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     MCP Integrations (Phase 2)                   │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────────┐  │
│  │ cal.com    │ │ Obsidian   │ │ Twilio     │ │ Supabase     │  │
│  │ MCP        │ │ MCP        │ │ MCP        │ │ (Backend DB) │  │
│  └────────────┘ └────────────┘ └────────────┘ └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.5 Key Technical Decisions

1. **Groq API** for LLM - Chosen for speed (fastest inference) and cost-effectiveness
2. **Supabase** for backend - Real-time subscriptions, PostgreSQL, easy setup
3. **MCP Protocol** - Standardized tool integration across services
4. **WebSocket** - Required for real-time audio streaming in voice phase
5. **Vercel** - Seamless Next.js deployment with edge functions

---

## 8. Success Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Booking Completion Rate | >90% | Completed bookings / Started conversations |
| Average Booking Time | <3 minutes | Timestamp from greeting to confirmation |
| PII Detection Accuracy | 100% | Audit logs, no PII in database |
| Calendar Sync Success | 100% | cal.com events match Supabase bookings |
| User Satisfaction | >4.5/5 | Post-booking feedback (future) |
| System Uptime | 99.5% | Vercel/Supabase monitoring |
| Voice Recognition Accuracy | >95% | Correct intent detection / Total intents |

---

## 9. Project Phases & Timeline

### Phase 1: Core Conversation Engine (Week 1-2)
**Goal:** Build and test AI conversation logic without voice

| Deliverable | Description |
|-------------|-------------|
| Chat Interface | Minimal UI for testing conversations |
| Groq LLM Integration | Intent handling, topic selection, slot booking |
| State Management | Conversation memory across messages |
| Booking Code Generation | Unique NL-XXXXX format codes |
| Supabase Integration | Slot availability check, booking CRUD |
| Guardrails | PII detection, investment advice refusal |

**Exit Criteria:**
- [ ] Complete booking flow works via chat
- [ ] Rescheduling and cancellation work
- [ ] PII is detected and blocked
- [ ] Investment advice is refused with educational links

### Phase 2: MCP Integration (Week 3-4)
**Goal:** Connect external services via MCP

| Deliverable | Description |
|-------------|-------------|
| cal.com MCP | Block/unblock calendar slots |
| Obsidian MCP | Create booking notes |
| Twilio MCP | Send confirmation emails |
| Verification Tests | End-to-end booking creates all artifacts |

**Exit Criteria:**
- [ ] Calendar events created in cal.com
- [ ] Notes created in Obsidian
- [ ] Emails sent via Twilio
- [ ] All actions logged in Supabase

### Phase 3: Voice Agent Integration (Week 4-5)
**Goal:** Add voice capabilities to existing chat

| Deliverable | Description |
|-------------|-------------|
| STT Integration | Whisper or chosen model |
| TTS Integration | Coqui/edge-tts |
| WebSocket Streaming | Real-time audio handling |
| Audio Buffer Management | Smooth playback |
| Voice UI Components | Microphone, waveform, state indicators |

**Exit Criteria:**
- [ ] Voice input works in browser
- [ ] AI responses play as audio
- [ ] Latency is acceptable (<2s response)

### Phase 4: Frontend Polish & Deployment (Week 5-6)
**Goal:** Production-ready UI and deployment

| Deliverable | Description |
|-------------|-------------|
| Polished UI | Shadcn components, animations |
| Responsive Design | Mobile-friendly |
| Error Handling | Graceful failures, retry logic |
| Vercel Deployment | Production environment |
| Documentation | Setup guide, API docs |

**Exit Criteria:**
- [ ] Deployed to Vercel
- [ ] Works on mobile browsers
- [ ] All error states handled
- [ ] Documentation complete

---

## 10. Open Questions

| # | Question | Status | Resolution |
|---|----------|--------|------------|
| Q1 | What is the sample meeting URL format to use? | ✅ Resolved | Google Meet format: https://meet.google.com/xfq-eokw-ggs |
| Q2 | Are there specific educational links for investment queries? | ✅ Resolved | No - Voice agent provides NO links or information, only booking |
| Q3 | What email template should be used for confirmations? | ✅ Resolved | Basic HTML format with confirmation details and meeting link (to be provided during development) |
| Q4 | Should waitlist users get automated notifications when slots open? | ✅ Resolved | No - Not for MVP |
| Q5 | Is there a maximum number of bookings per user? | ✅ Resolved | No - Unlimited bookings per user |
| Q6 | What happens if user provides PII despite warnings? | ✅ Resolved | Warn user and clear PII from memory |
| Q7 | Should there be a booking history view for users? | ✅ Resolved | Out of scope for MVP |

---

## Appendix A: Sample Conversation Flows

### A.1 Happy Path - New Booking
```
AI: "Hello! Welcome to the Advisor Booking Service. Please note that this 
     service is for general information only and does not provide investment 
     advice. How can I help you today?"

User: "I want to book an advisor call"

AI: "Great! I'd be happy to help you book a consultation. Please select 
     the topic you'd like to discuss:
     1. KYC/Onboarding
     2. SIP/Mandates
     3. Statements/Tax Docs
     4. Withdrawals & Timelines
     5. Account Changes/Nominee"

User: "Number 5, nominee changes"

AI: "You've selected Account Changes/Nominee. Is that correct?"

User: "Yes"

AI: "Perfect! Our advisor slots are available Monday-Friday, 9 AM to 6 PM IST.
     Each session is 30 minutes. What date and time would you prefer?"

User: "Tomorrow at 2pm"

AI: "Let me check availability for Tuesday, January 6th at 2:00 PM IST...
     Great news! That slot is available. I can also offer:
     - Tuesday, January 6th at 3:00 PM IST
     - Wednesday, January 7th at 10:00 AM IST
     
     Would you like to book Tuesday, January 6th at 2:00 PM IST?"

User: "Yes, book the 2pm slot"

AI: "Excellent! To confirm your booking:
     📅 Date: Tuesday, January 6th, 2026
     🕐 Time: 2:00 PM IST (Indian Standard Time)
     📋 Topic: Account Changes/Nominee
     
     Is this correct?"

User: "Yes"

AI: "Your booking is confirmed! 
     🎫 Booking Code: K2F8MQ
     
     To send you the meeting link and confirmation details, please provide 
     your email address."

User: "john@example.com"

AI: "Thank you! A confirmation email has been sent to john@example.com with 
     your Google Meet link. Please save your booking code K2F8MQ for any 
     future changes. Is there anything else I can help you with?"
```

### A.2 PII Detection
```
User: "My account number is 12345678"

AI: "I noticed you shared what appears to be an account number. For your 
     security, please don't share personal account information in this chat. 
     I've cleared this from our conversation. How can I help you today?"
```

### A.3 Investment Advice Refusal
```
User: "Should I invest in mutual funds right now?"

AI: "I'm sorry, but I'm not able to provide investment advice or information. 
     This service is only for booking advisor consultations. 
     Would you like to book a consultation with our advisor instead?"
```

---

## Appendix B: Booking Code Format

- Format: Fully random alphanumeric string
- Length: 6-8 characters (A-Z, 0-9)
- Examples: A4789X, K2F8MQ, 7YQ3PZ, BX92KL
- Must be unique across all bookings
- Case-insensitive for user input

---

*Document Version: 1.0*
*Created: January 3, 2026*
*Author: AI Assistant*
*Status: Draft - Pending User Approval*

