export const SIGN_IN_FAILURE = 'That email or password did not work.';

export const SIGN_UP_FAILURE = 'The account could not be created.';

export const SIGN_UP_EXISTS =
  'An account with that email already exists. Sign in instead.';

export const CONFIRM_EMAIL =
  'Check your email to confirm your account, then sign in.';

export const RESET_SENT =
  'If an account exists, a reset message is on its way.';

export const RESET_DONE = 'Password updated. Sign in with the new password.';

export const TRY_AGAIN = 'Try again in a moment.';

export const UNREACHABLE = 'The account service could not be reached.';

export const PROFILE_FAILURE = 'The profile could not be loaded.';

export function signInFailureMessage(message: string): string {
  if (
    /failed to fetch|network request failed|could not resolve|enotfound/i.test(
      message,
    )
  ) {
    return UNREACHABLE;
  }

  if (/rate|too many|timeout/i.test(message)) {
    return TRY_AGAIN;
  }

  return SIGN_IN_FAILURE;
}

export function signUpFailureMessage(message: string): string {
  if (/already|registered|exists/i.test(message)) {
    return SIGN_UP_EXISTS;
  }

  if (
    /failed to fetch|network request failed|could not resolve|enotfound/i.test(
      message,
    )
  ) {
    return UNREACHABLE;
  }

  if (/rate|too many|timeout/i.test(message)) {
    return TRY_AGAIN;
  }

  const trimmed = message.trim();

  if (!trimmed || /sb_secret|service_role|eyJ/.test(trimmed)) {
    return SIGN_UP_FAILURE;
  }

  return trimmed;
}
