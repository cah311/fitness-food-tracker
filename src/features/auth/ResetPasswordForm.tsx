import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import {
  PASSWORD_RULE,
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/schemas/auth';

import { useAuth } from './AuthProvider';
import { signOut, updatePassword } from './authActions';
import { RESET_DONE, SIGN_UP_FAILURE } from './messages';

export function ResetPasswordForm() {
  const { session } = useAuth();
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (done && !session) {
      router.replace('/sign-in?reset=1');
    }
  }, [done, session, router]);

  async function onSubmit(values: ResetPasswordValues) {
    setFormError(null);

    try {
      await updatePassword(values.password);
      await signOut();
      setDone(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : SIGN_UP_FAILURE;

      if (/password/i.test(message)) {
        setError('password', { message });
        return;
      }

      setFormError(message);
    }
  }

  if (!session) {
    return (
      <Text className="text-base leading-6 text-ink dark:text-inkDark">
        Open the reset link from your email on this device, then choose a new
        password.
      </Text>
    );
  }

  return (
    <>
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <Input
            label="New password"
            value={value}
            onChangeText={onChange}
            error={errors.password?.message}
            hint={PASSWORD_RULE}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Confirm password"
            value={value}
            onChangeText={onChange}
            error={errors.confirmPassword?.message}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
          />
        )}
      />
      {formError ? (
        <Text className="text-sm text-danger dark:text-dangerDark">
          {formError}
        </Text>
      ) : null}
      <Button
        label="Update password"
        accessibilityLabel="Update password"
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting || done}
      />
      {done ? (
        <Text className="text-base text-ink dark:text-inkDark">
          {RESET_DONE}
        </Text>
      ) : null}
    </>
  );
}
