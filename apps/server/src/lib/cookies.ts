// apps/server/src/lib/cookies.ts
// Cookie names and options for auth + CSRF.

import type { CookieOptions, Response } from 'express';
import { env } from './env.js';
import { ACCESS_TTL_SECONDS, REFRESH_TTL_SECONDS } from './tokens.js';

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';
export const CSRF_COOKIE = 'csrf_token';

const secure = env.NODE_ENV === 'production';

const baseAuthOptions: CookieOptions = {
  httpOnly: true,
  secure,
  sameSite: 'lax',
  path: '/',
};

export function setAuthCookies(res: Response, access: string, refresh: string): void {
  res.cookie(ACCESS_COOKIE, access, {
    ...baseAuthOptions,
    maxAge: ACCESS_TTL_SECONDS * 1000,
  });
  res.cookie(REFRESH_COOKIE, refresh, {
    ...baseAuthOptions,
    maxAge: REFRESH_TTL_SECONDS * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, baseAuthOptions);
  res.clearCookie(REFRESH_COOKIE, baseAuthOptions);
}

/** CSRF cookie must be readable by JS (double-submit pattern), so httpOnly is false. */
export const csrfCookieOptions: CookieOptions = {
  httpOnly: false,
  secure,
  sameSite: 'lax',
  path: '/',
  maxAge: REFRESH_TTL_SECONDS * 1000,
};
