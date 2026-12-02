import { getSupabaseClient } from '@/lib/supabase';

import {
  CONFIRM_EMAIL,
  signInFailureMessage,
  signUpFailureMessage,
} from './messages';
import { authRedirect } from './redirects';

export type SignUpResult = 'signed-in' | 'confirm-email';

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(signInFailureMessage(error.message));
  }
}

export async function signUp(
  email: string,
  password: string,
): Promise<SignUpResult> {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: authRedirect('plan') },
  });

  if (error) {
    throw new Error(signUpFailureMessage(error.message));
  }

  if (!data.session) {
    return 'confirm-email';
  }

  return 'signed-in';
}

export async function sendPasswordReset(email: string): Promise<void> {
  await getSupabaseClient().auth.resetPasswordForEmail(email, {
    redirectTo: authRedirect('reset-password'),
  });
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.updateUser({ password });

  if (error) {
    throw new Error(signUpFailureMessage(error.message));
  }
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabaseClient().auth.signOut();

  if (error) {
    throw new Error(signInFailureMessage(error.message));
  }
}

export { CONFIRM_EMAIL };
