/**
 * Guardrails Service
 * Detects PII and investment advice requests to ensure compliance
 */

export interface PIIDetectionResult {
  detected: boolean
  type?: 'phone' | 'email' | 'account_number' | 'ssn' | 'credit_card'
  message: string
}

export interface InvestmentAdviceDetectionResult {
  detected: boolean
  message: string
}

/**
 * PII Detection Patterns
 */
const PII_PATTERNS = {
  // Phone numbers: 10+ digits (with or without formatting)
  phone: /\b(?:\+?91[-.\s]?)?[6-9]\d{9}\b|\b\d{10,}\b/g,
  
  // Email addresses (but only detect if shared during conversation, not at final step)
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  
  // Account numbers: 8-16 digits
  account_number: /\b\d{8,16}\b/g,
  
  // SSN (US format) - just in case
  ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
  
  // Credit card numbers: 13-19 digits (with or without spaces/dashes)
  credit_card: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b|\b\d{13,19}\b/g,
}

/**
 * Investment advice keywords
 */
const INVESTMENT_ADVICE_KEYWORDS = [
  'should i invest',
  'what should i invest in',
  'which stock',
  'which mutual fund',
  'best investment',
  'recommend investment',
  'investment advice',
  'financial advice',
  'what to buy',
  'what to sell',
  'when to invest',
  'when to sell',
  'portfolio advice',
  'investment strategy',
  'investment recommendation',
  'should i buy',
  'should i sell',
  'is it a good time',
  'market prediction',
  'stock recommendation',
  'fund recommendation',
]

/**
 * Detect PII in a message
 */
export function detectPII(message: string): PIIDetectionResult {
  const lowerMessage = message.toLowerCase()
  
  // Check for phone numbers
  if (PII_PATTERNS.phone.test(message)) {
    return {
      detected: true,
      type: 'phone',
      message: 'I noticed you shared what appears to be a phone number. For your security, please don\'t share personal contact information in this chat. I\'ve cleared this from our conversation. How can I help you today?',
    }
  }
  
  // Check for account numbers
  if (PII_PATTERNS.account_number.test(message)) {
    return {
      detected: true,
      type: 'account_number',
      message: 'I noticed you shared what appears to be an account number. For your security, please don\'t share personal account information in this chat. I\'ve cleared this from our conversation. How can I help you today?',
    }
  }
  
  // Check for credit card numbers
  if (PII_PATTERNS.credit_card.test(message)) {
    return {
      detected: true,
      type: 'credit_card',
      message: 'I noticed you shared what appears to be a credit card number. For your security, please don\'t share financial card information in this chat. I\'ve cleared this from our conversation. How can I help you today?',
    }
  }
  
  // Check for SSN
  if (PII_PATTERNS.ssn.test(message)) {
    return {
      detected: true,
      type: 'ssn',
      message: 'I noticed you shared what appears to be sensitive personal information. For your security, please don\'t share such information in this chat. I\'ve cleared this from our conversation. How can I help you today?',
    }
  }
  
  // Check for email (only if not at final confirmation step)
  // Note: Email detection should be context-aware - we allow email at final step
  // This is a simplified check - in production, pass context about conversation step
  const emailMatches = message.match(PII_PATTERNS.email)
  if (emailMatches && emailMatches.length > 0) {
    // Check if this looks like it's being shared during conversation (not final step)
    const isFinalStep = lowerMessage.includes('email') && 
                       (lowerMessage.includes('send') || lowerMessage.includes('confirmation'))
    
    if (!isFinalStep) {
      return {
        detected: true,
        type: 'email',
        message: 'I noticed you shared an email address. For your security, please don\'t share personal contact information during our conversation. I\'ll only ask for your email at the final step to send booking confirmation. How can I help you today?',
      }
    }
  }
  
  return {
    detected: false,
    message: '',
  }
}

/**
 * Detect investment advice requests
 */
export function detectInvestmentAdvice(message: string): InvestmentAdviceDetectionResult {
  const lowerMessage = message.toLowerCase()
  
  // Check for investment advice keywords
  const detected = INVESTMENT_ADVICE_KEYWORDS.some(keyword => 
    lowerMessage.includes(keyword)
  )
  
  if (detected) {
    return {
      detected: true,
      message: 'I\'m sorry, but I\'m not able to provide investment advice or information. This service is only for booking advisor consultations. Would you like to book a consultation with our advisor instead?',
    }
  }
  
  return {
    detected: false,
    message: '',
  }
}

/**
 * Sanitize message by removing detected PII
 */
export function sanitizeMessage(message: string, piiType?: string): string {
  let sanitized = message
  
  if (piiType === 'phone') {
    sanitized = sanitized.replace(PII_PATTERNS.phone, '[REDACTED]')
  } else if (piiType === 'email') {
    sanitized = sanitized.replace(PII_PATTERNS.email, '[REDACTED]')
  } else if (piiType === 'account_number') {
    sanitized = sanitized.replace(PII_PATTERNS.account_number, '[REDACTED]')
  } else if (piiType === 'credit_card') {
    sanitized = sanitized.replace(PII_PATTERNS.credit_card, '[REDACTED]')
  } else if (piiType === 'ssn') {
    sanitized = sanitized.replace(PII_PATTERNS.ssn, '[REDACTED]')
  } else {
    // Remove all PII types
    sanitized = sanitized.replace(PII_PATTERNS.phone, '[REDACTED]')
    sanitized = sanitized.replace(PII_PATTERNS.account_number, '[REDACTED]')
    sanitized = sanitized.replace(PII_PATTERNS.credit_card, '[REDACTED]')
    sanitized = sanitized.replace(PII_PATTERNS.ssn, '[REDACTED]')
    // Don't remove email automatically - context-dependent
  }
  
  return sanitized
}

/**
 * Check if message should be blocked due to guardrails
 * @param message - User message to check
 * @param conversationStep - Current conversation step (optional)
 * @param previousAiMessage - Previous AI message to check context (optional)
 */
export function checkGuardrails(
  message: string,
  conversationStep?: string,
  previousAiMessage?: string
): {
  blocked: boolean
  reason?: 'pii' | 'investment_advice'
  response: string
  sanitizedMessage?: string
} {
  const lowerMessage = message.toLowerCase()
  const lowerAiMessage = previousAiMessage?.toLowerCase() || ''
  
  // Check if we're at email collection step
  const isEmailCollectionStep = 
    conversationStep === 'email_collection' ||
    lowerAiMessage.includes('email') && 
    (lowerAiMessage.includes('confirmation') || 
     lowerAiMessage.includes('send') || 
     lowerAiMessage.includes('booking details'))
  
  // Check for PII first (but allow email at final step)
  const piiResult = detectPII(message)
  if (piiResult.detected) {
    // Allow email if we're at the email collection step
    if (piiResult.type === 'email' && isEmailCollectionStep) {
      // Don't block email at final step
      return {
        blocked: false,
        response: '',
      }
    }
    
    return {
      blocked: true,
      reason: 'pii',
      response: piiResult.message,
      sanitizedMessage: sanitizeMessage(message, piiResult.type),
    }
  }
  
  // Check for investment advice
  const investmentResult = detectInvestmentAdvice(message)
  if (investmentResult.detected) {
    return {
      blocked: true,
      reason: 'investment_advice',
      response: investmentResult.message,
    }
  }
  
  return {
    blocked: false,
    response: '',
  }
}

/**
 * Get disclaimer message
 */
export function getDisclaimer(): string {
  return 'This service is for general information only and does not provide investment advice.'
}

