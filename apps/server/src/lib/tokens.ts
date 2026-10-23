// apps/server/src/lib/tokens.ts
// JWT helpers. Access and refresh tokens carry a `typ` claim so one cannot be
// used in place of the other. Algorithms are pinned to HS256.

import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { env } from './env.js';

export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const ISSUER = 'lets-celebrate';
const AUDIENCE = 'lets-celebrate-web';

interface TokenClaims {
  typ: 'access' | 'refresh';
  sub: string;
  jti?: string;
}

export function signAccessToken(userId: string): string {
  return jwt.sign({ typ: 'access' }, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: userId,
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: ACCESS_TTL_SECONDS,
  });
}

export function signRefreshToken(userId: string): { token: string; jti: string } {
  const jti = randomUUID();
  const token = jwt.sign({ typ: 'refresh' }, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: userId,
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: REFRESH_TTL_SECONDS,
    jwtid: jti,
  });
  return { token, jti };
}

function verify(token: string, typ: TokenClaims['typ']): TokenClaims | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    if (typeof payload === 'string' || payload.typ !== typ || !payload.sub) return null;
    return { typ, sub: payload.sub, jti: payload.jti };
  } catch {
    return null;
  }
}

export const verifyAccessToken = (token: string) => verify(token, 'access');
export const verifyRefreshToken = (token: string) => verify(token, 'refresh');
