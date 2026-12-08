import { createClient } from '@supabase/supabase-js';

// Public UI preview: never load production credentials or make database requests.
export const supabase = createClient('https://preview.invalid', 'preview-only', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: {
    fetch: async () => new Response(JSON.stringify({ message: 'Live database disabled in public UI preview.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }),
  },
});

export const isSupabaseConfigured = () => false;
