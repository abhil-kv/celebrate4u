// apps/server/src/lib/cookies.ts
// Cookie names and options for the session + CSRF cookies.

import type { CookieOptions, Response } from 'express';
import { SESSION_COOKIE_NAME } from '@lets-celebrate/shared';
import { env } from './env.js';

export const SESSION_COOKIE = SESSION_COOKIE_NAME;
export const CSRF_COOKIE = 'csrf_token';

export const SESSION_TTL_MS = env.SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000;

const secure = env.NODE_ENV === 'production';

const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure,
  sameSite: 'lax',
  path: '/',
};

export function setSessionCookie(res: Response, sessionToken: string): void {
  res.cookie(SESSION_COOKIE, sessionToken, {
    ...sessionCookieOptions,
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
}

/** CSRF cookie must be readable by JS (double-submit pattern), so httpOnly is false. */
export const csrfCookieOptions: CookieOptions = {
  httpOnly: false,
  secure,
  sameSite: 'lax',
  path: '/',
  maxAge: SESSION_TTL_MS,
};
