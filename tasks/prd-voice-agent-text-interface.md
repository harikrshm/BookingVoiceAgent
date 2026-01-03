# PRD: Voice-Optimized Conversation Interface

## Document Info
- **Feature Name:** Voice-Optimized Conversation Interface
- **Created:** January 3, 2026
- **Status:** Draft
- **Priority:** High
- **Depends On:** prd-backend-logic-separation.md

---

## 1. Introduction/Overview

### Problem Statement
The current chat interface includes multiple UI elements that are incompatible with voice agent integration:
- Topic selection chips (visual buttons)
- Date/time picker (calendar widget)
- Booking confirmation card (visual component)

The final product is a **voice agent**. The text chat interface exists only as a development/testing tool before STT/TTS integration. All responses must be designed for voice output from the start.

For voice agent deployment with TTS (Text-to-Speech) and STT (Speech-to-Text), the interface must be:
- **Text-in, text-out only:** No visual UI elements (text interface is for testing only)
- **TTS-optimized:** All responses designed to be spoken naturally
- **STT-compatible:** Handle speech recognition limitations gracefully
- **Concise:** Shorter responses for natural voice conversation

### Solution
Build a voice-first conversation interface:
- Remove all visual UI components (topic chips, date picker, confirmation cards)
- All responses formatted for TTS from day one
- Natural conversation patterns optimized for spoken interaction
- Handle STT errors gracefully with alternatives
- Chunk longer responses for natural speech flow

**Note:** The text input interface during development is purely for testing the conversation logic before voice models are integrated. It is NOT a separate "text mode" — it's a development stepping stone to the final voice agent.

---

## 2. Goals

1. **Voice-First Design:** All responses designed for TTS from day one
2. **Remove Visual UI:** Eliminate topic chips, date pickers, confirmation cards
3. **TTS Optimization:** All responses speakable naturally by TTS engines
4. **STT Compatibility:** Handle common speech recognition errors
5. **Natural Conversation:** Sound like a human receptionist, not a robot
6. **Response Efficiency:** Soft limit of ~50 words with chunking for longer content
7. **Graceful Fallbacks:** Offer alternatives when input is unclear

---

## 3. User Stories

### US-1: Voice-Ready Conversation
**As a** user speaking to the voice agent  
**I want** the responses to sound natural when spoken  
**So that** the conversation feels like talking to a human

**Acceptance Criteria:**
- No visual elements in responses (no buttons, no clickable links)
- Numbers and dates are spelled out for clear TTS pronunciation
- Responses are concise and conversational
- No emojis in TTS mode (optional in text-only mode)

### US-2: Handling Unclear Input
**As a** user whose speech was misrecognized  
**I want** the system to offer alternatives  
**So that** I can clarify without repeating everything

**Acceptance Criteria:**
- System offers alternatives: "Did you say X or Y?"
- System allows corrections: "No, I meant..."
- System doesn't fail on first misunderstanding

### US-3: Efficient Information Delivery
**As a** user listening to voice responses  
**I want** information delivered in digestible chunks  
**So that** I can process and respond naturally

**Acceptance Criteria:**
- Long lists are broken into chunks
- User can ask for repetition
- Critical information (booking code) is repeated

### US-4: Contextual Strictness
**As a** user providing booking details  
**I want** the system to be strict about critical info  
**So that** my booking is accurate

**Acceptance Criteria:**
- System confirms critical data (date, time, email)
- System is flexible with casual conversation
- System validates before finalizing booking

---

## 4. Functional Requirements

### 4.1 UI Element Removal

**FR-4.1.1:** Remove the following visual UI components permanently:
- `TopicChips` - Replace with numbered list spoken by agent
- `DateTimePicker` - Accept natural language date/time via voice/text
- `BookingConfirmation` - Replace with spoken/text confirmation

**FR-4.1.2:** The interface MUST be voice-first with only these elements:
- Text input field (temporary for testing, replaced by mic button with STT)
- Text output area (shows transcript of conversation)
- Microphone button (Phase 3: for voice input)
- Visual transcript for accessibility (always visible)

**FR-4.1.3:** There is NO separate "text mode" — the text interface is a development tool only. All responses are formatted for voice output regardless of input method.

### 4.2 TTS-Optimized Response Formatting

**FR-4.2.1:** Numbers MUST be spelled out:
| Type | Input | TTS Output |
|------|-------|------------|
| Booking Code | K2F8MQ | "K, 2, F, 8, M, Q" (letter by letter) |
| Date | 2026-01-05 | "January fifth, twenty twenty-six" |
| Time | 14:00 | "two o'clock in the afternoon" |
| Phone | 9876543210 | "nine eight seven six five four three two one zero" |

**FR-4.2.2:** Response formatting rules (always applied):
- No markdown formatting (**, __, #, -)
- No emojis (not speakable by TTS)
- No URLs (describe instead: "I'll send you a confirmation email")
- No special characters that TTS can't pronounce

**FR-4.2.3:** Date/Time formatting for TTS:
```typescript
function formatDateForTTS(date: string): string {
  // "2026-01-05" → "January fifth, twenty twenty-six"
}

function formatTimeForTTS(time: string): string {
  // "14:00" → "two o'clock in the afternoon"
  // "14:30" → "two thirty in the afternoon"
  // "09:00" → "nine o'clock in the morning"
}
```

**FR-4.2.4:** Booking code MUST be spelled letter-by-letter:
```typescript
function formatBookingCodeForTTS(code: string): string {
  // "K2F8MQ" → "K, 2, F, 8, M, Q"
  return code.split('').join(', ')
}
```

### 4.3 Response Length & Chunking

**FR-4.3.1:** Soft word limit of 50 words per response chunk

**FR-4.3.2:** Chunking rules:
- Split at natural pause points (sentences, list items)
- End chunks with continuation cues ("Would you like me to continue?")
- Allow user to interrupt or skip

**FR-4.3.3:** Long content chunking strategy:
```typescript
interface ChunkedResponse {
  chunks: string[]
  totalChunks: number
  currentChunk: number
  hasMore: boolean
}
```

**FR-4.3.4:** Available slots MUST be presented as:
```
"I found three available times. 
The first option is two o'clock in the afternoon.
The second option is three thirty in the afternoon.
The third option is four o'clock in the afternoon.
Which would you prefer?"
```

NOT:
```
"Available slots:
• 14:00
• 15:30
• 16:00"
```

### 4.4 Natural Conversation Style

**FR-4.4.1:** Response style MUST be:
- Natural and conversational (like a human receptionist)
- Warm but professional
- Uses contractions ("I'll", "you're", "that's")
- Avoids robotic phrases ("Processing your request...")

**FR-4.4.2:** Conversation patterns:
| Robotic | Natural |
|---------|---------|
| "Please provide your email address." | "Could you share your email address?" |
| "Your booking has been created." | "Great, I've got your booking all set up!" |
| "Error: Invalid date format." | "I didn't quite catch that date. Could you say it again?" |
| "Affirmative. Proceeding." | "Sure thing!" |

**FR-4.4.3:** Acknowledgment phrases (varied):
- "Got it!"
- "Perfect!"
- "Sure thing!"
- "Absolutely!"
- "No problem!"

**FR-4.4.4:** Transition phrases (varied):
- "Now, let me ask you..."
- "Alright, next up..."
- "Moving along..."
- "Great, so..."

### 4.5 Input Handling (Contextual Strictness)

**FR-4.5.1:** Strict validation for critical information:
- **Date:** Must be valid and in the future
- **Time:** Must be within business hours
- **Email:** Must be valid format
- **Booking Code:** Must match format and exist in DB

**FR-4.5.2:** Flexible handling for casual input:
- **Intent:** Accept variations ("book", "schedule", "make an appointment")
- **Topic:** Accept keywords ("SIP", "mandate", "systematic investment")
- **Confirmation:** Accept variations ("yes", "yeah", "sure", "yep", "correct")

**FR-4.5.3:** Confirmation required for:
- Final booking details (before email collection)
- Cancellation (before executing)
- Rescheduling (before executing)

**FR-4.5.4:** Input normalization:
```typescript
// Normalize confirmation responses
const POSITIVE_RESPONSES = ['yes', 'yeah', 'yep', 'sure', 'correct', 'right', 'okay', 'ok', 'confirm', 'proceed']
const NEGATIVE_RESPONSES = ['no', 'nope', 'nah', 'cancel', 'stop', 'wait', 'hold on', 'not yet']
```

### 4.6 STT Error Handling & Alternatives

**FR-4.6.1:** When input is unclear, offer alternatives:
```
User: "mumbled/unclear"
Agent: "I didn't quite catch that. Did you say 'SIP' or 'KYC'?"
```

**FR-4.6.2:** Alternative offering patterns:
```typescript
interface ClarificationRequest {
  type: 'topic' | 'date' | 'time' | 'confirmation' | 'general'
  possibleOptions?: string[]
  askToRepeat: boolean
}
```

**FR-4.6.3:** STT-specific handling:
- Similar-sounding words: "two" vs "to" vs "too"
- Homophones: "for" vs "four"
- Partial words: "SIP" might be heard as "sip" or "slip"

**FR-4.6.4:** Fallback responses:
| Scenario | Response |
|----------|----------|
| Completely unclear | "Sorry, I didn't catch that. Could you say that again?" |
| Partial understanding | "I heard [partial]. Did you mean [option A] or [option B]?" |
| Multiple possibilities | "Just to make sure, did you say [A], [B], or something else?" |

**FR-4.6.5:** Retry limits:
- Maximum 3 retries for same information
- After 3 retries: "I'm having trouble understanding. Would you like to try a different way or start over?"

### 4.7 Response Templates

All responses are formatted for voice output. These templates are used regardless of whether input comes from text (during testing) or voice (production).

**FR-4.7.1:** Greeting:
```
"Hello! Welcome to the Advisor Booking Service. 
Just so you know, this is for general information only, not investment advice.
How can I help you today? You can book a new appointment, reschedule, or cancel an existing one."
```

**FR-4.7.2:** Topic selection:
```
"Great! I can help you book an appointment. 
We have five topics available.
Number one: K Y C and Onboarding.
Number two: S I P and Mandates.
Number three: Statements and Tax Documents.
Number four: Withdrawals and Timelines.
Number five: Account Changes and Nominee updates.
Which topic would you like to discuss?"
```

**FR-4.7.3:** Date/time request:
```
"Perfect, you've selected [topic].
When would you like to schedule your appointment?
You can say something like 'tomorrow at two p m' or 'next Monday morning'."
```

**FR-4.7.4:** Slot confirmation:
```
"I found an available slot for [spelled-out date] at [spelled-out time].
I also have alternatives at [time 2] and [time 3].
Would you like to go with [preferred time], or would you prefer one of the alternatives?"
```

**FR-4.7.5:** Email request:
```
"Wonderful! Your appointment is almost ready.
I just need your email address to send you the confirmation.
Please spell it out or say it slowly."
```

**FR-4.7.6:** Booking confirmation:
```
"Your booking is confirmed!
Your booking code is [spelled letter by letter].
That's [repeat code].
Your appointment is on [spelled-out date] at [spelled-out time].
I'll send the details to your email.
Is there anything else I can help you with?"
```

**FR-4.7.7:** Clarification request:
```
"I didn't quite catch that.
Did you say [option A] or [option B]?"
```

### 4.8 Session Context

**FR-4.8.1:** Track conversation state:
```typescript
interface VoiceSessionState extends ConversationSession {
  retryCount: number
  lastClarificationField?: string
  chunkedResponseQueue?: string[]
  inputMethod: 'text' | 'voice' // For logging/analytics only, not for response formatting
}
```

**FR-4.8.2:** Session MUST:
- Track retry attempts per field
- Remember what was being clarified
- Queue chunked responses
- Log input method for analytics (but responses are always voice-formatted)

---

## 5. Non-Goals (Out of Scope)

1. **Actual TTS/STT Integration:** This PRD covers text formatting only
2. **WebSocket Audio Streaming:** Separate Phase 3 implementation
3. **Voice Activity Detection:** Handled by STT provider
4. **Multi-turn Interruption:** Complex voice UX for future
5. **Speaker Diarization:** Single speaker assumption
6. **Accent/Dialect Handling:** Rely on STT provider
7. **SSML Tags:** May be added in future for advanced TTS control

---

## 6. Design Considerations

### Development/Testing UI (Text Input)
```
┌─────────────────────────────────────────┐
│  Voice Booking Agent (Testing Mode)     │
├─────────────────────────────────────────┤
│                                         │
│  Agent: Hello! Welcome to the Advisor   │
│  Booking Service...                     │
│                                         │
│  You: I want to book an appointment     │
│                                         │
│  Agent: Great! I can help you book...   │
│                                         │
├─────────────────────────────────────────┤
│  [Text input field]           [Send]    │
└─────────────────────────────────────────┘
```

### Production UI (Voice Input)
```
┌─────────────────────────────────────────┐
│  🎤 Voice Booking Agent                 │
├─────────────────────────────────────────┤
│                                         │
│  Agent: Hello! Welcome to the Advisor   │
│  Booking Service...                     │
│                                         │
│  You: I want to book an appointment     │
│                                         │
│  Agent: Great! I can help you book...   │
│                                         │
├─────────────────────────────────────────┤
│  [Transcript display area]              │
│                                         │
│         [🎤 Mic Button]                 │
└─────────────────────────────────────────┘
```

### No Mode Toggle
- There is NO toggle between text and voice modes
- Responses are ALWAYS formatted for voice (TTS-optimized)
- Text input during development is purely for testing convenience
- Production uses microphone input only

---

## 7. Technical Considerations

### Dependencies
- **date-fns:** Date formatting for TTS
- **written-number:** Number to words conversion (optional)

### Response Formatter Service
```typescript
class TTSFormatter {
  formatDate(date: string): string
  formatTime(time: string): string
  formatBookingCode(code: string): string
  formatNumber(num: number): string
  removeMarkdown(text: string): string
  removeEmojis(text: string): string
  chunkResponse(text: string, maxWords: number): string[]
}
```

### API Changes
- `/api/chat` - All responses are TTS-formatted (no mode parameter needed)
- Response always includes voice-optimized text

### LLM Prompt Updates
- All prompts optimized for voice output
- Emphasize concise responses
- No emojis or markdown in any response
- Natural conversational tone always

---

## 8. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Response speakability | 100% | All responses can be spoken by TTS |
| Average response length | < 50 words | Word count per response |
| Clarification success rate | 80%+ | User understood after clarification |
| Conversation completion | 85%+ | Bookings completed / started |
| User satisfaction | 4+/5 | Post-call survey |

---

## 9. Open Questions

1. **Punctuation for TTS:** Should we include commas for natural pauses?
2. **Speaking Rate:** Should response text include hints for TTS speed?
3. **Phone Number Spelling:** Digit-by-digit or grouped (123-456-7890)?
4. **Email Spelling:** Letter-by-letter or chunked (john at example dot com)?
5. **Interruption Handling:** How to handle user interrupting agent mid-response?

---

## 10. Implementation Phases

### Phase 1: Text Formatting (Priority: High)
- TTS formatter service
- Date/time/number spelling
- Booking code spelling
- Remove UI components in voice mode

### Phase 2: Response Templates (Priority: High)
- Voice-optimized response templates
- Chunking logic
- Natural conversation patterns

### Phase 3: Error Handling (Priority: Medium)
- Alternative offering logic
- Retry tracking
- Graceful fallbacks

### Phase 4: Testing (Priority: Medium)
- Test with actual TTS engines
- Refine formatting based on TTS output
- User testing with voice flow

---

## 11. Sample Voice Conversation

```
Agent: "Hello! Welcome to the Advisor Booking Service. 
        Just so you know, this is for general information only, not investment advice.
        How can I help you today?"

User: "I want to book an appointment"

Agent: "Great! I can help you with that.
        We have five topics available.
        Number one: K Y C and Onboarding.
        Number two: S I P and Mandates.
        Number three: Statements and Tax Documents.
        Number four: Withdrawals and Timelines.
        Number five: Account Changes and Nominee updates.
        Which topic would you like?"

User: "SIP"

Agent: "Got it! You've selected S I P and Mandates.
        When would you like to schedule your appointment?"

User: "Tomorrow at 2pm"

Agent: "I found an available slot for tomorrow, January fourth, twenty twenty-six, 
        at two o'clock in the afternoon.
        Would you like to confirm this time?"

User: "Yes"

Agent: "Perfect! I just need your email address to send the confirmation.
        Please say it slowly or spell it out."

User: "john at example dot com"

Agent: "Got it. That's J O H N at E X A M P L E dot C O M. Is that correct?"

User: "Yes"

Agent: "Wonderful! Your booking is confirmed!
        Your booking code is K, 2, F, 8, M, Q.
        Let me repeat that: K, 2, F, 8, M, Q.
        Your appointment is on January fourth, twenty twenty-six, 
        at two o'clock in the afternoon.
        I'll send the details to your email.
        Is there anything else I can help you with?"

User: "No, that's all"

Agent: "Great! Thank you for using the Advisor Booking Service.
        Have a wonderful day!"
```

