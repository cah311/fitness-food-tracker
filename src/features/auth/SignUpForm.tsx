import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { PASSWORD_RULE, signUpSchema, type SignUpValues } from '@/schemas/auth';

import { signUp } from './authActions';
import { CONFIRM_EMAIL, SIGN_UP_FAILURE } from './messages';
import { TextLink } from './TextLink';

export function SignUpForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  async function onSubmit(values: SignUpValues) {
    setFormError(null);

    try {
      const result = await signUp(values.email, values.password);

      if (result === 'confirm-email') {
        setConfirming(true);
        return;
      }

      router.replace('/plan');
    } catch (error) {
      const message = error instanceof Error ? error.message : SIGN_UP_FAILURE;

      if (/password/i.test(message)) {
        setError('password', { message });
        return;
      }

      setFormError(message);
    }
  }

  if (confirming) {
    return (
      <>
        <Text className="text-base leading-6 text-ink dark:text-inkDark">
          {CONFIRM_EMAIL}
        </Text>
        <TextLink label="Sign in" onPress={() => router.replace('/sign-in')} />
      </>
    );
  }

  return (
    <>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Email"
            value={value}
            onChangeText={onChange}
            error={errors.email?.message}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Password"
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
        label="Create account"
        accessibilityLabel="Create account"
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      />
      <TextLink label="Sign in" onPress={() => router.push('/sign-in')} />
    </>
  );
}
