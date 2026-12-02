import { AuthScreen } from '@/features/auth/AuthScreen';
import { SignUpForm } from '@/features/auth/SignUpForm';

export default function SignUpScreen() {
  return (
    <AuthScreen title="Create account">
      <SignUpForm />
    </AuthScreen>
  );
}
