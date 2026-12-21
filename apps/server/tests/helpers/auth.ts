// Shared sign-in helper for API tests: creates a verified user directly in MongoDB and
// logs in through the real /api/v1/auth/login endpoint.

import request from 'supertest';
import type { Express } from 'express';
import { expect } from 'vitest';

import { hashPassword } from '../../src/lib/password.js';
import { User } from '../../src/models/User.js';

export const TEST_PASSWORD = 'Passw0rd!OK-long';

/** Supertest agent plus the CSRF token it must echo in `x-csrf-token`. */
export async function csrfAgent(app: Express) {
  const agent = request.agent(app);
  const health = await agent.get('/api/health');
  const cookie = (health.headers['set-cookie'] as unknown as string[]).find((c) =>
    c.startsWith('csrf_token='),
  ) as string;
  const token = decodeURIComponent(cookie.split(';')[0].split('=')[1]);
  return { agent, token };
}

export async function createVerifiedUser(email: string, password = TEST_PASSWORD) {
  return User.create({
    email,
    name: 'Asha',
    passwordHash: await hashPassword(password),
    status: 'active',
    isEmailVerified: true,
    emailVerifiedAt: new Date(),
  });
}

export async function signedInAgent(app: Express, email: string) {
  const user = await createVerifiedUser(email);
  const { agent, token } = await csrfAgent(app);
  const res = await agent
    .post('/api/v1/auth/login')
    .set('x-csrf-token', token)
    .send({ email, password: TEST_PASSWORD });
  expect(res.status).toBe(200);
  return { agent, token, userId: String(user._id) };
}
