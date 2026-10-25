// apps/server/src/lib/hash.ts
// Public invitation hash: base62(HMAC_SHA256(HASH_SECRET, userId|eventType|templateNo|
// canonicalJson(metadata)|nonce|createdAtMs)).slice(0, 12). It is generated once, when an
// invitation is first published, and never recomputed: the link stays stable across edits.

import { createHmac, randomBytes } from 'node:crypto';
import { INVITATION_HASH_LENGTH, canonicalJson } from '@lets-celebrate/shared';

import { env } from './env.js';

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/** Encodes bytes as base62 (big-endian, most significant digit first). */
export function base62(bytes: Uint8Array): string {
  let n = 0n;
  for (const b of bytes) n = (n << 8n) | BigInt(b);
  if (n === 0n) return BASE62[0] as string;
  let out = '';
  while (n > 0n) {
    out = (BASE62[Number(n % 62n)] as string) + out;
    n /= 62n;
  }
  return out;
}

export interface HashInput {
  userId: string;
  eventType: string;
  templateNo: number;
  metadata: unknown;
  /** Random per call, so two identical documents never share a hash. */
  nonce?: string;
  createdAtMs?: number;
}

export function generateInvitationHash(input: HashInput): string {
  const nonce = input.nonce ?? randomBytes(16).toString('hex');
  const createdAtMs = input.createdAtMs ?? Date.now();
  const message = [
    input.userId,
    input.eventType,
    String(input.templateNo),
    canonicalJson(input.metadata),
    nonce,
    String(createdAtMs),
  ].join('|');
  const digest = createHmac('sha256', env.HASH_SECRET).update(message).digest();
  return base62(digest).slice(0, INVITATION_HASH_LENGTH);
}
