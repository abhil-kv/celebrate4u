// apps/server/src/api/invitations.ts
// Publishing. POST /api/invitations turns a draft into a public invitation with a permanent hash
// URL; everything else manages invitations the caller owns. Nothing from the client is trusted:
// metadata is re-validated, checked against the template manifest, sanitised, and its media is
// checked for ownership and origin before it is stored.

import { Router, type Request } from 'express';
import rateLimit from 'express-rate-limit';
import { Types, isValidObjectId } from 'mongoose';
import {
  MAX_INVITATION_VERSIONS,
  buildChecklist,
  checkAgainstManifest,
  contentHash,
  invitationStatusSchema,
  parseStoredMetadata,
  publishInvitationSchema,
  updateInvitationSchema,
  validateMetadata,
  type DuplicateInvitationResponse,
  type InvitationListResponse,
  type InvitationMetadata,
  type InvitationResponse,
  type InvitationStatusInput,
  type InvitationSummaryDto,
  type PublishInvitationInput,
  type PublishInvitationResponse,
  type UpdateInvitationInput,
} from '@lets-celebrate/shared';

import { getTemplate, type TemplateEntry } from '../../web/templates/index.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { env } from '../lib/env.js';
import { generateInvitationHash } from '../lib/hash.js';
import { httpError } from '../lib/httpError.js';
import type { ErrorIssue } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { Asset } from '../models/Asset.js';
import { Draft, type DraftDoc } from '../models/Draft.js';
import { Invitation, type InvitationDoc } from '../models/Invitation.js';
import { Order } from '../models/Order.js';
import { collectAssetIds, promoteAssets } from '../services/assets.js';
import { findDisallowedUrls, sanitizeMetadata } from '../services/sanitize.js';

const MAX_HASH_ATTEMPTS = 5;

export const invitationUrl = (hash: string): string =>
  `${env.APP_BASE_URL.replace(/\/+$/, '')}/i/${hash}`;

function toSummary(inv: {
  _id: Types.ObjectId;
  hash: string;
  eventType: InvitationSummaryDto['eventType'];
  templateId: string;
  templateNo: number;
  draftId?: Types.ObjectId | null;
  metadata?: { meta?: { title?: string } } | null;
  status: InvitationSummaryDto['status'];
  version: number;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}): InvitationSummaryDto {
  return {
    id: inv._id.toHexString(),
    hash: inv.hash,
    url: invitationUrl(inv.hash),
    eventType: inv.eventType,
    templateId: inv.templateId,
    templateNo: inv.templateNo,
    ...(inv.draftId ? { draftId: inv.draftId.toHexString() } : {}),
    title: inv.metadata?.meta?.title ?? '',
    status: inv.status,
    version: inv.version,
    views: inv.views,
    createdAt: inv.createdAt.toISOString(),
    updatedAt: inv.updatedAt.toISOString(),
  };
}

function paramId(req: Request): string | null {
  const id = req.params.id;
  return typeof id === 'string' && isValidObjectId(id) ? id : null;
}

/** Loads an invitation owned by the caller. Unknown, malformed and foreign ids all give 404. */
async function findOwnedInvitation(req: Request): Promise<InvitationDoc> {
  const id = paramId(req);
  const inv = id ? await Invitation.findOne({ _id: id, userId: req.user?._id }) : null;
  if (!inv) throw httpError(404, 'Invitation not found', 'NOT_FOUND');
  return inv;
}

function resolveTemplate(templateId: string): TemplateEntry {
  try {
    return getTemplate(templateId);
  } catch {
    throw httpError(400, 'Unknown template', 'UNKNOWN_TEMPLATE');
  }
}

interface Identity {
  eventType: string;
  templateId: string;
  templateNo: number;
}

/**
 * The full publish gate. Returns the sanitised, fully valid document or throws a 400 listing
 * every problem found.
 */
async function prepareForPublish(
  userId: Types.ObjectId,
  input: unknown,
  identity: Identity,
): Promise<InvitationMetadata> {
  const checked = validateMetadata(input);
  if (!checked.success) {
    throw httpError(
      400,
      'Validation failed',
      'VALIDATION_FAILED',
      checked.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }
  const { meta } = checked.data;
  if (
    meta.eventType !== identity.eventType ||
    meta.templateId !== identity.templateId ||
    meta.templateNo !== identity.templateNo
  ) {
    throw httpError(400, 'Metadata does not match this invitation', 'IDENTITY_MISMATCH');
  }

  // Sanitise first, then validate again: the stored document is what was actually checked.
  const sanitised = validateMetadata(sanitizeMetadata(checked.data));
  if (!sanitised.success) {
    throw httpError(
      400,
      'Validation failed',
      'VALIDATION_FAILED',
      sanitised.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }
  const metadata = sanitised.data;
  const entry = resolveTemplate(identity.templateId);
  const issues: ErrorIssue[] = [];

  // Element size limits are an editor-side aid: most shipped template defaults already sit
  // outside their own manifest limits, so enforcing them here would block untouched elements.
  // Everything else in the manifest (fonts, sections, layout variants, icons) is enforced.
  for (const v of checkAgainstManifest(metadata, entry.manifest)) {
    if (v.path[v.path.length - 1] === 'layout') continue;
    issues.push({ path: v.path.join('.'), message: v.message });
  }
  issues.push(...findDisallowedUrls(metadata));

  // Uploaded media must be the caller's own, finished assets. Bundled samples and the editor's
  // empty-frame placeholders (`placeholder-<elementId>`, no upload behind them) are exempt.
  const uploaded = collectAssetIds(metadata).filter(
    (id) => !id.startsWith('sample-') && !id.startsWith('placeholder-'),
  );
  if (uploaded.length) {
    const usable = await Asset.find({
      userId,
      assetId: { $in: uploaded },
      status: { $in: ['ready', 'published'] },
    }).select('assetId');
    const known = new Set(usable.map((a) => a.assetId));
    for (const id of uploaded) {
      if (!known.has(id)) {
        issues.push({ path: `assets.${id}`, message: 'Media is missing or not ready' });
      }
    }
  }

  // The blocking checklist items are enforced here too, so the UI is not the only gate.
  const defaults = entry.createDefaultMetadata(metadata.meta.draftId);
  for (const item of buildChecklist(metadata, { defaults })) {
    if (item.severity === 'error') issues.push({ path: item.id, message: item.message });
  }

  if (issues.length) {
    throw httpError(400, 'Invitation is not ready to publish', 'NOT_READY', issues);
  }
  return metadata;
}

function privacyFields(metadata: InvitationMetadata): {
  passcodeHash?: string;
  expiresAt?: Date;
} {
  const { passcodeHash, expiresAt } = metadata.privacy;
  return {
    ...(passcodeHash ? { passcodeHash } : {}),
    ...(expiresAt ? { expiresAt: new Date(expiresAt) } : {}),
  };
}

/**
 * Replaces the stored document, keeping the hash. The previous document is pushed onto the
 * history, which is capped. Returns false when nothing changed (no new version is created).
 */
async function applyUpdate(
  inv: InvitationDoc,
  metadata: InvitationMetadata,
): Promise<boolean> {
  const nextHash = await contentHash(metadata);
  if (nextHash === inv.contentHash) return false;

  inv.versions.push({
    version: inv.version,
    metadata: inv.metadata,
    contentHash: inv.contentHash,
    savedAt: inv.updatedAt,
  });
  if (inv.versions.length > MAX_INVITATION_VERSIONS) {
    inv.versions.splice(0, inv.versions.length - MAX_INVITATION_VERSIONS);
  }
  inv.version += 1;
  inv.metadata = metadata;
  inv.contentHash = nextHash;
  inv.set('passcodeHash', undefined);
  inv.set('expiresAt', undefined);
  inv.set(privacyFields(metadata));
  inv.markModified('metadata');
  await inv.save();
  await promoteAssets(
    inv.userId.toHexString(),
    inv.id as string,
    collectAssetIds(metadata),
  );
  return true;
}

function isDuplicateHash(err: unknown): boolean {
  const e = err as { code?: number; keyPattern?: Record<string, unknown> };
  return e?.code === 11000 && !!e.keyPattern && 'hash' in e.keyPattern;
}

/** Creates the invitation with a freshly generated hash; retries when the hash collides. */
async function createInvitation(
  draft: DraftDoc,
  metadata: InvitationMetadata,
): Promise<InvitationDoc> {
  const hashOfContent = await contentHash(metadata);
  for (let attempt = 0; attempt < MAX_HASH_ATTEMPTS; attempt++) {
    const hash = generateInvitationHash({
      userId: draft.userId.toHexString(),
      eventType: draft.eventType,
      templateNo: draft.templateNo,
      metadata,
    });
    try {
      return await Invitation.create({
        userId: draft.userId,
        draftId: draft._id,
        eventType: draft.eventType,
        templateId: draft.templateId,
        templateNo: draft.templateNo,
        hash,
        metadata,
        contentHash: hashOfContent,
        status: 'published',
        version: 1,
        ...privacyFields(metadata),
      });
    } catch (err) {
      if (!isDuplicateHash(err)) throw err;
    }
  }
  throw httpError(500, 'Could not allocate an invitation link', 'HASH_EXHAUSTED');
}

export async function publishDraftToInvitation(
  draftId: string,
  userId: Types.ObjectId,
): Promise<PublishInvitationResponse> {
  const draft = await Draft.findOne({ _id: draftId, userId });
  if (!draft) throw httpError(404, 'Draft not found', 'NOT_FOUND');

  const stored = parseStoredMetadata(draft.metadata);
  if (!stored.success) throw httpError(500, 'Stored draft is invalid', 'DRAFT_CORRUPT');
  const metadata = await prepareForPublish(draft.userId, stored.data, draft);

  const existing = draft.invitationId
    ? await Invitation.findOne({ _id: draft.invitationId, userId: draft.userId })
    : null;

  let inv: InvitationDoc;
  let created = false;
  if (existing) {
    await applyUpdate(existing, metadata);
    inv = existing;
  } else {
    inv = await createInvitation(draft, metadata);
    // Claim the draft atomically so two concurrent submits cannot publish it twice.
    const claimed = await Draft.findOneAndUpdate(
      { _id: draft._id, invitationId: { $exists: false } },
      { $set: { invitationId: inv._id } },
    );
    if (claimed) {
      created = true;
      await promoteAssets(
        draft.userId.toHexString(),
        inv.id as string,
        collectAssetIds(metadata),
      );
      await Order.updateMany({ draftId: draft._id }, { $set: { invitationId: inv._id } });
    } else {
      await inv.deleteOne();
      const winner = await Draft.findById(draft._id).select('invitationId');
      const other = winner?.invitationId
        ? await Invitation.findById(winner.invitationId)
        : null;
      if (!other) throw httpError(409, 'Draft is being published', 'CONFLICT');
      await applyUpdate(other, metadata);
      inv = other;
    }
  }

  return {
    id: inv.id as string,
    hash: inv.hash,
    url: invitationUrl(inv.hash),
    version: inv.version,
    created,
  };
}

export function createInvitationsRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  const publishLimiter = rateLimit({
    windowMs: 60_000,
    max: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => req.user?._id?.toString() || req.ip || 'anonymous',
  });

  // Publish a draft. A draft that was already published updates its invitation: same hash.
  router.post(
    '/',
    publishLimiter,
    validateBody(publishInvitationSchema),
    asyncHandler(async (req, res) => {
      const { draftId } = req.body as PublishInvitationInput;
      const body = await publishDraftToInvitation(draftId, req.user!._id);
      res.status(body.created ? 201 : 200).json(body);
    }),
  );

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const rows = await Invitation.find({ userId: req.user?._id })
        .select(
          'draftId eventType templateId templateNo hash status version views createdAt updatedAt metadata.meta.title',
        )
        .sort({ updatedAt: -1 })
        .lean();
      const body: InvitationListResponse = {
        invitations: rows.map((r) => toSummary(r)),
      };
      res.json(body);
    }),
  );

  // Edit a published invitation directly. The hash and URL never change.
  router.put(
    '/:id',
    publishLimiter,
    validateBody(updateInvitationSchema),
    asyncHandler(async (req, res) => {
      const inv = await findOwnedInvitation(req);
      const { metadata: input } = req.body as UpdateInvitationInput;
      const metadata = await prepareForPublish(inv.userId, input, inv);
      await applyUpdate(inv, metadata);

      // Keep the draft the editor opens in step, so the next submit does not undo this edit.
      if (inv.draftId && metadata.meta.draftId === inv.draftId.toHexString()) {
        await Draft.updateOne(
          { _id: inv.draftId, userId: inv.userId },
          { $set: { metadata } },
        );
      }
      const body: InvitationResponse = { invitation: toSummary(inv) };
      res.json(body);
    }),
  );

  router.patch(
    '/:id/status',
    validateBody(invitationStatusSchema),
    asyncHandler(async (req, res) => {
      const inv = await findOwnedInvitation(req);
      inv.status = (req.body as InvitationStatusInput).status;
      await inv.save();
      const body: InvitationResponse = { invitation: toSummary(inv) };
      res.json(body);
    }),
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const inv = await findOwnedInvitation(req);
      await inv.deleteOne();
      await Draft.updateMany({ invitationId: inv._id }, { $unset: { invitationId: 1 } });
      // Media stays on disk until the cleanup job finds it unreferenced.
      await Asset.updateMany(
        { invitationId: inv._id, status: 'published' },
        { $set: { status: 'ready' }, $unset: { invitationId: 1 } },
      );
      res.status(204).end();
    }),
  );

  // A copy is a new draft; it gets its own hash only when it is submitted.
  router.post(
    '/:id/duplicate',
    publishLimiter,
    asyncHandler(async (req, res) => {
      const inv = await findOwnedInvitation(req);
      const stored = parseStoredMetadata(inv.metadata);
      if (!stored.success) {
        throw httpError(500, 'Stored invitation is invalid', 'INVITATION_CORRUPT');
      }
      const _id = new Types.ObjectId();
      const now = new Date().toISOString();
      const metadata: InvitationMetadata = {
        ...stored.data,
        meta: {
          ...stored.data.meta,
          draftId: _id.toHexString(),
          createdAt: now,
          updatedAt: now,
        },
      };
      await Draft.create({
        _id,
        userId: inv.userId,
        eventType: inv.eventType,
        templateId: inv.templateId,
        templateNo: inv.templateNo,
        metadata,
      });
      const body: DuplicateInvitationResponse = { draftId: _id.toHexString() };
      res.status(201).json(body);
    }),
  );

  return router;
}
