// apps/server/src/services/auth.service.ts
// Registration, email verification, login and password-reset business logic.
// Controllers (api/auth.ts) stay thin; email delivery is delegated to email.service.ts.

import type { Types } from 'mongoose';

import { env } from '../lib/env.js';
import { httpError } from '../lib/httpError.js';
import { logger } from '../lib/logger.js';
import { getDummyHash, hashPassword, verifyPassword } from '../lib/password.js';
import { generateSecureToken, hashToken, minutesFromNow } from '../lib/tokens.js';
import { PendingRegistration } from '../models/PendingRegistration.js';
import { User, type UserDoc } from '../models/User.js';
import { VerificationToken, type TokenPurpose } from '../models/VerificationToken.js';
import { EmailDeliveryError, sendEmail } from './email/email.service.js';
import { passwordResetTemplate } from './email/templates/password-reset.template.js';
import { verificationTemplate } from './email/templates/verification.template.js';
import type { GoogleProfile } from './googleAuth.service.js';
import { revokeAllSessions } from './session.service.js';

const BRAND = env.APP_NAME ?? env.BREVO_SENDER_NAME;
const LINK_ORIGIN = (env.FRONTEND_URL ?? env.APP_BASE_URL).replace(/\/+$/, '');

/** How long an abandoned pending registration is kept. */
const PENDING_REGISTRATION_TTL_MINUTES = 30;

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000
  );
}

const emailExists = (email: string) => User.exists({ email });

// ── Token helpers ──────────────────────────────────────────────────────────────

type TokenOwner = { pendingRegistrationId: Types.ObjectId } | { userId: Types.ObjectId };

/** Marks every unused token of the given purposes as used, so old links stop working. */
async function invalidateTokens(
  owner: TokenOwner,
  purposes: TokenPurpose[],
): Promise<void> {
  await VerificationToken.updateMany(
    { ...owner, purpose: { $in: purposes }, usedAt: null },
    { usedAt: new Date() },
  );
}

/** True when a token of this purpose was already issued inside the resend cooldown. */
async function inCooldown(owner: TokenOwner, purpose: TokenPurpose): Promise<boolean> {
  if (env.EMAIL_RESEND_COOLDOWN_SECONDS <= 0) return false;
  const since = new Date(Date.now() - env.EMAIL_RESEND_COOLDOWN_SECONDS * 1000);
  return !!(await VerificationToken.exists({
    ...owner,
    purpose,
    createdAt: { $gt: since },
  }));
}

/** Atomically consumes a token: of two concurrent requests, only one gets a document. */
function consumeToken(token: string, purpose: TokenPurpose) {
  return VerificationToken.findOneAndUpdate(
    {
      tokenHash: hashToken(token),
      purpose,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { usedAt: new Date() },
    { new: true },
  );
}

function createToken(owner: TokenOwner, purpose: TokenPurpose, minutes: number) {
  const token = generateSecureToken();
  return VerificationToken.create({
    ...owner,
    tokenHash: hashToken(token),
    purpose,
    expiresAt: minutesFromNow(minutes),
  }).then((record) => ({ token, record }));
}

/** Creates a token and emails it; if delivery fails the token is invalidated again. */
async function issueEmailedToken(opts: {
  owner: TokenOwner;
  purpose: TokenPurpose;
  minutes: number;
  to: string;
  subject: string;
  buildEmail: (url: string) => string;
  buildUrl: (token: string) => string;
}): Promise<void> {
  const { token, record } = await createToken(opts.owner, opts.purpose, opts.minutes);
  try {
    await sendEmail({
      to: opts.to,
      subject: opts.subject,
      htmlContent: opts.buildEmail(opts.buildUrl(token)),
    });
  } catch (err) {
    // Delete (not just mark used) so the resend cooldown does not block an immediate retry.
    await VerificationToken.deleteOne({ _id: record._id });
    throw err;
  }
}

function deliveryFailed(purpose: string, err: unknown): never {
  if (err instanceof EmailDeliveryError) {
    // Status and provider code only: never the key, address or message content.
    logger.error(
      { purpose, status: err.status, providerCode: err.providerCode },
      'Email delivery failed',
    );
    const failure = httpError(
      502,
      'We could not send the email right now. Please try again later.',
      'EMAIL_DELIVERY_FAILED',
    );
    failure.expose = true;
    throw failure;
  }
  throw err;
}

// ── Registration ───────────────────────────────────────────────────────────────

async function sendVerificationEmail(pendingId: Types.ObjectId, email: string) {
  const owner = { pendingRegistrationId: pendingId };
  await invalidateTokens(owner, ['email_verification', 'registration_completion']);
  await issueEmailedToken({
    owner,
    purpose: 'email_verification',
    minutes: env.VERIFICATION_TOKEN_EXPIRY_MINUTES,
    to: email,
    subject: `Verify your email for ${BRAND}`,
    buildEmail: (url) =>
      verificationTemplate(url, BRAND, env.VERIFICATION_TOKEN_EXPIRY_MINUTES),
    buildUrl: (token) => `${LINK_ORIGIN}/auth/verify#token=${token}`,
  }).catch((err) => deliveryFailed('email_verification', err));
}

/**
 * Starts (or restarts) registration. Always resolves the same way for the caller so the
 * response never reveals whether an active account already exists.
 */
export async function startRegistration(email: string): Promise<void> {
  if (await emailExists(email)) return;

  const existing = await PendingRegistration.findOne({ email });
  if (
    existing &&
    (await inCooldown({ pendingRegistrationId: existing._id }, 'email_verification'))
  ) {
    return;
  }

  const pending = await PendingRegistration.findOneAndUpdate(
    { email },
    {
      $set: {
        status: 'pending',
        emailVerifiedAt: null,
        expiresAt: minutesFromNow(PENDING_REGISTRATION_TTL_MINUTES),
      },
    },
    { upsert: true, new: true },
  );
  await sendVerificationEmail(pending._id, email);
}

/** Re-sends the verification email for a registration that is still waiting on it. */
export async function resendVerification(email: string): Promise<void> {
  const pending = await PendingRegistration.findOne({
    email,
    status: 'pending',
    expiresAt: { $gt: new Date() },
  });
  if (!pending || (await emailExists(email))) return;
  if (await inCooldown({ pendingRegistrationId: pending._id }, 'email_verification'))
    return;
  await sendVerificationEmail(pending._id, email);
}

/** Consumes an email-verification token and returns a short-lived completion token. */
export async function verifyEmail(token: string): Promise<string> {
  const invalid = () =>
    httpError(400, 'This link is invalid or has expired', 'INVALID_TOKEN');

  const record = await consumeToken(token, 'email_verification');
  if (!record?.pendingRegistrationId) throw invalid();

  const pending = await PendingRegistration.findOneAndUpdate(
    {
      _id: record.pendingRegistrationId,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        status: 'verified',
        emailVerifiedAt: new Date(),
        expiresAt: minutesFromNow(PENDING_REGISTRATION_TTL_MINUTES),
      },
    },
    { new: true },
  );
  if (!pending) throw invalid();

  const { token: registrationToken } = await createToken(
    { pendingRegistrationId: pending._id },
    'registration_completion',
    env.REGISTRATION_TOKEN_EXPIRY_MINUTES,
  );
  return registrationToken;
}

/** Spends the completion token, creates the active, verified account and returns it. */
export async function completeRegistration(
  registrationToken: string,
  password: string,
): Promise<UserDoc> {
  const invalid = () =>
    httpError(400, 'This registration link is invalid or has expired', 'INVALID_TOKEN');

  const record = await consumeToken(registrationToken, 'registration_completion');
  if (!record?.pendingRegistrationId) throw invalid();

  const pending = await PendingRegistration.findOne({
    _id: record.pendingRegistrationId,
    status: 'verified',
    expiresAt: { $gt: new Date() },
  });
  if (!pending) throw invalid();

  const taken = () =>
    httpError(409, 'An account with this email already exists', 'EMAIL_TAKEN');
  // Never overwrite an existing account.
  if (await emailExists(pending.email)) throw taken();

  const passwordHash = await hashPassword(password);
  let user: UserDoc;
  try {
    user = await User.create({
      email: pending.email,
      passwordHash,
      // The sign-up form only collects an email; the local part is a placeholder display name.
      name: pending.email.split('@')[0] || 'Friend',
      status: 'active',
      isEmailVerified: true,
      emailVerifiedAt: pending.emailVerifiedAt ?? new Date(),
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) throw taken();
    throw err;
  }
  await PendingRegistration.deleteOne({ _id: pending._id });
  logger.info({ userId: user.id }, 'User registered');
  return user;
}

// ── Login ──────────────────────────────────────────────────────────────────────

/** Returns the user for valid credentials; every failure is the same generic 401. */
export async function authenticate(email: string, password: string): Promise<UserDoc> {
  const user = await User.findOne({ email }).select('+passwordHash');
  // Always run a verification so response time does not reveal whether the email exists.
  const ok = await verifyPassword(user?.passwordHash ?? (await getDummyHash()), password);
  if (!user || !ok || user.status !== 'active' || !user.isEmailVerified) {
    throw httpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  return user;
}

// ── Google sign-in ─────────────────────────────────────────────────────────────

const GOOGLE_EMAIL_EXISTS_MESSAGE =
  'An account already exists with this email. Please log in using your existing method.';

/**
 * Signs in (or registers) the user behind a verified Google profile. An existing
 * email/password account is never linked just because the email matches: that requires an
 * authenticated session (see linkGoogleAccount).
 */
export async function signInWithGoogle(profile: GoogleProfile): Promise<UserDoc> {
  const existing = await User.findOne({ googleId: profile.googleId });
  if (existing) {
    if (existing.status !== 'active') {
      throw httpError(
        401,
        'Unable to verify your Google account.',
        'GOOGLE_TOKEN_INVALID',
      );
    }
    return existing;
  }

  const emailTaken = () => httpError(409, GOOGLE_EMAIL_EXISTS_MESSAGE, 'EMAIL_EXISTS');
  if (await emailExists(profile.email)) throw emailTaken();

  try {
    const user = await User.create({
      email: profile.email,
      name: profile.name,
      profilePicture: profile.picture,
      googleId: profile.googleId,
      authProvider: 'google',
      status: 'active',
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    });
    logger.info({ userId: user.id }, 'User registered with Google');
    return user;
  } catch (err) {
    if (!isDuplicateKeyError(err)) throw err;
    // Lost a race with a concurrent request for the same Google account.
    const winner = await User.findOne({ googleId: profile.googleId });
    if (winner?.status === 'active') return winner;
    throw emailTaken();
  }
}

/** Links a verified Google account to the signed-in user. */
export async function linkGoogleAccount(
  user: UserDoc,
  profile: GoogleProfile,
): Promise<UserDoc> {
  if (user.googleId === profile.googleId) return user;
  if (user.googleId) {
    throw httpError(
      409,
      'A different Google account is already linked to your account.',
      'GOOGLE_ALREADY_LINKED',
    );
  }

  const alreadyLinked = () =>
    httpError(
      409,
      'This Google account is already linked to another account.',
      'GOOGLE_ALREADY_LINKED',
    );
  if (await User.exists({ googleId: profile.googleId })) throw alreadyLinked();

  user.googleId = profile.googleId;
  user.profilePicture ??= profile.picture;
  // Only accounts with a password can be signed in to here, so the account now has both.
  user.authProvider = 'both';
  try {
    await user.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw alreadyLinked();
    throw err;
  }
  logger.info({ userId: user.id }, 'Google account linked');
  return user;
}

// ── Password reset ─────────────────────────────────────────────────────────────

/** Emails a reset link to active accounts. Never reveals whether the account exists. */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email, status: 'active' });
  if (!user) return;

  const owner = { userId: user._id };
  if (await inCooldown(owner, 'password_reset')) return;

  await invalidateTokens(owner, ['password_reset']);
  try {
    await issueEmailedToken({
      owner,
      purpose: 'password_reset',
      minutes: env.PASSWORD_RESET_EXPIRY_MINUTES,
      to: user.email,
      subject: `Reset your ${BRAND} password`,
      buildEmail: (url) =>
        passwordResetTemplate(url, BRAND, env.PASSWORD_RESET_EXPIRY_MINUTES),
      buildUrl: (token) => `${LINK_ORIGIN}/reset-password#token=${token}`,
    });
  } catch (err) {
    // A failure here must not tell the caller whether the account exists.
    if (err instanceof EmailDeliveryError) {
      logger.error(
        { purpose: 'password_reset', status: err.status, providerCode: err.providerCode },
        'Email delivery failed',
      );
      return;
    }
    throw err;
  }
}

/** Spends a reset token, sets the new password and revokes every session. */
export async function resetPassword(token: string, password: string): Promise<void> {
  const record = await consumeToken(token, 'password_reset');
  const user = record?.userId && (await User.findById(record.userId));
  if (!record || !user || user.status !== 'active') {
    throw httpError(400, 'This link is invalid or has expired', 'INVALID_TOKEN');
  }

  user.passwordHash = await hashPassword(password);
  // A Google-only account that sets a password can now use either method.
  if (user.googleId) user.authProvider = 'both';
  await user.save();
  await invalidateTokens({ userId: user._id }, ['password_reset']);
  await revokeAllSessions(user._id);
  logger.info({ userId: user.id }, 'Password reset');
}
