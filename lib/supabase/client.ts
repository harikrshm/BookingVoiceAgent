import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables')
  console.error('SUPABASE_URL:', supabaseUrl ? `Set (${supabaseUrl.substring(0, 20)}...)` : 'Missing')
  console.error('SUPABASE_ANON_KEY:', supabaseAnonKey ? `Set (${supabaseAnonKey.substring(0, 20)}...)` : 'Missing')
  console.error('Available env vars:', Object.keys(process.env).filter(k => k.includes('SUPABASE')))
  throw new Error('Missing Supabase environment variables. Please check .env.local file and restart the dev server.')
}

console.log('Supabase client initialized')
console.log('URL:', supabaseUrl.substring(0, 30) + '...')
console.log('Key:', supabaseAnonKey.substring(0, 20) + '...')

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

