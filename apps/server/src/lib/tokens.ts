// apps/server/src/lib/tokens.ts
// Opaque random tokens (email verification, registration completion, password reset and
// session cookies). Only the SHA-256 hash is ever stored; the raw value is shown once.

import { createHash, randomBytes } from 'node:crypto';

/** 256 bits of cryptographically secure randomness, hex encoded. */
export function generateSecureToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Expiry timestamps are always computed on the server, never supplied by the client. */
export function minutesFromNow(minutes: number): Date {
  return new Date(Date.now() + minutes * 60_000);
}
