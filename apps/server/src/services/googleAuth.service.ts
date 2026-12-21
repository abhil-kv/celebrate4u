// apps/server/src/services/googleAuth.service.ts
// Verifies Google Identity Services ID tokens. Identity data is only ever taken from the
// verified token payload, never from anything the browser sends alongside it.

import { OAuth2Client } from 'google-auth-library';

import { env } from '../lib/env.js';
import { httpError } from '../lib/httpError.js';

export interface GoogleProfile {
  /** Google's stable account identifier (`sub`). */
  googleId: string;
  email: string;
  name: string;
  picture: string | null;
}

let client: OAuth2Client | undefined;

/**
 * Verifies signature, expiry, issuer and audience (must equal GOOGLE_CLIENT_ID), then
 * requires a verified email. Tokens are never logged.
 */
export async function verifyGoogleCredential(credential: string): Promise<GoogleProfile> {
  const clientId = env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    const err = httpError(
      503,
      'Google sign-in is not available right now.',
      'GOOGLE_NOT_CONFIGURED',
    );
    err.expose = true;
    throw err;
  }

  const invalid = () =>
    httpError(401, 'Unable to verify your Google account.', 'GOOGLE_TOKEN_INVALID');

  let payload;
  try {
    client ??= new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw invalid();
  }
  if (!payload?.sub || !payload.email) throw invalid();

  if (payload.email_verified !== true) {
    throw httpError(
      400,
      'Please use a verified Google email account.',
      'GOOGLE_EMAIL_UNVERIFIED',
    );
  }

  const email = payload.email.trim().toLowerCase();
  return {
    googleId: payload.sub,
    email,
    name: payload.name?.trim() || email.split('@')[0] || 'Friend',
    picture: payload.picture ?? null,
  };
}
