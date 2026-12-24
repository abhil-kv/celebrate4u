// apps/server/src/api/admin.ts
// Mounted at /api/v1/admin:
//   POST /auth/google | /auth/login | /auth/logout   GET /auth/me
//   GET /templates | GET /templates/:id | PUT /templates/:id

import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  googleAuthSchema,
  loginSchema,
  validateMetadata,
  type GoogleAuthInput,
  type LoginInput,
  type MessageResponse,
  type AdminAuthResponse,
  type AdminMeResponse,
} from '@lets-celebrate/shared';

import { asyncHandler } from '../lib/asyncHandler.js';
import { SESSION_COOKIE, clearSessionCookie, setSessionCookie } from '../lib/cookies.js';
import { httpError } from '../lib/httpError.js';
import { verifyPassword } from '../lib/password.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { validateBody } from '../middleware/validate.js';
import {
  Admin,
  ensureBootstrapAdmin,
  toPublicAdmin,
  type AdminDoc,
} from '../models/Admin.js';
import { TemplateConfig } from '../models/TemplateConfig.js';
import {
  createAdminSession,
  resolveAdminSession,
  revokeSession,
} from '../services/session.service.js';
import { verifyGoogleCredential } from '../services/googleAuth.service.js';
import {
  getTemplate,
  listTemplates,
  type TemplateEntry,
} from '../../web/templates/index.js';

const SAMPLE_ADMIN_DRAFT_ID = 'admin-template-default';

const updateTemplateSchema = z.object({
  price: z.number().min(1, 'Price must be at least ₹1').optional(),
  metadata: z.record(z.unknown()).optional(),
  theme: z.record(z.unknown()).optional(),
});

async function startAdminSession(
  req: Request,
  res: Response,
  admin: AdminDoc,
): Promise<void> {
  const token = await createAdminSession(admin._id, {
    userAgent: req.get('user-agent'),
    ipAddress: req.ip,
  });
  setSessionCookie(res, token);
}

export function createAdminRouter(): Router {
  const router = Router();

  // ── Admin Auth Endpoints ──────────────────────────────────────────────────

  router.post(
    '/auth/google',
    validateBody(googleAuthSchema),
    asyncHandler(async (req, res) => {
      const profile = await verifyGoogleCredential(
        (req.body as GoogleAuthInput).credential,
      );

      // Ensure bootstrap admin is in DB
      await ensureBootstrapAdmin();

      const admin = await Admin.findOne({
        $or: [{ googleId: profile.googleId }, { email: profile.email.toLowerCase() }],
        status: 'active',
      });

      if (!admin) {
        throw httpError(
          403,
          'Access denied. You are not an authorized administrator.',
          'ADMIN_ACCESS_DENIED',
        );
      }

      admin.googleId = profile.googleId;
      if (profile.picture) admin.profilePicture = profile.picture;
      if (profile.name && !admin.name) admin.name = profile.name;
      admin.lastLoginAt = new Date();
      admin.isEmailVerified = true;
      admin.emailVerifiedAt = admin.emailVerifiedAt ?? new Date();
      await admin.save();

      await startAdminSession(req, res, admin);

      const body: AdminAuthResponse = {
        success: true,
        message: 'Admin authentication successful',
        admin: toPublicAdmin(admin),
      };
      res.json(body);
    }),
  );

  router.post(
    '/auth/login',
    validateBody(loginSchema),
    asyncHandler(async (req, res) => {
      const { email, password } = req.body as LoginInput;

      // Ensure bootstrap admin is in DB
      await ensureBootstrapAdmin();

      const admin = await Admin.findOne({
        email: email.toLowerCase(),
        status: 'active',
      }).select('+passwordHash');

      if (!admin || !admin.passwordHash) {
        throw httpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }

      const valid = await verifyPassword(admin.passwordHash, password);
      if (!valid) {
        throw httpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }

      admin.lastLoginAt = new Date();
      await admin.save();

      await startAdminSession(req, res, admin);

      const body: AdminAuthResponse = {
        success: true,
        message: 'Admin login successful',
        admin: toPublicAdmin(admin),
      };
      res.json(body);
    }),
  );

  router.get(
    '/auth/me',
    asyncHandler(async (req, res) => {
      const admin = await resolveAdminSession(req.cookies?.[SESSION_COOKIE]);
      if (!admin) {
        res.status(401).json({
          success: false,
          authenticated: false,
          message: 'Admin authentication required',
        });
        return;
      }
      const body: AdminMeResponse = {
        success: true,
        authenticated: true,
        admin: toPublicAdmin(admin),
      };
      res.json(body);
    }),
  );

  router.post(
    '/auth/logout',
    asyncHandler(async (req, res) => {
      await revokeSession(req.cookies?.[SESSION_COOKIE]);
      clearSessionCookie(res);
      const body: MessageResponse = { success: true, message: 'Logged out' };
      res.json(body);
    }),
  );

  // ── Template Defaults & Pricing Management (Protected) ─────────────────────

  router.get(
    '/templates',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const configs = await TemplateConfig.find();
      const configMap = new Map(configs.map((c) => [c.templateId, c]));

      const all = listTemplates().sort(
        (a, b) => a.manifest.templateNo - b.manifest.templateNo,
      );

      const templates = all.map((entry) => {
        const id = entry.manifest.templateId;
        const cfg = configMap.get(id);
        const defaultMeta = entry.createDefaultMetadata(SAMPLE_ADMIN_DRAFT_ID);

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
          templateId: id,
          manifest: entry.manifest,
          metadata,
          price: cfg?.price ?? 499,
          updatedAt: cfg?.updatedAt?.toISOString(),
        };
      });

      res.json({ success: true, templates });
    }),
  );

  router.get(
    '/templates/:templateId',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const templateId = String(req.params.templateId);
      let entry: TemplateEntry;
      try {
        entry = getTemplate(templateId);
      } catch {
        throw httpError(404, 'Template not found', 'TEMPLATE_NOT_FOUND');
      }

      const cfg = await TemplateConfig.findOne({ templateId });
      const defaultMeta = entry.createDefaultMetadata(SAMPLE_ADMIN_DRAFT_ID);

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

      res.json({
        success: true,
        templateId,
        manifest: entry.manifest,
        metadata,
        price: cfg?.price ?? 499,
        updatedAt: cfg?.updatedAt?.toISOString(),
      });
    }),
  );

  router.put(
    '/templates/:templateId',
    requireAdmin,
    validateBody(updateTemplateSchema),
    asyncHandler(async (req, res) => {
      const templateId = String(req.params.templateId);
      try {
        getTemplate(templateId);
      } catch {
        throw httpError(404, 'Template not found', 'TEMPLATE_NOT_FOUND');
      }

      const body = req.body as {
        price?: number;
        metadata?: Record<string, unknown>;
        theme?: Record<string, unknown>;
      };

      const price = body.price !== undefined ? Math.max(1, Math.round(body.price)) : 499;
      const pricePaise = price * 100;

      let validMetadata = body.metadata;
      if (validMetadata) {
        const validated = validateMetadata(validMetadata);
        if (validated.success) {
          validMetadata = validated.data as unknown as Record<string, unknown>;
        }
      }

      const theme =
        validMetadata && typeof validMetadata === 'object' && 'theme' in validMetadata
          ? (validMetadata as { theme: Record<string, unknown> }).theme
          : body.theme;

      const cfg = await TemplateConfig.findOneAndUpdate(
        { templateId },
        {
          $set: {
            price,
            pricePaise,
            ...(theme ? { defaultTheme: theme } : {}),
            ...(validMetadata ? { defaultMetadata: validMetadata } : {}),
            updatedBy: req.admin?._id,
          },
        },
        { upsert: true, new: true },
      );

      res.json({
        success: true,
        message: 'Template defaults and pricing saved successfully',
        templateId,
        price: cfg.price,
        updatedAt: cfg.updatedAt.toISOString(),
      });
    }),
  );

  return router;
}
