# Supabase Database Setup

## Setup Instructions

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create a new project
   - Note your project URL and anon key

2. **Update Environment Variables**
   - Add to `.env.local`:
     ```
     SUPABASE_URL=your_project_url_here
     SUPABASE_ANON_KEY=your_anon_key_here
     ```

3. **Run Migrations**
   - Open Supabase SQL Editor
   - Run `001_initial_schema.sql` to create tables
   - Run `002_seed_slots.sql` to seed initial slot data

4. **Verify Setup**
   - Check that tables are created: `slots`, `bookings`, `waitlist`
   - Verify slots are populated for the next 30 days

## Database Schema

### slots
- Stores available time slots (30-minute intervals)
- Monday-Friday, 9 AM - 6 PM IST

### bookings
- Stores confirmed bookings
- Links to slots via `slot_id`
- Tracks booking code, topic, email, meeting URL

### waitlist
- Stores waitlist entries when no slots available
- Tracks preferred date/time and topic

