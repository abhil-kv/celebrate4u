import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Express } from 'express';

// Google token verification is mocked: tests never contact Google. `verify` plays the
// role of Google's verdict for a credential string.
const google = vi.hoisted(() => ({
  profiles: {} as Record<string, unknown>,
}));
vi.mock('../src/services/googleAuth.service.js', async () => {
  const { httpError } = await import('../src/lib/httpError.js');
  return {
    verifyGoogleCredential: async (credential: string) => {
      const profile = google.profiles[credential];
      if (!profile) {
        throw httpError(
          401,
          'Unable to verify your Google account.',
          'GOOGLE_TOKEN_INVALID',
        );
      }
      return profile;
    },
  };
});

import { createApp } from '../src/app.js';
import { ensureAuthIndexes } from '../src/lib/db.js';
import { Session } from '../src/models/Session.js';
import { User } from '../src/models/User.js';
import { createVerifiedUser, csrfAgent, signedInAgent } from './helpers/auth.js';

const A = '/api/v1/auth';

let mongod: MongoMemoryServer;
let app: Express;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await ensureAuthIndexes();
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  google.profiles = {
    'cred-new': {
      googleId: 'g-1',
      email: 'gina@example.com',
      name: 'Gina Google',
      picture: 'https://lh3.googleusercontent.com/a/pic',
    },
    'cred-other': {
      googleId: 'g-2',
      email: 'other@example.com',
      name: 'Other',
      picture: null,
    },
  };
  await Promise.all([User.deleteMany({}), Session.deleteMany({})]);
});

async function googleLogin(credential: string) {
  const a = await csrfAgent(app);
  const res = await a.agent
    .post(`${A}/google`)
    .set('x-csrf-token', a.token)
    .send({ credential });
  return { a, res };
}

describe('POST /google', () => {
  it('creates a verified Google user, sets the session cookie and keeps the session', async () => {
    const { a, res } = await googleLogin('cred-new');
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      email: 'gina@example.com',
      name: 'Gina Google',
      profilePicture: 'https://lh3.googleusercontent.com/a/pic',
    });
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|googleId/);
    expect(String(res.headers['set-cookie'])).toMatch(/lc_session=.*HttpOnly/);

    const user = await User.findOne({ email: 'gina@example.com' }).select(
      '+passwordHash',
    );
    expect(user).toMatchObject({
      googleId: 'g-1',
      authProvider: 'google',
      isEmailVerified: true,
    });
    expect(user?.passwordHash).toBeUndefined();

    const me = await a.agent.get(`${A}/me`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('gina@example.com');
  });

  it('logs a returning Google user in without creating a duplicate', async () => {
    await googleLogin('cred-new');
    const { res } = await googleLogin('cred-new');
    expect(res.status).toBe(200);
    expect(await User.countDocuments({})).toBe(1);
    expect(await Session.countDocuments({})).toBe(2);
  });

  it('refuses to sign in to an existing email/password account by email match', async () => {
    await createVerifiedUser('gina@example.com');
    const { res } = await googleLogin('cred-new');
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/log in using your existing method/i);
    expect(res.headers['set-cookie']).toBeUndefined();
    const user = await User.findOne({ email: 'gina@example.com' });
    expect(user?.googleId).toBeUndefined();
    expect(await User.countDocuments({})).toBe(1);
  });

  it('rejects an unverifiable credential', async () => {
    const { res } = await googleLogin('forged');
    expect(res.status).toBe(401);
    expect(await User.countDocuments({})).toBe(0);
  });

  it('rejects a missing or malformed body and requires CSRF', async () => {
    const a = await csrfAgent(app);
    const missing = await a.agent
      .post(`${A}/google`)
      .set('x-csrf-token', a.token)
      .send({});
    expect(missing.status).toBe(400);
    const extra = await a.agent
      .post(`${A}/google`)
      .set('x-csrf-token', a.token)
      .send({ credential: 'cred-new', email: 'attacker@example.com' });
    expect(extra.status).toBe(400);
    const noCsrf = await a.agent.post(`${A}/google`).send({ credential: 'cred-new' });
    expect(noCsrf.status).toBe(403);
  });

  it('does not sign in a disabled Google user', async () => {
    await googleLogin('cred-new');
    await User.updateOne({ googleId: 'g-1' }, { status: 'disabled' });
    const { res } = await googleLogin('cred-new');
    expect(res.status).toBe(401);
  });
});

describe('POST /google/link', () => {
  const link = (s: Awaited<ReturnType<typeof signedInAgent>>, credential: string) =>
    s.agent.post(`${A}/google/link`).set('x-csrf-token', s.token).send({ credential });

  it('requires an authenticated session', async () => {
    const a = await csrfAgent(app);
    const res = await a.agent
      .post(`${A}/google/link`)
      .set('x-csrf-token', a.token)
      .send({ credential: 'cred-other' });
    expect(res.status).toBe(401);
  });

  it('links Google to the signed-in account, then Google sign-in works', async () => {
    const s = await signedInAgent(app, 'other@example.com');
    expect((await link(s, 'cred-other')).status).toBe(200);
    const user = await User.findOne({ email: 'other@example.com' });
    expect(user).toMatchObject({ googleId: 'g-2', authProvider: 'both' });

    const { res } = await googleLogin('cred-other');
    expect(res.status).toBe(200);
    expect(await User.countDocuments({})).toBe(1);
  });

  it('refuses a Google account already linked to another user', async () => {
    await googleLogin('cred-new');
    const s = await signedInAgent(app, 'someone@example.com');
    const res = await link(s, 'cred-new');
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already linked/i);
  });
});
