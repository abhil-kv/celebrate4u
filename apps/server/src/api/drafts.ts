// apps/server/src/api/drafts.ts
// POST /api/drafts, GET|PUT|DELETE /api/drafts/:id  (all require auth + ownership)

import { Router, type Request } from 'express';
import { Types, isValidObjectId } from 'mongoose';
import {
  createDraftSchema,
  parseStoredMetadata,
  updateDraftSchema,
  validateMetadata,
  type CreateDraftInput,
  type CreateDraftResponse,
  type DraftListResponse,
  type DraftResponse,
  type UpdateDraftInput,
  type UpdateDraftResponse,
} from '@lets-celebrate/shared';

import { getTemplate, type TemplateEntry } from '../../web/templates/index.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { httpError } from '../lib/httpError.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { Draft, type DraftDoc } from '../models/Draft.js';
import { Invitation } from '../models/Invitation.js';
import { TemplateConfig } from '../models/TemplateConfig.js';
import { invitationUrl } from './invitations.js';

async function toDraftDto(draft: DraftDoc): Promise<DraftResponse> {
  // Stored documents go through migrate() so old drafts keep opening after a schema bump.
  const parsed = parseStoredMetadata(draft.metadata);
  if (!parsed.success) {
    throw httpError(500, 'Stored draft is invalid', 'DRAFT_CORRUPT');
  }
  const inv = draft.invitationId
    ? await Invitation.findOne({ _id: draft.invitationId, userId: draft.userId }).select(
        'hash version status',
      )
    : null;
  return {
    draft: {
      id: draft.id as string,
      eventType: draft.eventType,
      templateId: draft.templateId,
      templateNo: draft.templateNo,
      metadata: parsed.data,
      isPaid: Boolean(draft.isPaid),
      updatedAt: draft.updatedAt.toISOString(),
    },
    ...(inv
      ? {
          invitation: {
            id: inv.id as string,
            hash: inv.hash,
            url: invitationUrl(inv.hash),
            version: inv.version,
            status: inv.status,
          },
        }
      : {}),
  };
}

/** Loads a draft owned by the caller. Unknown, malformed and foreign ids all give the same 404. */
async function findOwnedDraft(req: Request): Promise<DraftDoc> {
  const id = req.params.id;
  const draft =
    typeof id === 'string' && isValidObjectId(id)
      ? await Draft.findOne({ _id: id, userId: req.user?._id })
      : null;
  if (!draft) throw httpError(404, 'Draft not found', 'NOT_FOUND');
  return draft;
}

function resolveTemplate(input: CreateDraftInput): TemplateEntry {
  let entry: TemplateEntry;
  try {
    entry = getTemplate(input.templateId);
  } catch {
    throw httpError(400, 'Unknown template', 'UNKNOWN_TEMPLATE');
  }
  if (entry.manifest.eventType !== input.eventType) {
    throw httpError(
      400,
      'Template does not belong to this event type',
      'TEMPLATE_MISMATCH',
    );
  }
  return entry;
}

export function createDraftsRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  router.post(
    '/',
    validateBody(createDraftSchema),
    asyncHandler(async (req, res) => {
      const input = req.body as CreateDraftInput;
      const entry = resolveTemplate(input);

      // The metadata carries its own draftId, so allocate the id before building it.
      const _id = new Types.ObjectId();
      let metadata = entry.createDefaultMetadata(_id.toHexString());

      const cfg = await TemplateConfig.findOne({ templateId: entry.manifest.templateId });
      if (cfg?.defaultMetadata) {
        metadata = {
          ...metadata,
          ...cfg.defaultMetadata,
          meta: {
            ...metadata.meta,
            draftId: _id.toHexString(),
            eventType: entry.manifest.eventType,
            templateId: entry.manifest.templateId,
            templateNo: entry.manifest.templateNo,
          },
          theme:
            (cfg.defaultTheme as typeof metadata.theme) ||
            (cfg.defaultMetadata as typeof metadata).theme ||
            metadata.theme,
        };
      } else if (cfg?.defaultTheme) {
        metadata = {
          ...metadata,
          theme: cfg.defaultTheme as typeof metadata.theme,
        };
      }

      const checked = validateMetadata(metadata);
      if (!checked.success) {
        throw httpError(500, 'Template default metadata is invalid', 'TEMPLATE_INVALID');
      }

      await Draft.create({
        _id,
        userId: req.user?._id,
        eventType: entry.manifest.eventType,
        templateId: entry.manifest.templateId,
        templateNo: entry.manifest.templateNo,
        metadata: checked.data,
      });
      const body: CreateDraftResponse = { draftId: _id.toHexString() };
      res.status(201).json(body);
    }),
  );

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const rows = await Draft.find({ userId: req.user?._id }).sort({ updatedAt: -1 });
      // Paid drafts that were published expose their invite link so the dashboard can copy it.
      const invitationIds = rows.flatMap((d) =>
        d.isPaid && d.invitationId ? [d.invitationId] : [],
      );
      const hashById = new Map<string, string>();
      if (invitationIds.length > 0) {
        const invitations = await Invitation.find({
          _id: { $in: invitationIds },
          userId: req.user?._id,
        }).select('hash');
        for (const inv of invitations) hashById.set(inv.id as string, inv.hash);
      }
      const drafts: DraftListResponse['drafts'] = [];
      for (const draft of rows) {
        // A corrupt stored draft is left out of the list rather than failing the whole page.
        const parsed = parseStoredMetadata(draft.metadata);
        if (!parsed.success) continue;
        const hash = draft.invitationId
          ? hashById.get(draft.invitationId.toString())
          : undefined;
        drafts.push({
          id: draft.id as string,
          eventType: draft.eventType,
          templateId: draft.templateId,
          templateNo: draft.templateNo,
          metadata: parsed.data,
          isPaid: Boolean(draft.isPaid),
          ...(hash ? { inviteUrl: invitationUrl(hash) } : {}),
          updatedAt: draft.updatedAt.toISOString(),
        });
      }
      const body: DraftListResponse = { drafts };
      res.json(body);
    }),
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      res.json(await toDraftDto(await findOwnedDraft(req)));
    }),
  );

  router.put(
    '/:id',
    validateBody(updateDraftSchema),
    asyncHandler(async (req, res) => {
      const draft = await findOwnedDraft(req);
      const { metadata } = req.body as UpdateDraftInput;

      const checked = validateMetadata(metadata);
      if (!checked.success) {
        res.status(400).json({
          error: 'Validation failed',
          issues: checked.issues.map((i) => ({
            path: i.path.join('.'),
            message: i.message,
          })),
        });
        return;
      }

      // A draft can never change identity: the template and draft id are fixed at creation.
      const { meta } = checked.data;
      if (
        meta.draftId !== draft.id ||
        meta.eventType !== draft.eventType ||
        meta.templateId !== draft.templateId ||
        meta.templateNo !== draft.templateNo
      ) {
        throw httpError(
          400,
          'Metadata does not match this draft',
          'DRAFT_IDENTITY_MISMATCH',
        );
      }

      draft.metadata = checked.data;
      draft.markModified('metadata');
      await draft.save();
      const body: UpdateDraftResponse = { updatedAt: draft.updatedAt.toISOString() };
      res.json(body);
    }),
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const draft = await findOwnedDraft(req);
      await draft.deleteOne();
      // A published invitation outlives its draft; it just loses its editing link.
      if (draft.invitationId) {
        await Invitation.updateOne(
          { _id: draft.invitationId, userId: draft.userId },
          { $unset: { draftId: 1 } },
        );
      }
      res.status(204).end();
    }),
  );

  return router;
}
