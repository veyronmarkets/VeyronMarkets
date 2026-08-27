import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseServiceRole) {
  console.warn('Supabase service key is not set. Server functions will fail without SUPABASE_SERVICE_ROLE_KEY.')
}

export const supabaseAdmin = createClient(supabaseUrl || '', supabaseServiceRole || '', {
  auth: { persistSession: false }
})
