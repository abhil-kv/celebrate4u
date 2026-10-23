import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';

import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { RefreshSession } from '../src/models/RefreshSession.js';

let mongod: MongoMemoryServer;
let app: Express;

const validUser = {
  name: 'Asha',
  email: 'asha@example.com',
  password: 'Passw0rd!OK',
  confirmPassword: 'Passw0rd!OK',
};

/** Supertest agent that automatically echoes the CSRF cookie into the header. */
async function csrfAgent() {
  const agent = request.agent(app);
  const res = await agent.get('/api/health');
  const cookie = (res.headers['set-cookie'] as unknown as string[]).find((c) =>
    c.startsWith('csrf_token='),
  ) as string;
  const token = decodeURIComponent(cookie.split(';')[0].split('=')[1]);
  return { agent, token };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await User.init();
  await RefreshSession.init();
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await RefreshSession.deleteMany({});
});

describe('POST /api/auth/register', () => {
  it('creates a user, hashes the password and sets httpOnly cookies', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: validUser.email, plan: 'free' });
    expect(res.body.user.passwordHash).toBeUndefined();

    const cookies = (res.headers['set-cookie'] as unknown as string[]).join('\n');
    expect(cookies).toMatch(/access_token=.*HttpOnly/);
    expect(cookies).toMatch(/refresh_token=.*HttpOnly/);

    const stored = await User.findOne({ email: validUser.email }).select('+passwordHash');
    expect(stored?.passwordHash).toMatch(/^\$2[aby]\$12\$/);
  });

  it('rejects duplicate emails with 409', async () => {
    const { agent, token } = await csrfAgent();
    await agent.post('/api/auth/register').set('x-csrf-token', token).send(validUser);
    const res = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send(validUser);
    expect(res.status).toBe(409);
  });

  it('rejects weak passwords and unknown keys', async () => {
    const { agent, token } = await csrfAgent();
    const weak = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send({ ...validUser, password: 'short', confirmPassword: 'short' });
    expect(weak.status).toBe(400);

    const mismatch = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send({ ...validUser, confirmPassword: 'Different1!' });
    expect(mismatch.status).toBe(400);
    expect(JSON.stringify(mismatch.body.issues)).toContain('Passwords do not match');

    const badEmail = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send({ ...validUser, email: 'not-an-email@' });
    expect(badEmail.status).toBe(400);

    const extra = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send({ ...validUser, plan: 'premium' });
    expect(extra.status).toBe(400);
  });

  it('rejects requests without a CSRF token', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);
    expect(res.status).toBe(403);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    const { agent, token } = await csrfAgent();
    await agent.post('/api/auth/register').set('x-csrf-token', token).send(validUser);
  });

  it('logs in with correct credentials', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/login')
      .set('x-csrf-token', token)
      .send({ email: validUser.email, password: validUser.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(validUser.email);
  });

  it('rejects a wrong password with a generic message', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/login')
      .set('x-csrf-token', token)
      .send({ email: validUser.email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('returns the same error for an unknown email', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/login')
      .set('x-csrf-token', token)
      .send({ email: 'nobody@example.com', password: 'WrongPass1' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });
});

describe('protected routes', () => {
  it('GET /api/me without a cookie returns 401', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/me with a session returns the user, and logout ends it', async () => {
    const { agent, token } = await csrfAgent();
    await agent.post('/api/auth/register').set('x-csrf-token', token).send(validUser);

    const me = await agent.get('/api/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(validUser.email);

    const out = await agent.post('/api/auth/logout').set('x-csrf-token', token);
    expect(out.status).toBe(204);

    const after = await agent.get('/api/me');
    expect(after.status).toBe(401);
  });
});

describe('POST /api/auth/refresh', () => {
  it('rotates the refresh token and rejects reuse of the old one', async () => {
    const { agent, token } = await csrfAgent();
    const reg = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', token)
      .send(validUser);
    const oldRefresh = (reg.headers['set-cookie'] as unknown as string[])
      .find((c) => c.startsWith('refresh_token='))!
      .split(';')[0];

    const ok = await agent.post('/api/auth/refresh').set('x-csrf-token', token);
    expect(ok.status).toBe(200);

    const replay = await request(app)
      .post('/api/auth/refresh')
      .set('x-csrf-token', token)
      .set('Cookie', [oldRefresh, `csrf_token=${token}`]);
    expect(replay.status).toBe(401);

    // Reuse revokes the whole family, so the rotated token no longer works either.
    const afterTheft = await agent.post('/api/auth/refresh').set('x-csrf-token', token);
    expect(afterTheft.status).toBe(401);
  });

  it('returns 401 without a refresh cookie', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent.post('/api/auth/refresh').set('x-csrf-token', token);
    expect(res.status).toBe(401);
  });
});
