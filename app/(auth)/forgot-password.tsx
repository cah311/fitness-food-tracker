import { AuthScreen } from '@/features/auth/AuthScreen';
import { ForgotPasswordForm } from '@/features/auth/ForgotPasswordForm';

export default function ForgotPasswordScreen() {
  return (
    <AuthScreen title="Forgot password">
      <ForgotPasswordForm />
    </AuthScreen>
  );
}
