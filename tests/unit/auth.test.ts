import {
  forgotPasswordSchema,
  signInSchema,
  signUpSchema,
} from '@/schemas/auth';
import { profileRoleLabel } from '@/schemas/profile';
import {
  RESET_SENT,
  SIGN_IN_FAILURE,
  SIGN_UP_EXISTS,
  UNREACHABLE,
  signInFailureMessage,
  signUpFailureMessage,
} from '@/features/auth/messages';
import { requireUser } from '@/features/auth/requireUser';
import { splitSecureValue } from '@/lib/secureStoreValue';

describe('auth schemas', () => {
  test('rejects a bad email and a password mismatch', () => {
    const email = signInSchema.safeParse({
      email: 'not-an-email',
      password: 'secret1',
    });
    const mismatch = signUpSchema.safeParse({
      email: 'a@example.com',
      password: 'secret1',
      confirmPassword: 'secret2',
    });

    expect(email.success).toBe(false);
    expect(mismatch.success).toBe(false);

    if (!mismatch.success) {
      expect(
        mismatch.error.issues.some(
          (issue) => issue.message === 'Passwords must match.',
        ),
      ).toBe(true);
    }
  });

  test('accepts a matching sign-up and trims the email', () => {
    const parsed = signUpSchema.parse({
      email: '  a@example.com  ',
      password: 'secret1',
      confirmPassword: 'secret1',
    });

    expect(parsed.email).toBe('a@example.com');
  });

  test('forgot password only checks the email', () => {
    expect(
      forgotPasswordSchema.safeParse({ email: 'a@example.com' }).success,
    ).toBe(true);
  });
});

describe('auth messages', () => {
  test('hides whether a sign-in email exists', () => {
    expect(signInFailureMessage('Invalid login credentials')).toBe(
      SIGN_IN_FAILURE,
    );
    expect(signInFailureMessage('User not found')).toBe(SIGN_IN_FAILURE);
    expect(signUpFailureMessage('Failed to fetch')).toBe(UNREACHABLE);
  });

  test('tells a duplicate sign-up to sign in', () => {
    expect(signUpFailureMessage('User already registered')).toBe(
      SIGN_UP_EXISTS,
    );
  });

  test('shows the provider reason when an account cannot be created', () => {
    expect(signUpFailureMessage('Database error saving new user')).toBe(
      'Database error saving new user',
    );
  });

  test('reset copy does not reveal registration', () => {
    expect(RESET_SENT).toBe(
      'If an account exists, a reset message is on its way.',
    );
  });
});

describe('requireUser', () => {
  test('waits, redirects, or returns the signed-in id', () => {
    expect(requireUser(false, null)).toEqual({ status: 'loading' });
    expect(requireUser(true, null)).toEqual({ status: 'signed-out' });
    expect(requireUser(true, 'user-1')).toEqual({
      status: 'ready',
      userId: 'user-1',
    });
  });
});

describe('profile role label', () => {
  test('names the two roles', () => {
    expect(profileRoleLabel('member')).toBe('Member');
    expect(profileRoleLabel('curator')).toBe('Curator');
  });
});

describe('secure store chunks', () => {
  test('splits a long session and joins back to the same value', () => {
    const value = `a${'b'.repeat(1800)}c`;
    const parts = splitSecureValue(value, 1800);

    expect(parts.length).toBe(2);
    expect(parts.join('')).toBe(value);
    expect(splitSecureValue('short')).toEqual(['short']);
  });
});
