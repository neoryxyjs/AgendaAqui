import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
// Acepta tanto ANON_KEY como PUBLISHABLE_KEY (Supabase usa ambos nombres)
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Cliente de Supabase para el cliente (browser)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Cliente de Supabase para el servidor (con service role key para operaciones admin)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey
)

