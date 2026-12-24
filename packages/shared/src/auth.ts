// packages/shared/src/auth.ts
// Auth contracts shared by the Express API and the Next.js forms.

import { z } from 'zod';

export const PLANS = ['free', 'premium'] as const;
export type Plan = (typeof PLANS)[number];

/** Name of the HttpOnly session cookie. Also checked (by name only) in web/middleware.ts. */
export const SESSION_COOKIE_NAME = 'lc_session';

/** Argon2id does not truncate, so the cap only bounds request size / hashing cost. */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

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

/** Opaque single-use tokens (hex, 64 chars today); the bounds only reject junk early. */
const tokenSchema = z.string().min(1, 'Token is required').max(256, 'Token is too long');

const passwordPairShape = {
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
};

const passwordsMatch = {
  check: (v: { password: string; confirmPassword: string }) =>
    v.password === v.confirmPassword,
  options: { message: 'Passwords do not match', path: ['confirmPassword'] },
};

/** Step 1: only the email is collected; the password is chosen after the email is verified. */
export const registerSchema = z.object({ email: emailSchema }).strict();
export type RegisterInput = z.infer<typeof registerSchema>;

export const verifyEmailSchema = z.object({ token: tokenSchema }).strict();
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const completeRegistrationSchema = z
  .object({ registrationToken: tokenSchema, ...passwordPairShape })
  .strict()
  .refine(passwordsMatch.check, passwordsMatch.options);
export type CompleteRegistrationInput = z.infer<typeof completeRegistrationSchema>;

export const resendVerificationSchema = z.object({ email: emailSchema }).strict();
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema }).strict();
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ token: tokenSchema, ...passwordPairShape })
  .strict()
  .refine(passwordsMatch.check, passwordsMatch.options);
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/** Form-only shape for the "choose a password" screens (the token is not typed by the user). */
export const setPasswordFormSchema = z
  .object(passwordPairShape)
  .strict()
  .refine(passwordsMatch.check, passwordsMatch.options);
export type SetPasswordFormInput = z.infer<typeof setPasswordFormSchema>;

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

/** Google Identity Services ID token (a JWT, roughly 1–2 KB). Verified server-side only. */
export const googleAuthSchema = z
  .object({ credential: z.string().min(1, 'Credential is required').max(4096) })
  .strict();
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;

/** The user shape returned by the API. Never contains the password hash. */
export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  plan: z.enum(PLANS),
  profilePicture: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type PublicUser = z.infer<typeof publicUserSchema>;

export const publicAdminSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: z.string(),
  permissions: z.array(z.string()),
  status: z.string(),
  profilePicture: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type PublicAdmin = z.infer<typeof publicAdminSchema>;

export interface MessageResponse {
  success: true;
  message: string;
}

export interface AuthResponse extends MessageResponse {
  user: PublicUser;
}

export interface AdminAuthResponse extends MessageResponse {
  admin: PublicAdmin;
}

export interface MeResponse {
  success: true;
  authenticated: true;
  user: PublicUser;
}

export interface AdminMeResponse {
  success: true;
  authenticated: true;
  admin: PublicAdmin;
}

export interface VerifyEmailResponse {
  success: true;
  verified: true;
  /** Single-use, short-lived; submit it with the new password. Keep it in memory only. */
  registrationToken: string;
}
