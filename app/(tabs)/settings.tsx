import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { signOut } from '@/features/auth/authActions';
import { useAuth } from '@/features/auth/AuthProvider';
import { AccountRows } from '@/features/settings/AccountRows';
import { AppearanceControl } from '@/features/settings/SettingsSections';
import { profileRoleLabel } from '@/schemas/profile';

export default function SettingsScreen() {
  const router = useRouter();
  const { session, profile, profileError, retryProfile } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const email = session?.user.email ?? null;

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await signOut();
    } catch {
      // A failed sign-out leaves the session in place.
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Screen>
      <Text
        accessibilityRole="header"
        className="mt-4 text-3xl font-bold text-ink dark:text-inkDark"
      >
        Settings
      </Text>
      <AppearanceControl />
      <AccountRows
        email={email}
        roleLabel={profile ? profileRoleLabel(profile.role) : null}
        profileError={profileError}
        signingOut={signingOut}
        onSignIn={() => router.push('/sign-in')}
        onSignOut={() => {
          void handleSignOut();
        }}
        onRetryProfile={retryProfile}
      />
    </Screen>
  );
}
