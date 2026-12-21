// apps/server/src/api/auth.ts
// Mounted at /api/v1/auth:
//   POST register | verify-email | complete-registration | resend-verification | login
//        google | google/link | logout | forgot-password | reset-password   GET me

import { Router, type Request, type Response } from 'express';
import {
  completeRegistrationSchema,
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@lets-celebrate/shared';
import type {
  AuthResponse,
  CompleteRegistrationInput,
  ForgotPasswordInput,
  GoogleAuthInput,
  LoginInput,
  MeResponse,
  MessageResponse,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
  VerifyEmailInput,
  VerifyEmailResponse,
} from '@lets-celebrate/shared';

import { asyncHandler } from '../lib/asyncHandler.js';
import { SESSION_COOKIE, clearSessionCookie, setSessionCookie } from '../lib/cookies.js';
import {
  authenticate,
  completeRegistration,
  linkGoogleAccount,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  startRegistration,
  verifyEmail,
  signInWithGoogle,
} from '../services/auth.service.js';
import { verifyGoogleCredential } from '../services/googleAuth.service.js';
import {
  createSession,
  resolveSession,
  revokeSession,
} from '../services/session.service.js';
import { createAuthLimiters } from '../middleware/authRateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { toPublicUser, type UserDoc } from '../models/User.js';

export interface AuthRouterOptions {
  /** Overrides every per-endpoint rate limit (used by tests). */
  authRateLimitMax?: number;
}

async function startSession(req: Request, res: Response, user: UserDoc): Promise<void> {
  const token = await createSession(user._id, {
    userAgent: req.get('user-agent'),
    ipAddress: req.ip,
  });
  setSessionCookie(res, token);
}

export function createAuthRouter(options: AuthRouterOptions = {}): Router {
  const router = Router();
  const limit = createAuthLimiters(options.authRateLimitMax);

  router.post(
    '/register',
    limit.register,
    validateBody(registerSchema),
    asyncHandler(async (req, res) => {
      await startRegistration((req.body as RegisterInput).email);
      const body: MessageResponse = {
        success: true,
        message: 'If registration can proceed, a verification email will be sent.',
      };
      res.json(body);
    }),
  );

  router.post(
    '/verify-email',
    limit.verifyEmail,
    validateBody(verifyEmailSchema),
    asyncHandler(async (req, res) => {
      const registrationToken = await verifyEmail((req.body as VerifyEmailInput).token);
      const body: VerifyEmailResponse = {
        success: true,
        verified: true,
        registrationToken,
      };
      res.json(body);
    }),
  );

  router.post(
    '/complete-registration',
    limit.completeRegistration,
    validateBody(completeRegistrationSchema),
    asyncHandler(async (req, res) => {
      const { registrationToken, password } = req.body as CompleteRegistrationInput;
      const user = await completeRegistration(registrationToken, password);
      await startSession(req, res, user);
      const body: AuthResponse = {
        success: true,
        message: 'Account created successfully.',
        user: toPublicUser(user),
      };
      res.status(201).json(body);
    }),
  );

  router.post(
    '/resend-verification',
    limit.resendIp,
    validateBody(resendVerificationSchema),
    limit.resendEmail,
    asyncHandler(async (req, res) => {
      await resendVerification((req.body as ResendVerificationInput).email);
      const body: MessageResponse = {
        success: true,
        message:
          'If the registration can be continued, a verification email will be sent.',
      };
      res.json(body);
    }),
  );

  router.post(
    '/login',
    limit.loginIp,
    validateBody(loginSchema),
    limit.loginEmail,
    asyncHandler(async (req, res) => {
      const { email, password } = req.body as LoginInput;
      const user = await authenticate(email, password);
      await startSession(req, res, user);
      const body: AuthResponse = {
        success: true,
        message: 'Login successful',
        user: toPublicUser(user),
      };
      res.json(body);
    }),
  );

  // Login and registration share this endpoint: first-time Google users get an account.
  router.post(
    '/google',
    limit.google,
    validateBody(googleAuthSchema),
    asyncHandler(async (req, res) => {
      const profile = await verifyGoogleCredential(
        (req.body as GoogleAuthInput).credential,
      );
      const user = await signInWithGoogle(profile);
      await startSession(req, res, user);
      const body: AuthResponse = {
        success: true,
        message: 'Google authentication successful',
        user: toPublicUser(user),
      };
      res.json(body);
    }),
  );

  // Links a Google account to the already signed-in user (never by email match alone).
  router.post(
    '/google/link',
    limit.google,
    requireAuth,
    validateBody(googleAuthSchema),
    asyncHandler(async (req, res) => {
      const profile = await verifyGoogleCredential(
        (req.body as GoogleAuthInput).credential,
      );
      const user = await linkGoogleAccount(req.user!, profile);
      const body: AuthResponse = {
        success: true,
        message: 'Google account linked',
        user: toPublicUser(user),
      };
      res.json(body);
    }),
  );

  router.post(
    '/logout',
    asyncHandler(async (req, res) => {
      // Revoke server-side first: clearing the cookie alone would leave the session usable.
      await revokeSession(req.cookies?.[SESSION_COOKIE]);
      clearSessionCookie(res);
      const body: MessageResponse = { success: true, message: 'Logged out' };
      res.json(body);
    }),
  );

  router.get(
    '/me',
    asyncHandler(async (req, res) => {
      const user = await resolveSession(req.cookies?.[SESSION_COOKIE]);
      if (!user) {
        res.status(401).json({
          success: false,
          authenticated: false,
          message: 'Authentication required',
        });
        return;
      }
      const body: MeResponse = {
        success: true,
        authenticated: true,
        user: toPublicUser(user),
      };
      res.json(body);
    }),
  );

  router.post(
    '/forgot-password',
    limit.forgotIp,
    validateBody(forgotPasswordSchema),
    limit.forgotEmail,
    asyncHandler(async (req, res) => {
      await requestPasswordReset((req.body as ForgotPasswordInput).email);
      const body: MessageResponse = {
        success: true,
        message:
          'If an account exists for this email, a password reset link will be sent.',
      };
      res.json(body);
    }),
  );

  router.post(
    '/reset-password',
    limit.resetPassword,
    validateBody(resetPasswordSchema),
    asyncHandler(async (req, res) => {
      const { token, password } = req.body as ResetPasswordInput;
      await resetPassword(token, password);
      // Existing sessions are revoked, so the user has to log in again.
      clearSessionCookie(res);
      const body: MessageResponse = {
        success: true,
        message: 'Password updated. Please log in with your new password.',
      };
      res.json(body);
    }),
  );

  return router;
}
