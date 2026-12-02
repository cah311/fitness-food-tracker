import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { requireUser, type RequireUserResult } from './requireUser';
import { useAuth } from './AuthProvider';

/** Sends a signed-out person to sign in. Plan and Browse do not use this. */
export function useRequireUser(): () => RequireUserResult {
  const { ready, session } = useAuth();
  const router = useRouter();

  return useCallback(() => {
    const result = requireUser(ready, session?.user.id ?? null);

    if (result.status === 'signed-out') {
      router.push('/sign-in');
    }

    return result;
  }, [ready, session, router]);
}
