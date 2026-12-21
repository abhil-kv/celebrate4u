import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';

// Brevo is mocked: tests never contact the provider or use real addresses.
const sent: { to: string; subject: string; htmlContent: string }[] = [];
const mail = vi.hoisted(() => ({ fail: false }));
vi.mock('../src/services/email/email.service.js', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../src/services/email/email.service.js')>();
  return {
    ...actual,
    sendEmail: async (o: { to: string; subject: string; htmlContent: string }) => {
      if (mail.fail) throw new actual.EmailDeliveryError('mock failure', 500, 'mock');
      sent.push(o);
    },
  };
});

import { createApp } from '../src/app.js';
import { ensureAuthIndexes } from '../src/lib/db.js';
import { env } from '../src/lib/env.js';
import { hashToken, generateSecureToken } from '../src/lib/tokens.js';
import { verifyPassword } from '../src/lib/password.js';
import { PendingRegistration } from '../src/models/PendingRegistration.js';
import { Session } from '../src/models/Session.js';
import { User } from '../src/models/User.js';
import { VerificationToken } from '../src/models/VerificationToken.js';
import { TEST_PASSWORD, createVerifiedUser, csrfAgent } from './helpers/auth.js';

const A = '/api/v1/auth';
const EMAIL = 'asha@example.com';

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
  sent.length = 0;
  mail.fail = false;
  await Promise.all([
    User.deleteMany({}),
    PendingRegistration.deleteMany({}),
    VerificationToken.deleteMany({}),
    Session.deleteMany({}),
  ]);
});

/** Extracts the token from the link in the most recent email sent to `to`. */
function lastToken(to = EMAIL): string {
  const mail = [...sent].reverse().find((m) => m.to === to);
  const match = mail?.htmlContent.match(/#token=([a-f0-9]{64})/);
  if (!match) throw new Error('no token email found');
  return match[1] as string;
}

type Agent = Awaited<ReturnType<typeof csrfAgent>>;
const post = (a: Agent, path: string, body?: object) =>
  a.agent.post(`${A}${path}`).set('x-csrf-token', a.token).send(body);

/** Runs register → verify → complete and returns the signed-in agent. */
async function registerFully(email = EMAIL, password = TEST_PASSWORD) {
  const a = await csrfAgent(app);
  expect((await post(a, '/register', { email })).status).toBe(200);
  const verified = await post(a, '/verify-email', { token: lastToken(email) });
  expect(verified.status).toBe(200);
  const done = await post(a, '/complete-registration', {
    registrationToken: verified.body.registrationToken,
    password,
    confirmPassword: password,
  });
  expect(done.status).toBe(201);
  return { a, done };
}

describe('token service', () => {
  it('generates unique 256-bit tokens and hashes them consistently', () => {
    const t1 = generateSecureToken();
    expect(t1).toMatch(/^[a-f0-9]{64}$/);
    expect(generateSecureToken()).not.toBe(t1);
    expect(hashToken(t1)).toBe(hashToken(t1));
    expect(hashToken(t1)).not.toBe(t1);
    expect(hashToken(t1)).toMatch(/^[a-f0-9]{64}$/);
  });
});

describe('POST /register', () => {
  it('creates a pending registration, stores only a token hash and emails the link', async () => {
    const a = await csrfAgent(app);
    const res = await post(a, '/register', { email: ' Asha@Example.COM ' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(JSON.stringify(res.body)).not.toMatch(/[a-f0-9]{64}/); // never returns the token
    expect(await User.countDocuments()).toBe(0); // no account before verification

    const pending = await PendingRegistration.findOne({ email: EMAIL });
    expect(pending?.status).toBe('pending');

    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe(EMAIL);
    expect(sent[0]?.htmlContent).toContain('/auth/verify#token=');

    const token = lastToken();
    const record = await VerificationToken.findOne({ purpose: 'email_verification' });
    expect(record?.tokenHash).toBe(hashToken(token));
    expect(record?.tokenHash).not.toBe(token);
    const ttl = record!.expiresAt.getTime() - Date.now();
    expect(ttl).toBeGreaterThan(9 * 60_000);
    expect(ttl).toBeLessThanOrEqual(10 * 60_000);
  });

  it('validates input and rejects unknown keys', async () => {
    const a = await csrfAgent(app);
    expect((await post(a, '/register', { email: 'not-an-email@' })).status).toBe(400);
    expect((await post(a, '/register', {})).status).toBe(400);
    expect((await post(a, '/register', { email: EMAIL, plan: 'premium' })).status).toBe(
      400,
    );
  });

  it('returns the same generic response for an existing account and sends nothing', async () => {
    await createVerifiedUser(EMAIL);
    const a = await csrfAgent(app);
    const fresh = await post(a, '/register', { email: 'new@example.com' });
    const existing = await post(a, '/register', { email: EMAIL });
    expect(existing.status).toBe(200);
    expect(existing.body).toEqual(fresh.body);
    expect(sent.map((m) => m.to)).toEqual(['new@example.com']);
  });

  it('revokes the previous token when registration is repeated', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const first = lastToken();
    await post(a, '/register', { email: EMAIL });
    const second = lastToken();
    expect(second).not.toBe(first);
    expect(await PendingRegistration.countDocuments({ email: EMAIL })).toBe(1);

    expect((await post(a, '/verify-email', { token: first })).status).toBe(400);
    expect((await post(a, '/verify-email', { token: second })).status).toBe(200);
  });

  it('invalidates the token and reports a failure when Brevo rejects the email', async () => {
    mail.fail = true;
    const a = await csrfAgent(app);
    const res = await post(a, '/register', { email: EMAIL });
    expect(res.status).toBe(502);
    expect(res.body.code).toBe('EMAIL_DELIVERY_FAILED');
    expect(await VerificationToken.countDocuments()).toBe(0);

    // The failed attempt must not trigger the resend cooldown for the next try.
    env.EMAIL_RESEND_COOLDOWN_SECONDS = 60;
    try {
      mail.fail = false;
      expect((await post(a, '/register', { email: EMAIL })).status).toBe(200);
      expect(sent).toHaveLength(1);
    } finally {
      env.EMAIL_RESEND_COOLDOWN_SECONDS = 0;
    }
  });

  it('requires a CSRF token', async () => {
    const res = await request(app).post(`${A}/register`).send({ email: EMAIL });
    expect(res.status).toBe(403);
  });
});

describe('POST /verify-email', () => {
  it('accepts a valid token once and returns a completion token', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const token = lastToken();

    const ok = await post(a, '/verify-email', { token });
    expect(ok.status).toBe(200);
    expect(ok.body).toMatchObject({ success: true, verified: true });
    expect(ok.body.registrationToken).toMatch(/^[a-f0-9]{64}$/);
    expect(await User.countDocuments()).toBe(0); // still no account
    expect((await PendingRegistration.findOne({ email: EMAIL }))?.status).toBe(
      'verified',
    );

    expect((await post(a, '/verify-email', { token })).status).toBe(400); // reuse
  });

  it('rejects invalid, missing and wrong-purpose tokens', async () => {
    const a = await csrfAgent(app);
    expect((await post(a, '/verify-email', { token: 'a'.repeat(64) })).status).toBe(400);
    expect((await post(a, '/verify-email', {})).status).toBe(400);

    await post(a, '/register', { email: EMAIL });
    const verified = await post(a, '/verify-email', { token: lastToken() });
    // A completion token cannot be used as a verification token.
    expect(
      (await post(a, '/verify-email', { token: verified.body.registrationToken })).status,
    ).toBe(400);
  });

  it('rejects an expired token', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    await VerificationToken.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    expect((await post(a, '/verify-email', { token: lastToken() })).status).toBe(400);
  });

  it('lets only one of several concurrent requests consume the token', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const token = lastToken();
    const results = await Promise.all(
      Array.from({ length: 5 }, () => post(a, '/verify-email', { token })),
    );
    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.status === 400)).toHaveLength(4);
  });
});

describe('POST /complete-registration', () => {
  it('creates a verified active user with an Argon2id hash and a session cookie', async () => {
    const { a, done } = await registerFully();

    expect(done.body.user).toMatchObject({ email: EMAIL, plan: 'free' });
    expect(done.body.user.passwordHash).toBeUndefined();

    const cookies = (done.headers['set-cookie'] as unknown as string[]).join('\n');
    expect(cookies).toMatch(/lc_session=[a-f0-9]{64}.*HttpOnly/);

    const user = await User.findOne({ email: EMAIL }).select('+passwordHash');
    expect(user).toMatchObject({ status: 'active', isEmailVerified: true });
    expect(user?.passwordHash).toMatch(/^\$argon2id\$/);
    expect(await verifyPassword(user!.passwordHash, TEST_PASSWORD)).toBe(true);
    expect(await PendingRegistration.countDocuments()).toBe(0);

    // The cookie holds the raw token; MongoDB only has its hash.
    const raw = cookies.match(/lc_session=([a-f0-9]{64})/)![1] as string;
    const session = await Session.findOne({ userId: user!._id });
    expect(session?.sessionTokenHash).toBe(hashToken(raw));
    expect(session?.sessionTokenHash).not.toBe(raw);

    expect((await a.agent.get(`${A}/me`)).status).toBe(200);
  });

  it('rejects mismatched, weak and over-long passwords', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const { registrationToken } = (await post(a, '/verify-email', { token: lastToken() }))
      .body;
    const send = (password: string, confirmPassword = password) =>
      post(a, '/complete-registration', { registrationToken, password, confirmPassword });

    const mismatch = await send(TEST_PASSWORD, 'Different1!Different');
    expect(mismatch.status).toBe(400);
    expect(JSON.stringify(mismatch.body.issues)).toContain('Passwords do not match');
    expect((await send('Short1!')).status).toBe(400);
    expect((await send('nouppercase1!nouppercase')).status).toBe(400);
    expect((await send('Aa1!' + 'a'.repeat(130))).status).toBe(400);

    // Validation failures must not consume the token.
    expect((await send(TEST_PASSWORD)).status).toBe(201);
  });

  it('rejects a reused, invalid or expired completion token', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const { registrationToken } = (await post(a, '/verify-email', { token: lastToken() }))
      .body;
    const body = {
      registrationToken,
      password: TEST_PASSWORD,
      confirmPassword: TEST_PASSWORD,
    };

    expect((await post(a, '/complete-registration', body)).status).toBe(201);
    expect((await post(a, '/complete-registration', body)).status).toBe(400);
    expect(
      (
        await post(a, '/complete-registration', {
          ...body,
          registrationToken: 'x'.repeat(64),
        })
      ).status,
    ).toBe(400);

    const b = await csrfAgent(app);
    await post(b, '/register', { email: 'b@example.com' });
    const second = (await post(b, '/verify-email', { token: lastToken('b@example.com') }))
      .body;
    await VerificationToken.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    expect(
      (
        await post(b, '/complete-registration', {
          ...body,
          registrationToken: second.registrationToken,
        })
      ).status,
    ).toBe(400);
  });

  it('does not accept an email-verification token', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const res = await post(a, '/complete-registration', {
      registrationToken: lastToken(),
      password: TEST_PASSWORD,
      confirmPassword: TEST_PASSWORD,
    });
    expect(res.status).toBe(400);
  });

  it('never overwrites an account that appeared in the meantime', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const { registrationToken } = (await post(a, '/verify-email', { token: lastToken() }))
      .body;
    const existing = await createVerifiedUser(EMAIL, 'Original1!Original');

    const res = await post(a, '/complete-registration', {
      registrationToken,
      password: TEST_PASSWORD,
      confirmPassword: TEST_PASSWORD,
    });
    expect(res.status).toBe(409);
    const stored = await User.findById(existing._id).select('+passwordHash');
    expect(await verifyPassword(stored!.passwordHash, 'Original1!Original')).toBe(true);
  });
});

describe('POST /resend-verification', () => {
  it('issues a new token and invalidates the old one', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const first = lastToken();

    const res = await post(a, '/resend-verification', { email: EMAIL });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(2);
    expect((await post(a, '/verify-email', { token: first })).status).toBe(400);
    expect((await post(a, '/verify-email', { token: lastToken() })).status).toBe(200);
  });

  it('answers generically and sends nothing for unknown or active emails', async () => {
    await createVerifiedUser(EMAIL);
    const a = await csrfAgent(app);
    const unknown = await post(a, '/resend-verification', {
      email: 'nobody@example.com',
    });
    const active = await post(a, '/resend-verification', { email: EMAIL });
    expect(unknown.status).toBe(200);
    expect(active.body).toEqual(unknown.body);
    expect(sent).toHaveLength(0);
  });
});

describe('POST /login', () => {
  beforeEach(async () => {
    await createVerifiedUser(EMAIL);
  });

  it('logs in with correct credentials and sets an HttpOnly cookie', async () => {
    const a = await csrfAgent(app);
    const res = await post(a, '/login', { email: EMAIL, password: TEST_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(EMAIL);
    expect(res.body.user.passwordHash).toBeUndefined();
    expect((res.headers['set-cookie'] as unknown as string[]).join()).toMatch(
      /lc_session=.*HttpOnly/,
    );
    expect(await Session.countDocuments()).toBe(1);
  });

  it('gives the same generic error for wrong password, unknown email, unverified and disabled accounts', async () => {
    await User.create({
      email: 'unverified@example.com',
      name: 'U',
      passwordHash: (await User.findOne({ email: EMAIL }).select('+passwordHash'))!
        .passwordHash,
      isEmailVerified: false,
    });
    await User.updateOne({ email: EMAIL }, { status: 'disabled' });
    await createVerifiedUser('active@example.com');

    const a = await csrfAgent(app);
    const attempts = [
      { email: 'active@example.com', password: 'WrongPass1!WrongPass' },
      { email: 'nobody@example.com', password: TEST_PASSWORD },
      { email: 'unverified@example.com', password: TEST_PASSWORD },
      { email: EMAIL, password: TEST_PASSWORD }, // disabled
    ];
    for (const body of attempts) {
      const res = await post(a, '/login', body);
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid email or password');
    }
  });

  it('rate limits failed attempts per account', async () => {
    const limited = createApp({ dev: false });
    const a = await csrfAgent(limited);
    const attempt = () =>
      a.agent
        .post(`${A}/login`)
        .set('x-csrf-token', a.token)
        .send({ email: EMAIL, password: 'WrongPass1!WrongPass' });
    for (let i = 0; i < 5; i++) expect((await attempt()).status).toBe(401);
    expect((await attempt()).status).toBe(429);
  });
});

describe('sessions: /me and /logout', () => {
  it('GET /me returns 401 without, with an invalid and with an expired cookie', async () => {
    const none = await request(app).get(`${A}/me`);
    expect(none.status).toBe(401);
    expect(none.body).toMatchObject({ success: false, authenticated: false });

    const invalid = await request(app).get(`${A}/me`).set('Cookie', 'lc_session=garbage');
    expect(invalid.status).toBe(401);

    const { a } = await registerFully();
    await Session.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    expect((await a.agent.get(`${A}/me`)).status).toBe(401);
  });

  it('rejects a session whose account was disabled', async () => {
    const { a } = await registerFully();
    await User.updateOne({ email: EMAIL }, { status: 'disabled' });
    expect((await a.agent.get(`${A}/me`)).status).toBe(401);
    expect((await a.agent.get('/api/drafts')).status).toBe(401);
  });

  it('logout deletes the session in MongoDB, so a copied cookie stops working', async () => {
    const { a, done } = await registerFully();
    const cookie = (done.headers['set-cookie'] as unknown as string[])
      .find((c) => c.startsWith('lc_session='))!
      .split(';')[0] as string;

    const me = await a.agent.get(`${A}/me`);
    expect(me.status).toBe(200);
    expect(me.body).toMatchObject({ success: true, authenticated: true });

    expect((await post(a, '/logout')).status).toBe(200);
    expect(await Session.countDocuments()).toBe(0);
    expect((await a.agent.get(`${A}/me`)).status).toBe(401);
    expect((await request(app).get(`${A}/me`).set('Cookie', cookie)).status).toBe(401);
  });
});

describe('password reset', () => {
  it('emails a one-time link, resets the password and revokes all sessions', async () => {
    const { a } = await registerFully();
    const a2 = await csrfAgent(app);
    await post(a2, '/forgot-password', { email: EMAIL });
    expect(sent.at(-1)?.htmlContent).toContain('/reset-password#token=');
    const token = lastToken();
    expect(
      (await VerificationToken.findOne({ purpose: 'password_reset' }))?.tokenHash,
    ).toBe(hashToken(token));

    const newPassword = 'Brand-New1!Password';
    const res = await post(a2, '/reset-password', {
      token,
      password: newPassword,
      confirmPassword: newPassword,
    });
    expect(res.status).toBe(200);
    expect(await Session.countDocuments()).toBe(0);
    expect((await a.agent.get(`${A}/me`)).status).toBe(401);

    // Single use.
    expect(
      (
        await post(a2, '/reset-password', {
          token,
          password: newPassword,
          confirmPassword: newPassword,
        })
      ).status,
    ).toBe(400);

    expect(
      (await post(a2, '/login', { email: EMAIL, password: TEST_PASSWORD })).status,
    ).toBe(401);
    expect(
      (await post(a2, '/login', { email: EMAIL, password: newPassword })).status,
    ).toBe(200);
  });

  it('answers generically for unknown accounts and sends nothing', async () => {
    await createVerifiedUser(EMAIL);
    const a = await csrfAgent(app);
    const known = await post(a, '/forgot-password', { email: EMAIL });
    const unknown = await post(a, '/forgot-password', { email: 'nobody@example.com' });
    expect(unknown.status).toBe(200);
    expect(unknown.body).toEqual(known.body);
    expect(sent.map((m) => m.to)).toEqual([EMAIL]);
  });

  it('does not reveal whether the account exists when delivery fails', async () => {
    await createVerifiedUser(EMAIL);
    mail.fail = true;
    const a = await csrfAgent(app);
    expect((await post(a, '/forgot-password', { email: EMAIL })).status).toBe(200);
  });

  it('invalidates earlier reset tokens and rejects expired, invalid and weak requests', async () => {
    await createVerifiedUser(EMAIL);
    const a = await csrfAgent(app);
    await post(a, '/forgot-password', { email: EMAIL });
    const first = lastToken();
    await post(a, '/forgot-password', { email: EMAIL });
    const second = lastToken();
    const body = (token: string, password = 'Brand-New1!Password') => ({
      token,
      password,
      confirmPassword: password,
    });

    expect((await post(a, '/reset-password', body(first))).status).toBe(400);
    expect((await post(a, '/reset-password', body('f'.repeat(64)))).status).toBe(400);
    expect((await post(a, '/reset-password', body(second, 'weak'))).status).toBe(400);

    await VerificationToken.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    expect((await post(a, '/reset-password', body(second))).status).toBe(400);
  });

  it('does not accept a verification token for a reset', async () => {
    const a = await csrfAgent(app);
    await post(a, '/register', { email: EMAIL });
    const res = await post(a, '/reset-password', {
      token: lastToken(),
      password: 'Brand-New1!Password',
      confirmPassword: 'Brand-New1!Password',
    });
    expect(res.status).toBe(400);
  });
});

describe('abuse protection', () => {
  it('limits registration to 5 requests per window', async () => {
    const limited = createApp({ dev: false });
    const a = await csrfAgent(limited);
    const send = () =>
      a.agent.post(`${A}/register`).set('x-csrf-token', a.token).send({ email: EMAIL });
    for (let i = 0; i < 5; i++) expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(429);
  });

  it('enforces the resend cooldown between emails to the same address', async () => {
    env.EMAIL_RESEND_COOLDOWN_SECONDS = 60;
    try {
      const a = await csrfAgent(app);
      await post(a, '/register', { email: EMAIL });
      await post(a, '/register', { email: EMAIL });
      await post(a, '/resend-verification', { email: EMAIL });
      expect(sent).toHaveLength(1);
    } finally {
      env.EMAIL_RESEND_COOLDOWN_SECONDS = 0;
    }
  });
});
