// apps/server/src/middleware/csrf.ts
// Double-submit-cookie CSRF protection.
// - `ensureCsrfCookie` issues a random token cookie (readable by JS) when absent.
// - `verifyCsrf` requires state-changing requests to echo it in `x-csrf-token`.
// An attacker on another origin can neither read the cookie nor set the header.

import { randomBytes, timingSafeEqual } from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { CSRF_COOKIE, csrfCookieOptions } from '../lib/cookies.js';
import { httpError } from '../lib/httpError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
export const CSRF_HEADER = 'x-csrf-token';

export function ensureCsrfCookie(req: Request, res: Response, next: NextFunction): void {
  if (!req.url.startsWith('/_next/') && !req.cookies?.[CSRF_COOKIE]) {
    const token = randomBytes(32).toString('base64url');
    req.cookies[CSRF_COOKIE] = token;
    res.cookie(CSRF_COOKIE, token, csrfCookieOptions);
  }
  next();
}

export function verifyCsrf(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) return next();

  const cookie = req.cookies?.[CSRF_COOKIE];
  const header = req.get(CSRF_HEADER);
  if (typeof cookie !== 'string' || typeof header !== 'string') {
    return next(httpError(403, 'Invalid CSRF token', 'CSRF'));
  }
  const a = Buffer.from(cookie);
  const b = Buffer.from(header);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return next(httpError(403, 'Invalid CSRF token', 'CSRF'));
  }
  next();
}
