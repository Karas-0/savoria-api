import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const publishableKeys = process.env.SUPABASE_PUBLISHABLE_KEYS;
const secretKeys = process.env.SUPABASE_SECRET_KEYS;

if (!supabaseUrl || !publishableKeys || !secretKeys) {
  throw new Error(
    'Missing env vars. Required: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEYS, SUPABASE_SECRET_KEYS'
  );
}

const rawSecretKey = secretKeys.split(',')[0]?.trim() ?? secretKeys;
const rawPublishableKey = publishableKeys.split(',')[0]?.trim() ?? publishableKeys;

// Admin client — bypasses RLS. Never expose this key to the browser.
export const supabaseAdmin = createClient(supabaseUrl, rawSecretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Public client — respects RLS. Safe for anon operations.
export const supabase = createClient(supabaseUrl, rawPublishableKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Verify a Supabase JWT using the admin client.
// Works identically in local dev and on Vercel — no fake HTTP requests.
export async function verifyToken(
  bearerToken: string
): Promise<{ userId: string; email: string } | null> {
  const { data, error } = await supabaseAdmin.auth.getUser(bearerToken);

  if (error || !data.user) return null;

  return {
    userId: data.user.id,
    email: data.user.email ?? '',
  };
}
