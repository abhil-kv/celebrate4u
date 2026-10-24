// apps/server/src/api/catalog.ts
// GET /api/event-types and GET /api/templates?eventType=wedding

import { Router } from 'express';
import {
  EVENT_TYPE_REGISTRY,
  templatesQuerySchema,
  type EventTypesResponse,
  type TemplatesResponse,
} from '@lets-celebrate/shared';

import { listTemplates } from '../../web/templates/index.js';
import { requireAuth } from '../middleware/requireAuth.js';

/** Stable id for the sample metadata shown in the gallery (never persisted). */
const SAMPLE_DRAFT_ID = 'gallery-sample';

export function createCatalogRouter(): Router {
  const router = Router();

  router.get('/event-types', requireAuth, (_req, res) => {
    const body: EventTypesResponse = { eventTypes: EVENT_TYPE_REGISTRY };
    res.json(body);
  });

  router.get('/templates', requireAuth, (req, res, next) => {
    const parsed = templatesQuerySchema.safeParse(req.query);
    if (!parsed.success) return next(parsed.error);

    const body: TemplatesResponse = {
      templates: listTemplates(parsed.data.eventType)
        .sort((a, b) => a.manifest.templateNo - b.manifest.templateNo)
        .map((entry) => ({
          manifest: entry.manifest,
          metadata: entry.createDefaultMetadata(SAMPLE_DRAFT_ID),
        })),
    };
    res.json(body);
  });

  return router;
}
