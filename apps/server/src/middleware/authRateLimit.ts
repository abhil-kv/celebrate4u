// apps/server/src/middleware/authRateLimit.ts
// Per-endpoint limits for the auth routes. Counters are process-local; run a shared store
// (e.g. Redis) behind these when deploying more than one Node.js instance.

import type { Request } from 'express';
import rateLimit, { type Options } from 'express-rate-limit';

const WINDOW_MS = 15 * 60_000;

/** Key by the (already validated and normalised) email in the body; fall back to the IP. */
const byEmail = (req: Request): string =>
  typeof req.body?.email === 'string' ? req.body.email : (req.ip ?? 'unknown');

export function createAuthLimiters(maxOverride?: number) {
  const make = (max: number, extra: Partial<Options> = {}) =>
    rateLimit({
      windowMs: WINDOW_MS,
      max: maxOverride ?? max,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many attempts. Please try again later.' },
      ...extra,
    });

  return {
    register: make(5),
    verifyEmail: make(10),
    completeRegistration: make(10),
    resendIp: make(10),
    resendEmail: make(3, { keyGenerator: byEmail }),
    // Only failed logins count, per IP and per account.
    loginIp: make(5, { skipSuccessfulRequests: true }),
    loginEmail: make(5, { skipSuccessfulRequests: true, keyGenerator: byEmail }),
    google: make(20),
    forgotIp: make(10),
    forgotEmail: make(3, { keyGenerator: byEmail }),
    resetPassword: make(5),
  };
}
