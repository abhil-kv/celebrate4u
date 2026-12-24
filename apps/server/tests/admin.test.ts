// apps/server/tests/admin.test.ts
// Tests for admin authentication and template defaults/pricing management.

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Express } from 'express';

import { createApp } from '../src/app.js';
import { ensureAuthIndexes } from '../src/lib/db.js';
import { Admin, BOOTSTRAP_ADMIN, ensureBootstrapAdmin } from '../src/models/Admin.js';
import { TemplateConfig } from '../src/models/TemplateConfig.js';
import { Session } from '../src/models/Session.js';
import { hashPassword } from '../src/lib/password.js';
import { csrfAgent, TEST_PASSWORD } from './helpers/auth.js';

// Mock Google credential verification
vi.mock('../src/services/googleAuth.service.js', () => ({
  verifyGoogleCredential: vi.fn(async (credential: string) => {
    if (credential === 'google-admin-token') {
      return {
        googleId: BOOTSTRAP_ADMIN.googleId,
        email: BOOTSTRAP_ADMIN.email,
        name: BOOTSTRAP_ADMIN.name,
        picture: BOOTSTRAP_ADMIN.profilePicture,
      };
    }
    if (credential === 'google-non-admin-token') {
      return {
        googleId: '999999999999999999999',
        email: 'randomuser@example.com',
        name: 'Random User',
        picture: 'https://example.com/avatar.jpg',
      };
    }
    throw new Error('Invalid Google credential');
  }),
}));

describe('Admin Authentication & Management', () => {
  let mongod: MongoMemoryServer;
  let app: Express;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await ensureAuthIndexes();
    app = createApp({ dev: true, auth: { authRateLimitMax: 1000 } });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    await Admin.deleteMany({});
    await Session.deleteMany({});
    await TemplateConfig.deleteMany({});
    await ensureBootstrapAdmin();
  });

  it('rejects /api/v1/admin/auth/me when not authenticated', async () => {
    const { agent } = await csrfAgent(app);
    const res = await agent.get('/api/v1/admin/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.authenticated).toBe(false);
  });

  it('authenticates bootstrap admin via Google Sign-In and sets session cookie', async () => {
    const { agent, token } = await csrfAgent(app);
    const res = await agent
      .post('/api/v1/admin/auth/google')
      .set('x-csrf-token', token)
      .send({ credential: 'google-admin-token' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.admin.email).toBe('abhilknight@gmail.com');
    expect(res.body.admin.role).toBe('super_admin');

    // Check /auth/me with the session
    const meRes = await agent.get('/api/v1/admin/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.authenticated).toBe(true);
    expect(meRes.body.admin.email).toBe('abhilknight@gmail.com');
  });

  it('rejects non-admin Google Sign-In with 403', async () => {
    const { agent, token } = await csrfAgent(app);
    const res = await agent
      .post('/api/v1/admin/auth/google')
      .set('x-csrf-token', token)
      .send({ credential: 'google-non-admin-token' });

    expect(res.status).toBe(403);
    expect(res.body.error).toContain('Access denied');
  });

  it('allows admin password login if password is set', async () => {
    const admin = await Admin.findOne({ email: BOOTSTRAP_ADMIN.email });
    expect(admin).not.toBeNull();
    admin!.passwordHash = await hashPassword(TEST_PASSWORD);
    await admin!.save();

    const { agent, token } = await csrfAgent(app);
    const res = await agent
      .post('/api/v1/admin/auth/login')
      .set('x-csrf-token', token)
      .send({ email: BOOTSTRAP_ADMIN.email, password: TEST_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.admin.email).toBe(BOOTSTRAP_ADMIN.email);

    // Logout
    const logoutRes = await agent
      .post('/api/v1/admin/auth/logout')
      .set('x-csrf-token', token);
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/v1/admin/auth/me');
    expect(meAfterLogout.status).toBe(401);
  });

  it('allows authenticated admin to list templates, get template defaults, and update theme + price', async () => {
    const { agent, token } = await csrfAgent(app);
    await agent
      .post('/api/v1/admin/auth/google')
      .set('x-csrf-token', token)
      .send({ credential: 'google-admin-token' });

    // List all templates
    const listRes = await agent.get('/api/v1/admin/templates');
    expect(listRes.status).toBe(200);
    expect(listRes.body.templates.length).toBeGreaterThanOrEqual(30);

    const wedding01 = listRes.body.templates.find(
      (t: { templateId: string }) => t.templateId === 'wedding-01',
    );
    expect(wedding01).toBeDefined();
    expect(wedding01.price).toBe(499);

    // Update wedding-01 default theme and price to 799
    const updatedTheme = {
      ...wedding01.metadata.theme,
      palette: {
        ...wedding01.metadata.theme.palette,
        primary: '#FF0055',
      },
    };
    const updatedMetadata = {
      ...wedding01.metadata,
      theme: updatedTheme,
    };

    const updateRes = await agent
      .put('/api/v1/admin/templates/wedding-01')
      .set('x-csrf-token', token)
      .send({
        price: 799,
        metadata: updatedMetadata,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.success).toBe(true);
    expect(updateRes.body.price).toBe(799);

    // Check GET single template
    const singleRes = await agent.get('/api/v1/admin/templates/wedding-01');
    expect(singleRes.status).toBe(200);
    expect(singleRes.body.price).toBe(799);
    expect(singleRes.body.metadata.theme.palette.primary).toBe('#FF0055');
  });
});
