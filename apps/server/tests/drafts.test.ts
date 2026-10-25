import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';
import { validateMetadata, type InvitationMetadata } from '@lets-celebrate/shared';

import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { RefreshSession } from '../src/models/RefreshSession.js';
import { Draft } from '../src/models/Draft.js';

let mongod: MongoMemoryServer;
let app: Express;

async function signedInAgent(email: string) {
  const agent = request.agent(app);
  const health = await agent.get('/api/health');
  const cookie = (health.headers['set-cookie'] as unknown as string[]).find((c) =>
    c.startsWith('csrf_token='),
  ) as string;
  const token = decodeURIComponent(cookie.split(';')[0].split('=')[1]);
  const res = await agent.post('/api/auth/register').set('x-csrf-token', token).send({
    name: 'Asha',
    email,
    password: 'Passw0rd!OK',
    confirmPassword: 'Passw0rd!OK',
  });
  expect(res.status).toBe(201);
  return { agent, token };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([User.init(), RefreshSession.init(), Draft.init()]);
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    RefreshSession.deleteMany({}),
    Draft.deleteMany({}),
  ]);
});

describe('GET /api/event-types', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/event-types');
    expect(res.status).toBe(401);
  });

  it('returns the 15 event types', async () => {
    const { agent } = await signedInAgent('a@example.com');
    const res = await agent.get('/api/event-types');
    expect(res.status).toBe(200);
    expect(res.body.eventTypes).toHaveLength(15);
    expect(res.body.eventTypes[0]).toMatchObject({ id: 'wedding', label: 'Wedding' });
  });
});

describe('GET /api/templates', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/templates?eventType=wedding');
    expect(res.status).toBe(401);
  });

  it('returns both templates of an event with manifest and valid sample metadata', async () => {
    const { agent } = await signedInAgent('a@example.com');
    const res = await agent.get('/api/templates?eventType=birthday');
    expect(res.status).toBe(200);
    expect(res.body.templates).toHaveLength(2);
    expect(
      res.body.templates.map(
        (t: { manifest: { templateNo: number } }) => t.manifest.templateNo,
      ),
    ).toEqual([1, 2]);
    for (const t of res.body.templates) {
      expect(t.manifest.eventType).toBe('birthday');
      expect(validateMetadata(t.metadata).success).toBe(true);
    }
  });

  it('rejects an unknown or missing event type', async () => {
    const { agent } = await signedInAgent('a@example.com');
    expect((await agent.get('/api/templates?eventType=nope')).status).toBe(400);
    expect((await agent.get('/api/templates')).status).toBe(400);
  });
});

describe('drafts API', () => {
  async function createDraft(
    s: Awaited<ReturnType<typeof signedInAgent>>,
    templateId = 'wedding-01',
    eventType = 'wedding',
  ) {
    return s.agent
      .post('/api/drafts')
      .set('x-csrf-token', s.token)
      .send({ eventType, templateId });
  }

  it('requires authentication', async () => {
    const res = await request(app).get('/api/drafts/64b7f0f0f0f0f0f0f0f0f0f0');
    expect(res.status).toBe(401);
  });

  it('creates a draft from the template defaults and persists it', async () => {
    const s = await signedInAgent('a@example.com');
    const res = await createDraft(s);
    expect(res.status).toBe(201);
    const { draftId } = res.body as { draftId: string };

    const stored = await Draft.findById(draftId);
    expect(stored).toMatchObject({
      eventType: 'wedding',
      templateId: 'wedding-01',
      templateNo: 1,
    });
    expect(String(stored?.userId)).toBe(
      String((await User.findOne({ email: 'a@example.com' }))?._id),
    );

    const got = await s.agent.get(`/api/drafts/${draftId}`);
    expect(got.status).toBe(200);
    expect(got.body.draft.id).toBe(draftId);
    expect(got.body.draft.metadata.meta.draftId).toBe(draftId);
    expect(validateMetadata(got.body.draft.metadata).success).toBe(true);
  });

  it("lists only the caller's drafts", async () => {
    const owner = await signedInAgent('owner@example.com');
    const other = await signedInAgent('other@example.com');
    const a = (await createDraft(owner)).body as { draftId: string };
    const b = (await createDraft(owner, 'birthday-01', 'birthday')).body as {
      draftId: string;
    };
    await createDraft(other);

    expect((await request(app).get('/api/drafts')).status).toBe(401);
    const res = await owner.agent.get('/api/drafts');
    expect(res.status).toBe(200);
    const ids = (res.body.drafts as { id: string }[]).map((d) => d.id).sort();
    expect(ids).toEqual([a.draftId, b.draftId].sort());
  });

  it('rejects unknown templates, mismatched event types and unknown keys', async () => {
    const s = await signedInAgent('a@example.com');
    expect((await createDraft(s, 'wedding-99')).status).toBe(400);
    expect((await createDraft(s, 'birthday-01', 'wedding')).status).toBe(400);
    const extra = await s.agent
      .post('/api/drafts')
      .set('x-csrf-token', s.token)
      .send({ eventType: 'wedding', templateId: 'wedding-01', userId: 'x' });
    expect(extra.status).toBe(400);
  });

  it('requires the CSRF header on writes', async () => {
    const s = await signedInAgent('a@example.com');
    const res = await s.agent
      .post('/api/drafts')
      .send({ eventType: 'wedding', templateId: 'wedding-01' });
    expect(res.status).toBe(403);
  });

  it('autosaves valid metadata and bumps updatedAt', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = (await createDraft(s)).body as { draftId: string };
    const before = (await s.agent.get(`/api/drafts/${draftId}`)).body.draft;

    const metadata: InvitationMetadata = structuredClone(before.metadata);
    metadata.meta.title = 'Asha & Rahul';
    await new Promise((r) => setTimeout(r, 15));
    const put = await s.agent
      .put(`/api/drafts/${draftId}`)
      .set('x-csrf-token', s.token)
      .send({ metadata });
    expect(put.status).toBe(200);
    expect(new Date(put.body.updatedAt).getTime()).toBeGreaterThan(
      new Date(before.updatedAt).getTime(),
    );

    const after = (await s.agent.get(`/api/drafts/${draftId}`)).body.draft;
    expect(after.metadata.meta.title).toBe('Asha & Rahul');
  });

  it('rejects invalid metadata with path-level issues', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = (await createDraft(s)).body as { draftId: string };
    const metadata = (await s.agent.get(`/api/drafts/${draftId}`)).body.draft.metadata;
    metadata.theme.palette.primary = 'not-a-colour';

    const put = await s.agent
      .put(`/api/drafts/${draftId}`)
      .set('x-csrf-token', s.token)
      .send({ metadata });
    expect(put.status).toBe(400);
    expect(put.body.issues[0].path).toContain('theme.palette.primary');
  });

  it('refuses metadata that changes the draft identity', async () => {
    const s = await signedInAgent('a@example.com');
    const a = (await createDraft(s)).body as { draftId: string };
    const b = (await createDraft(s, 'wedding-02')).body as { draftId: string };
    const metadataB = (await s.agent.get(`/api/drafts/${b.draftId}`)).body.draft.metadata;

    const put = await s.agent
      .put(`/api/drafts/${a.draftId}`)
      .set('x-csrf-token', s.token)
      .send({ metadata: metadataB });
    expect(put.status).toBe(400);
  });

  it("hides other users' drafts behind a 404 on every verb", async () => {
    const owner = await signedInAgent('owner@example.com');
    const other = await signedInAgent('other@example.com');
    const { draftId } = (await createDraft(owner)).body as { draftId: string };
    const metadata = (await owner.agent.get(`/api/drafts/${draftId}`)).body.draft
      .metadata;

    expect((await other.agent.get(`/api/drafts/${draftId}`)).status).toBe(404);
    expect(
      (
        await other.agent
          .put(`/api/drafts/${draftId}`)
          .set('x-csrf-token', other.token)
          .send({ metadata })
      ).status,
    ).toBe(404);
    expect(
      (
        await other.agent
          .delete(`/api/drafts/${draftId}`)
          .set('x-csrf-token', other.token)
      ).status,
    ).toBe(404);
    expect(await Draft.exists({ _id: draftId })).not.toBeNull();
  });

  it('returns 404 for malformed ids and deletes owned drafts', async () => {
    const s = await signedInAgent('a@example.com');
    expect((await s.agent.get('/api/drafts/not-an-id')).status).toBe(404);

    const { draftId } = (await createDraft(s)).body as { draftId: string };
    const del = await s.agent
      .delete(`/api/drafts/${draftId}`)
      .set('x-csrf-token', s.token);
    expect(del.status).toBe(204);
    expect((await s.agent.get(`/api/drafts/${draftId}`)).status).toBe(404);
  });
});
