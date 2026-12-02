import { z } from 'zod';

/** Matches Supabase's default password length. The form shows this rule. */
export const PASSWORD_MIN_LENGTH = 6;

export const PASSWORD_RULE = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;

export const emailField = z
  .string()
  .trim()
  .pipe(z.email('Enter an email address.'));

export const passwordField = z.string().min(PASSWORD_MIN_LENGTH, PASSWORD_RULE);

export const signInSchema = z.object({
  email: emailField,
  password: passwordField,
});

export const signUpSchema = z
  .object({
    email: emailField,
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords must match.',
  });

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords must match.',
  });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
