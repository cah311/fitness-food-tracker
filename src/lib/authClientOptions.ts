import { authStorage } from '@/lib/authStorage';

/** Native sessions stay in the secure store. Web uses its own file. */
export const authClientOptions = {
  storage: authStorage,
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: false,
  flowType: 'pkce' as const,
};
