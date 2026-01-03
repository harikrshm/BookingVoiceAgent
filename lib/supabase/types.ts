export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      slots: {
        Row: {
          id: string
          date: string
          start_time: string
          end_time: string
          is_available: boolean
          created_at: string
        }
        Insert: {
          id?: string
          date: string
          start_time: string
          end_time: string
          is_available?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          date?: string
          start_time?: string
          end_time?: string
          is_available?: boolean
          created_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          booking_code: string
          slot_id: string
          topic: string
          user_email: string | null
          meeting_url: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          booking_code: string
          slot_id: string
          topic: string
          user_email?: string | null
          meeting_url?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          booking_code?: string
          slot_id?: string
          topic?: string
          user_email?: string | null
          meeting_url?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      waitlist: {
        Row: {
          id: string
          preferred_date: string | null
          preferred_time: string | null
          topic: string | null
          user_email: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          preferred_date?: string | null
          preferred_time?: string | null
          topic?: string | null
          user_email?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          preferred_date?: string | null
          preferred_time?: string | null
          topic?: string | null
          user_email?: string | null
          status?: string
          created_at?: string
        }
      }
    }
  }
}

