import type { Session, SupabaseClient } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { View } from 'react-native';

import { LoadingState } from '@/components/LoadingState';
import { getSupabaseClient } from '@/lib/supabase';
import type { Profile } from '@/schemas/profile';

import { PROFILE_FAILURE } from './messages';
import { loadOrCreateProfile } from './profile';

type AuthContextValue = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  profileError: string | null;
  retryProfile: () => void;
};

type ProfileState = {
  userId: string;
  profile: Profile | null;
  error: string | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readAuthClient(): SupabaseClient | null {
  try {
    return getSupabaseClient();
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = readAuthClient();
  const [ready, setReady] = useState(!client?.auth);
  const [session, setSession] = useState<Session | null>(null);
  const [profileState, setProfileState] = useState<ProfileState | null>(null);
  const [profileAttempt, setProfileAttempt] = useState(0);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!client?.auth) {
      return;
    }

    const { data } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });

    return () => data.subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;

    void loadOrCreateProfile(userId)
      .then((profile) => {
        if (active) {
          setProfileState({ userId, profile, error: null });
        }
      })
      .catch(() => {
        if (active) {
          setProfileState({ userId, profile: null, error: PROFILE_FAILURE });
        }
      });

    return () => {
      active = false;
    };
  }, [userId, profileAttempt]);

  const retryProfile = useCallback(() => {
    setProfileAttempt((attempt) => attempt + 1);
  }, []);

  const profile =
    profileState && profileState.userId === userId
      ? profileState.profile
      : null;
  const profileError =
    profileState && profileState.userId === userId ? profileState.error : null;

  const value = useMemo(
    () => ({ ready, session, profile, profileError, retryProfile }),
    [ready, session, profile, profileError, retryProfile],
  );

  if (!ready) {
    return (
      <View className="flex-1 bg-canvas dark:bg-canvasDark">
        <LoadingState />
      </View>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return value;
}
