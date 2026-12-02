import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '@/schemas/auth';

import { sendPasswordReset } from './authActions';
import { RESET_SENT } from './messages';
import { TextLink } from './TextLink';

export function ForgotPasswordForm() {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      await sendPasswordReset(values.email);
    } catch {
      // The same sentence is shown whether or not the email is registered.
    }

    setSent(true);
  }

  if (sent) {
    return (
      <>
        <Text className="text-base leading-6 text-ink dark:text-inkDark">
          {RESET_SENT}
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
      <Button
        label="Send reset message"
        accessibilityLabel="Send reset message"
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      />
      <TextLink label="Sign in" onPress={() => router.push('/sign-in')} />
    </>
  );
}
