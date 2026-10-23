// packages/shared/src/auth.ts
// Auth contracts shared by the Express API and the Next.js forms.

import { z } from 'zod';

export const PLANS = ['free', 'premium'] as const;
export type Plan = (typeof PLANS)[number];

/** bcrypt only uses the first 72 bytes, so cap the length to avoid silent truncation. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

/**
 * Local part: letters, digits and . _ % + - (no leading/trailing/double dots).
 * Domain: dot-separated labels of letters, digits and hyphens (no leading/trailing hyphen),
 * ending in an alphabetic TLD of 2+ letters.
 */
export const EMAIL_REGEX =
  /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .regex(EMAIL_REGEX, 'Enter a valid email address');

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`)
  .regex(/[A-Z]/, 'Password must contain at least 1 capital letter')
  .regex(/[0-9]/, 'Password must contain at least 1 number')
  .regex(/[^A-Za-z0-9\s]/, 'Password must contain at least 1 special character');

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(80, 'Name is too long'),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .strict()
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    email: emailSchema,
    // Do not enforce the complexity policy on login: it must not leak the policy
    // and must keep working if the policy changes later.
    password: z
      .string()
      .min(1, 'Password is required')
      .max(PASSWORD_MAX_LENGTH, 'Password is too long'),
  })
  .strict();
export type LoginInput = z.infer<typeof loginSchema>;

/** The user shape returned by the API. Never contains the password hash. */
export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  plan: z.enum(PLANS),
  createdAt: z.string(),
});
export type PublicUser = z.infer<typeof publicUserSchema>;

export interface AuthResponse {
  user: PublicUser;
}
