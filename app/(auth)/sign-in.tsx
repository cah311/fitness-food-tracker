import { useLocalSearchParams } from 'expo-router';

import { AuthScreen } from '@/features/auth/AuthScreen';
import { SignInForm } from '@/features/auth/SignInForm';
import { RESET_DONE } from '@/features/auth/messages';

export default function SignInScreen() {
  const params = useLocalSearchParams<{ reset?: string }>();

  return (
    <AuthScreen title="Sign in">
      <SignInForm notice={params.reset === '1' ? RESET_DONE : null} />
    </AuthScreen>
  );
}
