// apps/server/src/api/public.ts
// Public endpoints — no authentication required.
//
//   GET  /api/public/invitations/:hash
//     Returns the invitation metadata (passcodeHash and expiresAt stripped) so the public
//     Next.js page can render the invitation. On a passcode-protected invitation it returns
//     only the `locked` flag; the client must POST the passcode to unlock.
//
//   POST /api/public/invitations/:hash/verify-passcode
//     Verifies a passcode, sets an HTTP-only cookie, and returns 204 on success.
//
//   POST /api/public/invitations/:hash/view
//     Records a view asynchronously (no response body other than 204). Called by the SSR
//     page via a fire-and-forget fetch so the render is never blocked.

import { Router } from 'express';
import bcrypt from 'bcrypt';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { INVITATION_HASH_REGEX, parseStoredMetadata } from '@lets-celebrate/shared';

import { asyncHandler } from '../lib/asyncHandler.js';
import { httpError } from '../lib/httpError.js';
import { logger } from '../lib/logger.js';
import { Invitation } from '../models/Invitation.js';
import { View } from '../models/View.js';

const PASSCODE_COOKIE = 'inv_passcode';

// ── Helpers ─────────────────────────────────────────────────────────────────

function validateHash(hash: string): boolean {
  return INVITATION_HASH_REGEX.test(hash);
}

/** Derives a device category from the User-Agent header. */
function uaToDevice(ua?: string): 'mobile' | 'tablet' | 'desktop' {
  if (!ua) return 'desktop';
  const lower = ua.toLowerCase();
  if (/mobile|android|iphone|ipod/.test(lower)) return 'mobile';
  if (/tablet|ipad/.test(lower)) return 'tablet';
  return 'desktop';
}

// ── Rate limiters ────────────────────────────────────────────────────────────

const publicLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

const passcodeLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// ── Router ───────────────────────────────────────────────────────────────────

export function createPublicRouter(): Router {
  const router = Router();

  /**
   * GET /api/public/invitations/:hash
   *
   * Returns one of:
   *   • { status: 'not_found' }          — no invitation with this hash
   *   • { status: 'unpublished' }        — exists but status !== 'published'
   *   • { status: 'expired' }            — expiresAt < now
   *   • { status: 'locked' }             — passcode-protected; cookie not present / wrong
   *   • { status: 'ok', metadata, version } — ready to render
   */
  router.get(
    '/invitations/:hash',
    publicLimiter,
    asyncHandler(async (req, res) => {
      const hash = req.params['hash'] as string;
      if (!validateHash(hash)) {
        res.json({ status: 'not_found' as const });
        return;
      }

      const inv = await Invitation.findOne({ hash }).select(
        'status metadata contentHash version passcodeHash expiresAt',
      );

      if (!inv) {
        res.json({ status: 'not_found' as const });
        return;
      }

      if (inv.status !== 'published') {
        res.json({ status: 'unpublished' as const });
        return;
      }

      if (inv.expiresAt && inv.expiresAt < new Date()) {
        res.json({ status: 'expired' as const });
        return;
      }

      if (inv.passcodeHash) {
        // The client sends the verified cookie value (set by /verify-passcode).
        const cookieVal: string | undefined = (
          req.cookies as Record<string, string | undefined>
        )[`${PASSCODE_COOKIE}_${hash}`];

        const unlocked = cookieVal
          ? await bcrypt.compare(cookieVal, inv.passcodeHash).catch(() => false)
          : false;

        if (!unlocked) {
          res.json({ status: 'locked' as const });
          return;
        }
      }

      const parsed = parseStoredMetadata(inv.metadata);
      if (!parsed.success) {
        // Should never happen for a published invitation; fail gracefully.
        logger.error({ hash }, 'Published invitation has invalid metadata');
        res.status(500).json({ error: 'Invitation data is corrupted', status: 'error' });
        return;
      }

      // Strip server-only private fields before sending to the browser.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passcodeHash: _passcodeHash, ...publicPrivacy } = parsed.data.privacy;
      const publicMetadata = { ...parsed.data, privacy: publicPrivacy };

      // ETag based on the stored content hash.
      res.setHeader('ETag', `"${inv.contentHash}"`);
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

      // 304 fast path
      if (req.headers['if-none-match'] === `"${inv.contentHash}"`) {
        res.status(304).end();
        return;
      }

      res.json({ status: 'ok' as const, metadata: publicMetadata, version: inv.version });
    }),
  );

  /**
   * POST /api/public/invitations/:hash/verify-passcode
   *
   * Body: { passcode: string }
   * On success, sets a short-lived HTTP-only cookie and responds 204.
   */
  router.post(
    '/invitations/:hash/verify-passcode',
    passcodeLimiter,
    asyncHandler(async (req, res) => {
      const hash = req.params['hash'] as string;
      if (!validateHash(hash)) throw httpError(404, 'Not found', 'NOT_FOUND');

      const schema = z.object({ passcode: z.string().min(1).max(100) }).strict();
      const parsed = schema.safeParse(req.body);
      if (!parsed.success)
        throw httpError(400, 'passcode is required', 'VALIDATION_FAILED');

      const inv = await Invitation.findOne({ hash }).select(
        'status passcodeHash expiresAt',
      );
      if (!inv || inv.status !== 'published')
        throw httpError(404, 'Not found', 'NOT_FOUND');
      if (inv.expiresAt && inv.expiresAt < new Date())
        throw httpError(410, 'Invitation has expired', 'EXPIRED');
      if (!inv.passcodeHash) {
        // Not protected; the cookie is harmless but the client doesn't need it.
        res.status(204).end();
        return;
      }

      const ok = await bcrypt.compare(parsed.data.passcode, inv.passcodeHash);
      if (!ok) throw httpError(401, 'Incorrect passcode', 'WRONG_PASSCODE');

      // Store the raw passcode in the cookie; the route above re-verifies it against the hash.
      res.cookie(`${PASSCODE_COOKIE}_${hash}`, parsed.data.passcode, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        path: `/`,
      });
      res.status(204).end();
    }),
  );

  /**
   * POST /api/public/invitations/:hash/view
   *
   * Fire-and-forget analytics: increments the invitation view counter and writes a View record.
   * Always returns 204 immediately; errors are logged but never surfaced.
   */
  router.post(
    '/invitations/:hash/view',
    publicLimiter,
    asyncHandler(async (req, res) => {
      // Respond immediately so the caller is never blocked.
      res.status(204).end();

      const hash = req.params['hash'] as string;
      if (!validateHash(hash)) return;

      const inv = await Invitation.findOne({ hash }, '_id status').lean();
      if (!inv || inv.status !== 'published') return;

      const device = uaToDevice(req.headers['user-agent']);
      const referrer = (req.headers['referer'] ??
        req.headers['referrer'] ??
        '') as string;
      const country = (
        (req.headers['cf-ipcountry'] ?? req.headers['x-country-code'] ?? '') as string
      )
        .slice(0, 2)
        .toUpperCase();

      // Both operations are fire-and-forget: never await.
      Invitation.updateOne({ _id: inv._id }, { $inc: { views: 1 } }).catch(
        (err: unknown) => logger.warn({ err }, 'view-count increment failed'),
      );

      View.create({
        invitationId: inv._id,
        referrer: referrer.slice(0, 500) || undefined,
        device,
        country: country || undefined,
      }).catch((err: unknown) => logger.warn({ err }, 'view record creation failed'));
    }),
  );

  return router;
}
