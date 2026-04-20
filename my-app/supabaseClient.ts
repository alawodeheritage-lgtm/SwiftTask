import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // This is the correct syntax for the LockFunc type
    lock: async (name, acquireTimeout, fn) => {
      return fn();
    },
    persistSession: true,
    autoRefreshToken: true,
  },
});