import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';
import sharp from 'sharp';
import {
  HeadObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectsCommand,
} from '@aws-sdk/client-s3';

import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { RefreshSession } from '../src/models/RefreshSession.js';
import { Draft } from '../src/models/Draft.js';
import { Asset } from '../src/models/Asset.js';
import { s3 } from '../src/lib/s3.js';
import { collectAssetIds, promoteAssets } from '../src/services/assets.js';
import { cleanupAssets } from '../src/jobs/cleanupAssets.js';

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
  return { agent, token, user: res.body.user };
}

async function createDraft(s: Awaited<ReturnType<typeof signedInAgent>>) {
  const res = await s.agent
    .post('/api/drafts')
    .set('x-csrf-token', s.token)
    .send({ eventType: 'wedding', templateId: 'wedding-01' });
  expect(res.status).toBe(201);
  return res.body.draftId as string;
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([User.init(), RefreshSession.init(), Draft.init(), Asset.init()]);
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  vi.restoreAllMocks();
  await Promise.all([
    User.deleteMany({}),
    RefreshSession.deleteMany({}),
    Draft.deleteMany({}),
    Asset.deleteMany({}),
  ]);
});

describe('POST /api/uploads/presign', () => {
  it('requires authentication', async () => {
    const agent = request.agent(app);
    const health = await agent.get('/api/health');
    const cookie = (health.headers['set-cookie'] as unknown as string[]).find((c) =>
      c.startsWith('csrf_token='),
    ) as string;
    const token = decodeURIComponent(cookie.split(';')[0].split('=')[1]);

    const res = await agent.post('/api/uploads/presign').set('x-csrf-token', token).send({
      fileName: 'photo.jpg',
      mimeType: 'image/jpeg',
      size: 10000,
      draftId: new mongoose.Types.ObjectId().toString(),
    });
    expect(res.status).toBe(401);
  });

  it('rejects foreign or non-existent draft', async () => {
    const s = await signedInAgent('u1@example.com');
    const fakeDraftId = new mongoose.Types.ObjectId().toString();

    const res = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'photo.jpg',
        mimeType: 'image/jpeg',
        size: 50000,
        draftId: fakeDraftId,
      });

    expect(res.status).toBe(404);
  });

  it('rejects unallowed mime type', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    const res = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'malicious.exe',
        mimeType: 'application/x-msdownload',
        size: 50000,
        draftId,
      });

    expect(res.status).toBe(415);
  });

  it('rejects file larger than max size', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    const res = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'huge.jpg',
        mimeType: 'image/jpeg',
        size: 15 * 1024 * 1024, // 15 MB > 10 MB limit
        draftId,
      });

    expect(res.status).toBe(413);
  });

  it('successfully returns presigned PUT url and creates pending asset', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    const res = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'photo.jpg',
        mimeType: 'image/jpeg',
        size: 1024 * 500,
        draftId,
      });

    expect(res.status).toBe(200);
    expect(res.body.assetId).toBeDefined();
    expect(res.body.uploadUrl).toBeDefined();
    expect(res.body.method).toBe('PUT');
    expect(res.body.headers['Content-Type']).toBe('image/jpeg');

    const asset = await Asset.findOne({ assetId: res.body.assetId });
    expect(asset).not.toBeNull();
    expect(asset?.status).toBe('pending');
    expect(asset?.declaredSize).toBe(1024 * 500);
  });
});

describe('POST /api/uploads/confirm', () => {
  it('returns 404 when assetId does not exist', async () => {
    const s = await signedInAgent('u1@example.com');
    const res = await s.agent
      .post('/api/uploads/confirm')
      .set('x-csrf-token', s.token)
      .send({ assetId: crypto.randomUUID() });

    expect(res.status).toBe(404);
  });

  it('processes valid uploaded image with sharp and marks asset ready', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    // Create a real 600x400 PNG fixture
    const pngBuffer = await sharp({
      create: {
        width: 600,
        height: 400,
        channels: 4,
        background: { r: 220, g: 50, b: 50, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const presignRes = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'test.png',
        mimeType: 'image/png',
        size: pngBuffer.length,
        draftId,
      });

    const assetId = presignRes.body.assetId;

    // Mock S3 responses for HeadObject, GetObject, PutObject, DeleteObjects
    vi.spyOn(s3, 'send').mockImplementation(async (command: any) => {
      if (command instanceof HeadObjectCommand) {
        return { ContentLength: pngBuffer.length } as any;
      }
      if (command instanceof GetObjectCommand) {
        return {
          Body: {
            transformToByteArray: async () => new Uint8Array(pngBuffer),
          },
        } as any;
      }
      if (command instanceof PutObjectCommand) {
        return {} as any;
      }
      if (command instanceof DeleteObjectsCommand) {
        return {} as any;
      }
      return {} as any;
    });

    const confirmRes = await s.agent
      .post('/api/uploads/confirm')
      .set('x-csrf-token', s.token)
      .send({ assetId });

    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.assetId).toBe(assetId);
    expect(confirmRes.body.status).toBe('ready');
    expect(confirmRes.body.url).toContain('.webp');
    expect(confirmRes.body.thumbUrl).toContain('_thumb.webp');
    expect(confirmRes.body.width).toBe(600);
    expect(confirmRes.body.height).toBe(400);
    expect(confirmRes.body.orientation).toBe('landscape');
    expect(confirmRes.body.dominantColor).toMatch(/^#[0-9a-fA-F]{6}$/);

    const updated = await Asset.findOne({ assetId });
    expect(updated?.status).toBe('ready');

    // Confirm is idempotent
    const secondConfirm = await s.agent
      .post('/api/uploads/confirm')
      .set('x-csrf-token', s.token)
      .send({ assetId });
    expect(secondConfirm.status).toBe(200);
    expect(secondConfirm.body.assetId).toBe(assetId);
  });

  it('rejects image smaller than MIN_IMAGE_SIDE (400px)', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    const tinyPng = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 4,
        background: { r: 50, g: 50, b: 200, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const presignRes = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'tiny.png',
        mimeType: 'image/png',
        size: tinyPng.length,
        draftId,
      });

    const assetId = presignRes.body.assetId;

    vi.spyOn(s3, 'send').mockImplementation(async (command: any) => {
      if (command instanceof HeadObjectCommand) {
        return { ContentLength: tinyPng.length } as any;
      }
      if (command instanceof GetObjectCommand) {
        return {
          Body: {
            transformToByteArray: async () => new Uint8Array(tinyPng),
          },
        } as any;
      }
      return {} as any;
    });

    const res = await s.agent
      .post('/api/uploads/confirm')
      .set('x-csrf-token', s.token)
      .send({ assetId });

    expect(res.status).toBe(422);

    const asset = await Asset.findOne({ assetId });
    expect(asset?.status).toBe('failed');
  });

  it('rejects fake file with mismatched magic bytes', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    const fakeBytes = Buffer.from('NOT A REAL IMAGE FILE BYTES 1234567890');

    const presignRes = await s.agent
      .post('/api/uploads/presign')
      .set('x-csrf-token', s.token)
      .send({
        fileName: 'fake.jpg',
        mimeType: 'image/jpeg',
        size: fakeBytes.length,
        draftId,
      });

    const assetId = presignRes.body.assetId;

    vi.spyOn(s3, 'send').mockImplementation(async (command: any) => {
      if (command instanceof HeadObjectCommand) {
        return { ContentLength: fakeBytes.length } as any;
      }
      if (command instanceof GetObjectCommand) {
        return {
          Body: {
            transformToByteArray: async () => new Uint8Array(fakeBytes),
          },
        } as any;
      }
      return {} as any;
    });

    const res = await s.agent
      .post('/api/uploads/confirm')
      .set('x-csrf-token', s.token)
      .send({ assetId });

    expect(res.status).toBe(415);
  });
});

describe('GET /api/uploads and DELETE /api/uploads/:assetId', () => {
  it('lists uploaded assets for a draft and deletes successfully', async () => {
    const s = await signedInAgent('u1@example.com');
    const draftId = await createDraft(s);

    const assetId = crypto.randomUUID();
    await Asset.create({
      assetId,
      userId: s.user.id,
      draftId,
      kind: 'image',
      status: 'ready',
      originalName: 'pic.jpg',
      url: 'http://cdn/assets/pic.webp',
      thumbUrl: 'http://cdn/assets/pic_thumb.webp',
      key: 'assets/pic.webp',
      thumbKey: 'assets/pic_thumb.webp',
      width: 800,
      height: 600,
      bytes: 50000,
    });

    const listRes = await s.agent.get(`/api/uploads?draftId=${draftId}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].assetId).toBe(assetId);

    vi.spyOn(s3, 'send').mockResolvedValue({} as any);
    const delRes = await s.agent
      .delete(`/api/uploads/${assetId}`)
      .set('x-csrf-token', s.token);

    expect(delRes.status).toBe(204);
    const remaining = await Asset.findOne({ assetId });
    expect(remaining).toBeNull();
  });

  it('rejects deletion of published assets with 409', async () => {
    const s = await signedInAgent('u1@example.com');
    const assetId = crypto.randomUUID();
    await Asset.create({
      assetId,
      userId: s.user.id,
      status: 'published',
      url: 'http://cdn/pic.webp',
      bytes: 50000,
    });

    const delRes = await s.agent
      .delete(`/api/uploads/${assetId}`)
      .set('x-csrf-token', s.token);

    expect(delRes.status).toBe(409);
  });
});

describe('Asset helpers and cleanup job', () => {
  it('collectAssetIds collects all asset references from metadata', () => {
    const meta = {
      sections: [
        {
          elements: [
            { id: '1', kind: 'text' },
            { id: '2', kind: 'image', image: { assetId: 'asset-1' } },
            { id: '3', kind: 'image', image: { assetId: 'asset-2' } },
          ],
        },
      ],
      music: { assetId: 'music-1', url: 'http://music.mp3' },
      seo: { ogImage: { assetId: 'og-1', url: 'http://og.jpg' } },
    } as any;

    const ids = collectAssetIds(meta);
    expect(ids).toContain('asset-1');
    expect(ids).toContain('asset-2');
    expect(ids).toContain('music-1');
    expect(ids).toContain('og-1');
  });

  it('promoteAssets marks assets as published', async () => {
    const userId = new mongoose.Types.ObjectId();
    const invId = new mongoose.Types.ObjectId();
    const a1 = crypto.randomUUID();
    const a2 = crypto.randomUUID();

    await Asset.create([
      { assetId: a1, userId, status: 'ready', bytes: 100 },
      { assetId: a2, userId, status: 'ready', bytes: 200 },
    ]);

    await promoteAssets(userId.toString(), invId.toString(), [a1, a2]);

    const updated = await Asset.find({ assetId: { $in: [a1, a2] } });
    expect(updated.every((a) => a.status === 'published')).toBe(true);
  });

  it('cleanupAssets removes stale pending assets > 24 hours old', async () => {
    const userId = new mongoose.Types.ObjectId();
    const staleId = crypto.randomUUID();

    await Asset.create({
      assetId: staleId,
      userId,
      status: 'pending',
      rawKey: `tmp/${userId}/${staleId}`,
      bytes: 0,
      createdAt: new Date(Date.now() - 48 * 3600 * 1000), // 2 days old
    });

    vi.spyOn(s3, 'send').mockResolvedValue({} as any);

    const result = await cleanupAssets();
    expect(result.staleRemoved).toBeGreaterThanOrEqual(1);

    const check = await Asset.findOne({ assetId: staleId });
    expect(check).toBeNull();
  });
});
