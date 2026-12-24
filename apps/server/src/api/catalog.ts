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
import { asyncHandler } from '../lib/asyncHandler.js';
import { env } from '../lib/env.js';
import { TemplateConfig } from '../models/TemplateConfig.js';

/** Stable id for the sample metadata shown in the gallery (never persisted). */
const SAMPLE_DRAFT_ID = 'gallery-sample';

export function createCatalogRouter(): Router {
  const router = Router();

  router.get('/event-types', requireAuth, (_req, res) => {
    const body: EventTypesResponse = { eventTypes: EVENT_TYPE_REGISTRY };
    res.json(body);
  });

  router.get(
    '/templates',
    requireAuth,
    asyncHandler(async (req, res, next) => {
      const parsed = templatesQuerySchema.safeParse(req.query);
      if (!parsed.success) return next(parsed.error);

      const configs = await TemplateConfig.find();
      const configMap = new Map(configs.map((c) => [c.templateId, c]));

      const body: TemplatesResponse = {
        templates: listTemplates(parsed.data.eventType)
          .sort((a, b) => a.manifest.templateNo - b.manifest.templateNo)
          .map((entry) => {
            const cfg = configMap.get(entry.manifest.templateId);
            const defaultMeta = entry.createDefaultMetadata(SAMPLE_DRAFT_ID);
            let metadata = defaultMeta;
            if (cfg?.defaultMetadata) {
              metadata = {
                ...defaultMeta,
                ...cfg.defaultMetadata,
                theme:
                  (cfg.defaultTheme as typeof defaultMeta.theme) ||
                  (cfg.defaultMetadata as typeof defaultMeta).theme ||
                  defaultMeta.theme,
              };
            } else if (cfg?.defaultTheme) {
              metadata = {
                ...defaultMeta,
                theme: cfg.defaultTheme as typeof defaultMeta.theme,
              };
            }
            return {
              manifest: entry.manifest,
              metadata,
              pricePaise: cfg?.pricePaise ?? env.PLAN_PRICE_PAISE,
              currency: env.PLAN_CURRENCY,
            };
          }),
      };
      res.json(body);
    }),
  );

  return router;
}
