import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { signInSchema, type SignInValues } from '@/schemas/auth';

import { signIn } from './authActions';
import { TextLink } from './TextLink';

export function SignInForm({ notice }: { notice?: string | null }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: SignInValues) {
    setFormError(null);

    try {
      await signIn(values.email, values.password);
      router.replace('/plan');
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'That email or password did not work.',
      );
    }
  }

  return (
    <>
      {notice ? (
        <Text className="text-base text-ink dark:text-inkDark">{notice}</Text>
      ) : null}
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
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
          />
        )}
      />
      {formError ? (
        <Text className="text-sm text-danger dark:text-dangerDark">
          {formError}
        </Text>
      ) : null}
      <Button
        label="Sign in"
        accessibilityLabel="Sign in"
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      />
      <TextLink
        label="Create an account"
        onPress={() => router.push('/sign-up')}
      />
      <TextLink
        label="Forgot password"
        onPress={() => router.push('/forgot-password')}
      />
    </>
  );
}
