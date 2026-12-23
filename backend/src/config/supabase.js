import { createClient } from '@supabase/supabase-js';

let client;

// Created on first use, so a missing key becomes a clean 500 response
// instead of crashing the server on start.
export function getSupabase() {
  if (!client) {
    const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
      throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
    }
    client = createClient(SUPABASE_URL.trim(), SUPABASE_SECRET_KEY.trim(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
