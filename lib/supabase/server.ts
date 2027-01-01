import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Helper to trim surrounding quotes from env values (common when using .env files).
 */
function cleanEnv(value?: string): string | undefined {
  if (!value) return undefined;
  return value.replace(/^['"]|['"]$/g, "");
}

/**
 * Creates a server-side Supabase client using SUPABASE_SERVICE_ROLE_KEY strictly.
 * Never falls back to the anon key so locked-down RLS queries fail loudly instead of silently degrading.
 * IMPORTANT: This client MUST ONLY be instantiated and used in server-side contexts.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Creates a Supabase client using public anon credentials strictly.
 * Never falls back to SUPABASE_SERVICE_ROLE_KEY.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!supabaseUrl || !anonKey) {
    return null;
  }

  return createClient(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
