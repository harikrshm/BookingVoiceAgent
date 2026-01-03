# Groq Model Configuration Guide

## Changes Made

1. **Switched from `llama-3.3-70b-versatile` to `llama-3.1-8b-instant`**
   - Faster model with higher rate limits
   - Better for production use with multiple users
   - Still maintains good quality for conversational tasks

2. **Added Retry Logic with Exponential Backoff**
   - Automatically retries on rate limit errors (429)
   - Exponential backoff: 1s → 2s → 4s → 8s (max 10s)
   - Up to 3 retries before failing

3. **Improved Error Handling**
   - Better error messages for rate limit errors
   - Detailed error logging in development mode
   - Proper HTTP status codes (429 for rate limits)

## Available Models

You can switch models by setting the `GROQ_MODEL` environment variable in `.env.local`:

### Fast Models (Recommended for Production)
```bash
GROQ_MODEL=llama-3.1-8b-instant  # Current default - fastest, highest rate limits
GROQ_MODEL=gemma2-9b-it          # Fast alternative
```

### Balanced Models
```bash
GROQ_MODEL=llama-3.1-70b-versatile  # Better quality, moderate speed
GROQ_MODEL=mixtral-8x7b-32768       # Good balance
```

### High Quality (May have stricter rate limits)
```bash
GROQ_MODEL=llama-3.3-70b-versatile  # Best quality, may hit rate limits
```

## How to Switch Models

1. Edit `.env.local`:
```bash
GROQ_MODEL=llama-3.1-70b-versatile
```

2. Restart the dev server:
```bash
npm run dev
```

## Rate Limit Handling

The system now automatically:
- Detects rate limit errors (429 status codes)
- Retries with exponential backoff
- Logs retry attempts for debugging
- Returns user-friendly error messages

## Monitoring

Check server logs for:
- Rate limit warnings: `Rate limit hit, retrying in Xms...`
- Retry attempts: Shows remaining retries
- Final errors: Detailed error information in development mode

## Troubleshooting

### Still hitting rate limits?
1. Switch to a faster model (`llama-3.1-8b-instant`)
2. Reduce `max_tokens` in the API call (currently 500)
3. Implement request queuing for multiple users
4. Consider upgrading your Groq API tier

### Model not responding?
1. Check if the model name is correct
2. Verify your `GROQ_API_KEY` is valid
3. Check Groq status page for outages
4. Review server logs for specific error messages

## Current Configuration

- **Model**: `llama-3.1-8b-instant` (configurable via `GROQ_MODEL`)
- **Max Tokens**: 500 (reduced for concise responses)
- **Temperature**: 0.7 (balanced creativity)
- **Retry Max**: 3 attempts
- **Initial Delay**: 1 second
- **Max Delay**: 10 seconds

