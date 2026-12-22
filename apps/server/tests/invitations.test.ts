import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';
import {
  INVITATION_HASH_REGEX,
  MAX_INVITATION_VERSIONS,
  type InvitationMetadata,
} from '@lets-celebrate/shared';

import { createApp } from '../src/app.js';
import { base62, generateInvitationHash } from '../src/lib/hash.js';

// Pass-through spy so one test can force collisions.
vi.mock('../src/lib/hash.js', async (importActual) => {
  const actual = await importActual<typeof import('../src/lib/hash.js')>();
  return { ...actual, generateInvitationHash: vi.fn(actual.generateInvitationHash) };
});
import { Asset } from '../src/models/Asset.js';
import { Draft } from '../src/models/Draft.js';
import { Invitation } from '../src/models/Invitation.js';
import { Session } from '../src/models/Session.js';
import { signedInAgent as signIn } from './helpers/auth.js';
import { User } from '../src/models/User.js';
import {
  findDisallowedUrls,
  sanitizeMetadata,
  sanitizePlainText,
  sanitizeRichText,
} from '../src/services/sanitize.js';

let mongod: MongoMemoryServer;
let app: Express;

type Session = Awaited<ReturnType<typeof signedInAgent>>;

function signedInAgent(email: string) {
  return signIn(app, email);
}

async function createDraft(s: Session, templateId = 'wedding-01', eventType = 'wedding') {
  const res = await s.agent
    .post('/api/drafts')
    .set('x-csrf-token', s.token)
    .send({ eventType, templateId });
  expect(res.status).toBe(201);
  return res.body.draftId as string;
}

async function getMetadata(s: Session, draftId: string): Promise<InvitationMetadata> {
  return (await s.agent.get(`/api/drafts/${draftId}`)).body.draft.metadata;
}

/** Replaces everything the submit checklist blocks on, the way a real user would. */
function fillIn(metadata: InvitationMetadata, title = 'Asha & Dev'): InvitationMetadata {
  const m = structuredClone(metadata);
  m.meta.title = title;
  m.eventData.hosts = [{ name: 'Asha Verma' }, { name: 'Dev Malhotra' }];
  m.eventData.date = '2099-02-14';
  m.eventData.venue = { name: 'Lakeview Banquet', address: '12 Lake Road, Pune' };
  for (const section of m.sections) {
    for (const el of section.elements) {
      if (el.image) el.image.alt = 'A photo of the couple';
    }
  }
  return m;
}

async function saveDraft(s: Session, draftId: string, metadata: InvitationMetadata) {
  const res = await s.agent
    .put(`/api/drafts/${draftId}`)
    .set('x-csrf-token', s.token)
    .send({ metadata });
  expect(res.status).toBe(200);
}

async function readyDraft(s: Session, templateId = 'wedding-01', eventType = 'wedding') {
  const draftId = await createDraft(s, templateId, eventType);
  const metadata = fillIn(await getMetadata(s, draftId));
  await saveDraft(s, draftId, metadata);
  return { draftId, metadata };
}

const publish = (s: Session, draftId: string) =>
  s.agent.post('/api/invitations').set('x-csrf-token', s.token).send({ draftId });

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    User.init(),
    Session.init(),
    Draft.init(),
    Invitation.init(),
    Asset.init(),
  ]);
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Session.deleteMany({}),
    Draft.deleteMany({}),
    Invitation.deleteMany({}),
    Asset.deleteMany({}),
  ]);
});

// ---------------------------------------------------------------------------
// Hash
// ---------------------------------------------------------------------------

describe('invitation hash', () => {
  const base = { userId: 'u1', eventType: 'wedding', templateNo: 1, metadata: { a: 1 } };

  it('is 12 base62 characters', () => {
    expect(generateInvitationHash(base)).toMatch(INVITATION_HASH_REGEX);
  });

  it('is deterministic for the same nonce and timestamp', () => {
    const fixed = { ...base, nonce: 'n', createdAtMs: 1 };
    expect(generateInvitationHash(fixed)).toBe(generateInvitationHash(fixed));
  });

  it('depends on every input', () => {
    const fixed = { ...base, nonce: 'n', createdAtMs: 1 };
    const ref = generateInvitationHash(fixed);
    expect(generateInvitationHash({ ...fixed, userId: 'u2' })).not.toBe(ref);
    expect(generateInvitationHash({ ...fixed, eventType: 'birthday' })).not.toBe(ref);
    expect(generateInvitationHash({ ...fixed, templateNo: 2 })).not.toBe(ref);
    expect(generateInvitationHash({ ...fixed, metadata: { a: 2 } })).not.toBe(ref);
    expect(generateInvitationHash({ ...fixed, nonce: 'm' })).not.toBe(ref);
    expect(generateInvitationHash({ ...fixed, createdAtMs: 2 })).not.toBe(ref);
  });

  it('ignores metadata key order (canonical JSON)', () => {
    const fixed = { ...base, nonce: 'n', createdAtMs: 1 };
    expect(generateInvitationHash({ ...fixed, metadata: { a: 1, b: 2 } })).toBe(
      generateInvitationHash({ ...fixed, metadata: { b: 2, a: 1 } }),
    );
  });

  it('gives different hashes for identical documents (random nonce)', () => {
    const hashes = new Set(
      Array.from({ length: 500 }, () => generateInvitationHash(base)),
    );
    expect(hashes.size).toBe(500);
  });

  it('base62 encodes known values', () => {
    expect(base62(new Uint8Array([0]))).toBe('0');
    expect(base62(new Uint8Array([61]))).toBe('z');
    expect(base62(new Uint8Array([62]))).toBe('10');
  });
});

// ---------------------------------------------------------------------------
// Sanitiser
// ---------------------------------------------------------------------------

describe('sanitiser', () => {
  it.each([
    'Priya & Rahul',
    'AT&T',
    'Tom & Jerry’s “party”',
    'Line one\nLine two',
    'नमस्ते & स्वागत',
    "5 < 6 and 7 > 3 isn't html",
    'Fish &amp; chips',
  ])('leaves ordinary text alone: %s', (text) => {
    expect(sanitizePlainText(text)).toBe(text);
  });

  it('is idempotent', () => {
    for (const t of ['Priya & Rahul', '<<b>script>alert(1)</b>', 'a <i>b</i> & c']) {
      const once = sanitizePlainText(t);
      expect(sanitizePlainText(once)).toBe(once);
    }
  });

  it.each([
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<<b>script>alert(1)</b>script>',
    '<style>body{display:none}</style>',
    '<!-- hi --><b>x</b>',
    '<a href="javascript:alert(1)">click</a>',
  ])('removes markup from plain text: %s', (input) => {
    const out = sanitizePlainText(input);
    expect(out).not.toMatch(/<\s*\/?\s*(script|img|style|a|b)\b/i);
    expect(out).not.toContain('alert(1)</');
    expect(out).not.toContain('onerror');
  });

  it('strips control characters but keeps newlines', () => {
    expect(sanitizePlainText('a\u0000b\u0007c\nd')).toBe('abc\nd');
  });

  it('keeps simple formatting in rich text and drops everything else', () => {
    expect(sanitizeRichText('<p>Hi <b>there</b> <em>you</em></p>')).toBe(
      '<p>Hi <b>there</b> <em>you</em></p>',
    );
    const dirty = sanitizeRichText(
      '<b onclick="x()" style="color:red">a</b><script>alert(1)</script><a href="x">l</a>',
    );
    expect(dirty).toBe('<b>a</b>l');
  });

  it('sanitises every text field of a document', () => {
    const m = structuredClone(fixtureForSanitise());
    const out = sanitizeMetadata(m);
    expect(JSON.stringify(out)).not.toContain('<script');
    expect(out.meta.title).toBe('Asha & Dev');
    expect(out.eventData.hosts[0]?.name).toBe('Asha');
    expect(out.eventData.venue?.address).toBe('1 Road');
    // The input is not mutated.
    expect(m.meta.title).toContain('<script>');
  });
});

function fixtureForSanitise(): InvitationMetadata {
  const m = {
    meta: { title: 'Asha & Dev<script>x</script>' },
    sections: [
      {
        background: { type: 'color', value: '#fff' },
        elements: [
          { text: { value: '<b>Hi</b>', richValue: '<script>x</script><b>Hi</b>' } },
          { button: { label: '<i>Go</i>' } },
          { image: { alt: '<img src=x onerror=y>' } },
        ],
      },
    ],
    eventData: {
      hosts: [{ name: 'Asha<script>x</script>', role: '<b>Bride</b>' }],
      venue: { name: '<b>Hall</b>', address: '1 Road<script>x</script>' },
      schedule: [{ title: '<b>x</b>', time: '5pm', location: '<i>y</i>' }],
    },
    seo: { ogTitle: '<b>t</b>', ogDescription: '<b>d</b>' },
  };
  return m as unknown as InvitationMetadata;
}

describe('asset URL allow-list', () => {
  const withImage = (url: string): InvitationMetadata =>
    ({
      sections: [
        {
          background: { type: 'color', value: '#ffffff' },
          elements: [{ image: { url } }],
        },
      ],
      seo: {},
    }) as unknown as InvitationMetadata;

  it('accepts bundled samples and the CDN', () => {
    expect(findDisallowedUrls(withImage('/samples/wedding/a.jpg'))).toEqual([]);
    expect(
      findDisallowedUrls(
        withImage('https://cdn.example.com/test-bucket/assets/u/d/a.webp'),
      ),
    ).toEqual([]);
  });

  it.each([
    'https://evil.example.com/x.png',
    'https://cdn.example.com/other-bucket/x.png',
    'https://cdn.example.com/test-bucket/../secret',
    '/etc/passwd',
    '/samples/../secret.png',
    'https://cdn.example.com.evil.com/test-bucket/x.png',
  ])('rejects %s', (url) => {
    expect(findDisallowedUrls(withImage(url))).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// POST /api/invitations
// ---------------------------------------------------------------------------

describe('POST /api/invitations', () => {
  it('requires authentication and CSRF', async () => {
    const anon = request.agent(app);
    const health = await anon.get('/api/health');
    const cookie = (health.headers['set-cookie'] as unknown as string[]).find((c) =>
      c.startsWith('csrf_token='),
    ) as string;
    const csrf = decodeURIComponent(cookie.split(';')[0].split('=')[1]);
    const unauth = await anon
      .post('/api/invitations')
      .set('x-csrf-token', csrf)
      .send({ draftId: 'a'.repeat(24) });
    expect(unauth.status).toBe(401);
    const s = await signedInAgent('a@example.com');
    const res = await s.agent.post('/api/invitations').send({ draftId: 'a'.repeat(24) });
    expect(res.status).toBe(403);
  });

  it('publishes a valid draft and returns the hash URL', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = await readyDraft(s);

    const res = await publish(s, draftId);
    expect(res.status).toBe(201);
    expect(res.body.hash).toMatch(INVITATION_HASH_REGEX);
    expect(res.body.url).toBe(`http://localhost:3000/i/${res.body.hash}`);
    expect(res.body.created).toBe(true);
    expect(res.body.version).toBe(1);

    // Stored under user → eventType → templateNo → metadata.
    const stored = await Invitation.findById(res.body.id);
    expect(String(stored?.userId)).toBe(s.userId);
    expect(stored).toMatchObject({
      eventType: 'wedding',
      templateNo: 1,
      status: 'published',
      hash: res.body.hash,
    });
    expect(stored?.metadata.meta.title).toBe('Asha & Dev');
  });

  it('keeps the same hash and URL when the draft is edited and submitted again', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId, metadata } = await readyDraft(s);
    const first = (await publish(s, draftId)).body;

    await saveDraft(s, draftId, fillIn(metadata, 'Asha & Dev, forever'));
    const second = await publish(s, draftId);
    expect(second.status).toBe(200);
    expect(second.body).toMatchObject({
      id: first.id,
      hash: first.hash,
      url: first.url,
      version: 2,
      created: false,
    });
    expect(await Invitation.countDocuments()).toBe(1);
    expect((await Invitation.findById(first.id))?.metadata.meta.title).toBe(
      'Asha & Dev, forever',
    );
  });

  it('does not create a new version when nothing changed', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = await readyDraft(s);
    await publish(s, draftId);
    const again = await publish(s, draftId);
    expect(again.body.version).toBe(1);
  });

  it('gives different invitations different hashes', async () => {
    const s = await signedInAgent('a@example.com');
    const a = await readyDraft(s);
    const b = await readyDraft(s);
    const ha = (await publish(s, a.draftId)).body.hash;
    const hb = (await publish(s, b.draftId)).body.hash;
    expect(ha).not.toBe(hb);
  });

  it('retries with a fresh hash when a generated one is already taken', async () => {
    const s = await signedInAgent('a@example.com');
    const first = await readyDraft(s);
    const taken = (await publish(s, first.draftId)).body.hash as string;

    const second = await readyDraft(s);
    const spy = vi.mocked(generateInvitationHash);
    spy.mockReturnValueOnce(taken).mockReturnValueOnce(taken);
    const res = await publish(s, second.draftId);
    spy.mockReset();

    expect(res.status).toBe(201);
    expect(res.body.hash).not.toBe(taken);
    expect(await Invitation.countDocuments()).toBe(2);
  });

  it('fails cleanly when every attempt collides', async () => {
    const s = await signedInAgent('a@example.com');
    const first = await readyDraft(s);
    const taken = (await publish(s, first.draftId)).body.hash as string;

    const second = await readyDraft(s);
    const spy = vi.mocked(generateInvitationHash);
    spy.mockReturnValue(taken);
    const res = await publish(s, second.draftId);
    spy.mockReset();
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Internal server error');
    expect(await Invitation.countDocuments()).toBe(1);
  });

  it('keeps only the last 10 previous versions', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId, metadata } = await readyDraft(s);
    const first = (await publish(s, draftId)).body;
    for (let i = 1; i <= 13; i++) {
      await saveDraft(s, draftId, fillIn(metadata, `Edit ${i}`));
      expect((await publish(s, draftId)).body.version).toBe(i + 1);
    }
    const stored = await Invitation.findById(first.id);
    expect(stored?.version).toBe(14);
    expect(stored?.versions).toHaveLength(MAX_INVITATION_VERSIONS);
    expect(stored?.versions[0]?.version).toBe(4);
    expect(stored?.versions.at(-1)?.version).toBe(13);
    expect(stored?.hash).toBe(first.hash);
  });

  it('exposes the invitation on the draft', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = await readyDraft(s);
    expect((await s.agent.get(`/api/drafts/${draftId}`)).body.invitation).toBeUndefined();
    const pub = (await publish(s, draftId)).body;
    const got = (await s.agent.get(`/api/drafts/${draftId}`)).body.invitation;
    expect(got).toMatchObject({ id: pub.id, hash: pub.hash, url: pub.url, version: 1 });
  });

  it('sanitises text before storing it', async () => {
    const s = await signedInAgent('a@example.com');
    const draftId = await createDraft(s);
    const metadata = fillIn(
      await getMetadata(s, draftId),
      'Asha & Dev<script>x()</script>',
    );
    metadata.eventData.hosts[0]!.name = 'Asha <img src=x onerror=y>';
    await saveDraft(s, draftId, metadata);

    const res = await publish(s, draftId);
    expect(res.status).toBe(201);
    const stored = await Invitation.findById(res.body.id);
    expect(stored?.metadata.meta.title).toBe('Asha & Dev');
    expect(stored?.metadata.eventData.hosts[0]?.name.trim()).toBe('Asha');
    expect(JSON.stringify(stored?.metadata)).not.toContain('<script');
    expect(JSON.stringify(stored?.metadata)).not.toContain('onerror');
  });

  describe('validation failures', () => {
    it('rejects unknown keys, bad ids and missing bodies', async () => {
      const s = await signedInAgent('a@example.com');
      const post = (body: unknown) =>
        s.agent
          .post('/api/invitations')
          .set('x-csrf-token', s.token)
          .send(body as object);
      expect((await post({})).status).toBe(400);
      expect((await post({ draftId: 'nope' })).status).toBe(400);
      expect((await post({ draftId: 'a'.repeat(24), userId: 'x' })).status).toBe(400);
    });

    it('blocks a draft that still has sample or empty required data, listing every problem', async () => {
      const s = await signedInAgent('a@example.com');
      const draftId = await createDraft(s); // untouched template defaults
      const res = await publish(s, draftId);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('NOT_READY');
      const paths = (res.body.issues as { path: string }[]).map((i) => i.path).join(' ');
      expect(paths).toMatch(/sampleHosts/);
      expect(await Invitation.countDocuments()).toBe(0);
      expect((await Draft.findById(draftId))?.invitationId).toBeUndefined();
    });

    it.each([
      ['title', (m: InvitationMetadata) => (m.meta.title = '   '), 'title:'],
      ['host', (m: InvitationMetadata) => (m.eventData.hosts = []), 'hosts:'],
      ['date', (m: InvitationMetadata) => delete m.eventData.date, 'date:'],
      [
        'placeholder',
        (m: InvitationMetadata) => (m.meta.title = 'Your Name Here'),
        'placeholder:',
      ],
    ])('blocks a missing or placeholder %s', async (_name, mutate, expected) => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const broken = structuredClone(metadata);
      mutate(broken);
      await saveDraft(s, draftId, broken);
      const res = await publish(s, draftId);
      expect(res.status).toBe(400);
      expect(
        (res.body.issues as { path: string }[]).some((i) => i.path.startsWith(expected)),
      ).toBe(true);
    });

    it('publishes with empty gallery frames and no alt text, but blocks a missing upload', async () => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const photo = (m: InvitationMetadata) =>
        m.sections.flatMap((x) => x.elements).find((e) => e.image)!;

      // An uploaded asset that does not exist is still rejected.
      const missing = structuredClone(metadata);
      photo(missing).image!.assetId = 'ast_does_not_exist';
      await saveDraft(s, draftId, missing);
      const blocked = await publish(s, draftId);
      expect(blocked.status).toBe(400);
      expect((blocked.body.issues as { path: string }[]).map((i) => i.path)).toContain(
        'assets.ast_does_not_exist',
      );

      // An empty frame (editor placeholder asset) with no alt text publishes fine.
      const empty = structuredClone(metadata);
      for (const el of empty.sections.flatMap((x) => x.elements)) {
        if (el.image) el.image.alt = '';
      }
      const frame = photo(empty);
      frame.image!.assetId = `placeholder-${frame.id.slice(0, 40)}`;
      frame.image!.url = '/samples/placeholder.png';
      await saveDraft(s, draftId, empty);
      expect((await publish(s, draftId)).status).toBe(201);
    });

    it('does not let contrast or past-date warnings block publishing', async () => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const past = structuredClone(metadata);
      past.eventData.date = '2001-01-01';
      await saveDraft(s, draftId, past);
      expect((await publish(s, draftId)).status).toBe(201);
    });

    it('rejects image URLs outside the CDN', async () => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const evil = structuredClone(metadata);
      const img = evil.sections.flatMap((x) => x.elements).find((e) => e.image);
      if (img?.image) img.image.url = 'https://evil.example.com/tracker.png';
      await saveDraft(s, draftId, evil);
      const res = await publish(s, draftId);
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body.issues)).toContain('image.url');
    });

    it('rejects uploaded media that is not the caller’s own ready asset', async () => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const withAsset = structuredClone(metadata);
      const img = withAsset.sections.flatMap((x) => x.elements).find((e) => e.image);
      if (img?.image) {
        img.image.assetId = 'asset_not_mine';
        img.image.url =
          'https://cdn.example.com/test-bucket/assets/x/y/asset_not_mine.webp';
      }
      await saveDraft(s, draftId, withAsset);
      const res = await publish(s, draftId);
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body.issues)).toContain('asset_not_mine');
    });

    it('rejects metadata that no longer fits the template manifest', async () => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const stored = await Draft.findById(draftId);
      const tampered = structuredClone(metadata);
      const text = tampered.sections.flatMap((x) => x.elements).find((e) => e.text);
      if (text) text.style = { ...text.style, fontFamily: 'Comic Sans MS' };
      // Written straight to the database: the autosave endpoint does not check manifests.
      stored!.metadata = tampered;
      stored!.markModified('metadata');
      await stored!.save();
      const res = await publish(s, draftId);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('NOT_READY');
    });

    it('rejects a stored draft over the size cap', async () => {
      const s = await signedInAgent('a@example.com');
      const { draftId, metadata } = await readyDraft(s);
      const huge = structuredClone(metadata);
      huge.eventData.hosts[0]!.name = 'x'.repeat(1_100_000);
      await Draft.updateOne({ _id: draftId }, { $set: { metadata: huge } });
      const res = await publish(s, draftId);
      expect(res.status).toBe(500);
    });
  });

  describe('ownership', () => {
    it('gives another user’s draft a 404 and publishes nothing', async () => {
      const a = await signedInAgent('a@example.com');
      const b = await signedInAgent('b@example.com');
      const { draftId } = await readyDraft(a);
      const res = await publish(b, draftId);
      expect(res.status).toBe(404);
      expect(await Invitation.countDocuments()).toBe(0);
    });
  });
});

// ---------------------------------------------------------------------------
// Asset promotion
// ---------------------------------------------------------------------------

describe('asset promotion', () => {
  it('marks the published invitation’s assets as published', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId, metadata } = await readyDraft(s);
    const withAsset = structuredClone(metadata);
    const img = withAsset.sections.flatMap((x) => x.elements).find((e) => e.image);
    if (img?.image) {
      img.image.assetId = 'asset_mine';
      img.image.url = 'https://cdn.example.com/test-bucket/assets/u/d/asset_mine.webp';
    }
    await saveDraft(s, draftId, withAsset);
    await Asset.create({
      assetId: 'asset_mine',
      userId: s.userId,
      status: 'ready',
      bytes: 10,
    });

    const res = await publish(s, draftId);
    expect(res.status).toBe(201);
    const asset = await Asset.findOne({ assetId: 'asset_mine' });
    expect(asset?.status).toBe('published');
    expect(String(asset?.invitationId)).toBe(res.body.id);
  });
});

// ---------------------------------------------------------------------------
// Managing invitations
// ---------------------------------------------------------------------------

describe('GET /api/invitations', () => {
  it('lists only my invitations, newest first', async () => {
    const a = await signedInAgent('a@example.com');
    const b = await signedInAgent('b@example.com');
    const one = await readyDraft(a);
    const two = await readyDraft(a, 'birthday-01', 'birthday');
    const other = await readyDraft(b);
    await publish(a, one.draftId);
    await new Promise((r) => setTimeout(r, 10));
    await publish(a, two.draftId);
    await publish(b, other.draftId);

    const res = await a.agent.get('/api/invitations');
    expect(res.status).toBe(200);
    expect(res.body.invitations).toHaveLength(2);
    expect(res.body.invitations[0]).toMatchObject({
      eventType: 'birthday',
      title: 'Asha & Dev',
      status: 'published',
    });
    expect(res.body.invitations[0].url).toContain('/i/');
    expect(JSON.stringify(res.body)).not.toContain('passcodeHash');
  });

  it('requires authentication', async () => {
    expect((await request(app).get('/api/invitations')).status).toBe(401);
  });
});

describe('PUT /api/invitations/:id', () => {
  it('updates the document, keeps the hash and bumps the version', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId, metadata } = await readyDraft(s);
    const pub = (await publish(s, draftId)).body;

    const res = await s.agent
      .put(`/api/invitations/${pub.id}`)
      .set('x-csrf-token', s.token)
      .send({ metadata: fillIn(metadata, 'Updated title') });
    expect(res.status).toBe(200);
    expect(res.body.invitation).toMatchObject({
      hash: pub.hash,
      url: pub.url,
      version: 2,
      title: 'Updated title',
    });
    // The draft follows, so a later submit from the editor does not undo the edit.
    expect((await Draft.findById(draftId))?.metadata.meta.title).toBe('Updated title');
  });

  it('refuses another user’s invitation, unknown keys and a changed template', async () => {
    const a = await signedInAgent('a@example.com');
    const b = await signedInAgent('b@example.com');
    const { draftId, metadata } = await readyDraft(a);
    const pub = (await publish(a, draftId)).body;
    const put = (s: Session, body: object, id = pub.id) =>
      s.agent.put(`/api/invitations/${id}`).set('x-csrf-token', s.token).send(body);

    expect((await put(b, { metadata })).status).toBe(404);
    expect((await put(a, { metadata, extra: 1 })).status).toBe(400);
    expect((await put(a, { metadata }, 'nope')).status).toBe(404);

    const other = await readyDraft(a, 'wedding-02');
    const res = await put(a, { metadata: other.metadata });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('IDENTITY_MISMATCH');
  });
});

describe('PATCH /api/invitations/:id/status', () => {
  it('unpublishes and republishes', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = await readyDraft(s);
    const pub = (await publish(s, draftId)).body;
    const patch = (status: string) =>
      s.agent
        .patch(`/api/invitations/${pub.id}/status`)
        .set('x-csrf-token', s.token)
        .send({ status });

    const off = await patch('unpublished');
    expect(off.status).toBe(200);
    expect(off.body.invitation.status).toBe('unpublished');
    expect(off.body.invitation.hash).toBe(pub.hash);
    expect((await patch('published')).body.invitation.status).toBe('published');
    expect((await patch('draft')).status).toBe(400);
  });

  it('is limited to the owner', async () => {
    const a = await signedInAgent('a@example.com');
    const b = await signedInAgent('b@example.com');
    const { draftId } = await readyDraft(a);
    const pub = (await publish(a, draftId)).body;
    const res = await b.agent
      .patch(`/api/invitations/${pub.id}/status`)
      .set('x-csrf-token', b.token)
      .send({ status: 'unpublished' });
    expect(res.status).toBe(404);
    expect((await Invitation.findById(pub.id))?.status).toBe('published');
  });
});

describe('DELETE /api/invitations/:id', () => {
  it('deletes, unlinks the draft and releases the assets', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId, metadata } = await readyDraft(s);
    const withAsset = structuredClone(metadata);
    const img = withAsset.sections.flatMap((x) => x.elements).find((e) => e.image);
    if (img?.image) {
      img.image.assetId = 'asset_del';
      img.image.url = 'https://cdn.example.com/test-bucket/assets/u/d/asset_del.webp';
    }
    await saveDraft(s, draftId, withAsset);
    await Asset.create({
      assetId: 'asset_del',
      userId: s.userId,
      status: 'ready',
      bytes: 1,
    });
    const pub = (await publish(s, draftId)).body;

    const res = await s.agent
      .delete(`/api/invitations/${pub.id}`)
      .set('x-csrf-token', s.token);
    expect(res.status).toBe(204);
    expect(await Invitation.countDocuments()).toBe(0);
    expect((await Draft.findById(draftId))?.invitationId).toBeUndefined();
    expect((await Asset.findOne({ assetId: 'asset_del' }))?.status).toBe('ready');

    // Republishing the draft creates a fresh invitation.
    const again = await publish(s, draftId);
    expect(again.status).toBe(201);
    expect(again.body.hash).not.toBe(pub.hash);
  });

  it('is limited to the owner', async () => {
    const a = await signedInAgent('a@example.com');
    const b = await signedInAgent('b@example.com');
    const { draftId } = await readyDraft(a);
    const pub = (await publish(a, draftId)).body;
    const res = await b.agent
      .delete(`/api/invitations/${pub.id}`)
      .set('x-csrf-token', b.token);
    expect(res.status).toBe(404);
    expect(await Invitation.countDocuments()).toBe(1);
  });
});

describe('POST /api/invitations/:id/duplicate', () => {
  it('creates a new draft with the same content and no invitation yet', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = await readyDraft(s);
    const pub = (await publish(s, draftId)).body;

    const res = await s.agent
      .post(`/api/invitations/${pub.id}/duplicate`)
      .set('x-csrf-token', s.token);
    expect(res.status).toBe(201);
    expect(res.body.draftId).not.toBe(draftId);

    const copy = await Draft.findById(res.body.draftId);
    expect(copy?.invitationId).toBeUndefined();
    expect(copy?.metadata.meta.draftId).toBe(res.body.draftId);
    expect(copy?.metadata.meta.title).toBe('Asha & Dev');

    const second = await publish(s, res.body.draftId);
    expect(second.status).toBe(201);
    expect(second.body.hash).not.toBe(pub.hash);
  });

  it('is limited to the owner', async () => {
    const a = await signedInAgent('a@example.com');
    const b = await signedInAgent('b@example.com');
    const { draftId } = await readyDraft(a);
    const pub = (await publish(a, draftId)).body;
    const res = await b.agent
      .post(`/api/invitations/${pub.id}/duplicate`)
      .set('x-csrf-token', b.token);
    expect(res.status).toBe(404);
  });
});

describe('deleting a draft', () => {
  it('leaves the published invitation in place', async () => {
    const s = await signedInAgent('a@example.com');
    const { draftId } = await readyDraft(s);
    const pub = (await publish(s, draftId)).body;
    const del = await s.agent
      .delete(`/api/drafts/${draftId}`)
      .set('x-csrf-token', s.token);
    expect(del.status).toBe(204);
    const inv = await Invitation.findById(pub.id);
    expect(inv?.hash).toBe(pub.hash);
    expect(inv?.draftId).toBeUndefined();
  });
});
