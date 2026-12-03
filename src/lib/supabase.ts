import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { authClientOptions } from '@/lib/authClientOptions';
import { installWebCrypto } from '@/lib/webCrypto';

installWebCrypto();

let client: SupabaseClient | null = null;

/**
 * The single Supabase client. The publishable key belongs in
 * EXPO_PUBLIC_SUPABASE_ANON_KEY. The secret key never does.
 */
export function getSupabaseClient(): SupabaseClient {
  if (client) {
    return client;
  }

  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }

  client = createClient(url, anonKey, {
    auth: authClientOptions,
  });

  return client;
}
