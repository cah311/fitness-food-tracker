import { AuthScreen } from '@/features/auth/AuthScreen';
import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm';

export default function ResetPasswordScreen() {
  return (
    <AuthScreen title="New password">
      <ResetPasswordForm />
    </AuthScreen>
  );
}
