import { createClient } from '@supabase/supabase-js';
import { config } from './index.js';

/**
 * Supabase Admin Client (Service Role)
 * 
 * Uses the service_role key — bypasses Row Level Security.
 * Use this for server-side operations that need full database access.
 */
export const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

/**
 * Create a Supabase client scoped to a specific user's JWT.
 * This respects Row Level Security policies.
 */
export function createUserClient(accessToken: string) {
  return createClient(
    config.supabase.url,
    config.supabase.anonKey,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

export default supabaseAdmin;
