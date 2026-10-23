// apps/server/src/api/auth.ts
// POST /api/auth/register | login | logout | refresh   and   GET /api/me

import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import rateLimit from 'express-rate-limit';
import { loginSchema, registerSchema } from '@lets-celebrate/shared';
import type { AuthResponse, LoginInput, RegisterInput } from '@lets-celebrate/shared';

import { asyncHandler } from '../lib/asyncHandler.js';
import { REFRESH_COOKIE, clearAuthCookies, setAuthCookies } from '../lib/cookies.js';
import { httpError } from '../lib/httpError.js';
import { logger } from '../lib/logger.js';
import {
  REFRESH_TTL_SECONDS,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../lib/tokens.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { RefreshSession } from '../models/RefreshSession.js';
import { User, toPublicUser, type UserDoc } from '../models/User.js';

const BCRYPT_COST = 12;
// Valid hash of a random string; used to equalise timing when the email is unknown.
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser-not-a-real-password', BCRYPT_COST);

export interface AuthRouterOptions {
  /** Max auth attempts per IP per 15 minutes. */
  authRateLimitMax?: number;
}

async function startSession(res: Response, user: UserDoc): Promise<void> {
  const access = signAccessToken(user.id);
  const { token: refresh, jti } = signRefreshToken(user.id);
  await RefreshSession.create({
    jti,
    userId: user._id,
    expiresAt: new Date(Date.now() + REFRESH_TTL_SECONDS * 1000),
  });
  setAuthCookies(res, access, refresh);
}

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000
  );
}

export function createAuthRouter(options: AuthRouterOptions = {}): Router {
  const router = Router();

  const authLimiter = rateLimit({
    windowMs: 15 * 60_000,
    max: options.authRateLimitMax ?? 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please try again later.' },
  });

  router.post(
    '/auth/register',
    authLimiter,
    validateBody(registerSchema),
    asyncHandler(async (req, res) => {
      const { name, email, password } = req.body as RegisterInput;

      if (await User.exists({ email })) {
        throw httpError(409, 'An account with this email already exists', 'EMAIL_TAKEN');
      }
      const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
      let user: UserDoc;
      try {
        user = await User.create({ name, email, passwordHash });
      } catch (err) {
        if (isDuplicateKeyError(err)) {
          throw httpError(
            409,
            'An account with this email already exists',
            'EMAIL_TAKEN',
          );
        }
        throw err;
      }
      await startSession(res, user);
      logger.info({ userId: user.id }, 'User registered');
      const body: AuthResponse = { user: toPublicUser(user) };
      res.status(201).json(body);
    }),
  );

  router.post(
    '/auth/login',
    authLimiter,
    validateBody(loginSchema),
    asyncHandler(async (req, res) => {
      const { email, password } = req.body as LoginInput;

      const user = await User.findOne({ email }).select('+passwordHash');
      // Always run bcrypt so response time does not reveal whether the email exists.
      const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
      if (!user || !ok) {
        throw httpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }
      await startSession(res, user);
      const body: AuthResponse = { user: toPublicUser(user) };
      res.json(body);
    }),
  );

  router.post(
    '/auth/refresh',
    asyncHandler(async (req: Request, res: Response) => {
      const token = req.cookies?.[REFRESH_COOKIE];
      const claims = typeof token === 'string' ? verifyRefreshToken(token) : null;
      if (!claims?.jti) {
        clearAuthCookies(res);
        throw httpError(401, 'Session expired', 'UNAUTHENTICATED');
      }

      // Atomically consume the refresh token (rotation).
      const consumed = await RefreshSession.findOneAndUpdate(
        { jti: claims.jti, revokedAt: null },
        { revokedAt: new Date() },
      );
      if (!consumed) {
        // Unknown or already-used token: treat reuse as theft and revoke the whole family.
        if (await RefreshSession.exists({ jti: claims.jti })) {
          await RefreshSession.updateMany(
            { userId: claims.sub, revokedAt: null },
            { revokedAt: new Date() },
          );
          logger.warn({ userId: claims.sub }, 'Refresh token reuse detected');
        }
        clearAuthCookies(res);
        throw httpError(401, 'Session expired', 'UNAUTHENTICATED');
      }

      const user = await User.findById(claims.sub);
      if (!user) {
        clearAuthCookies(res);
        throw httpError(401, 'Session expired', 'UNAUTHENTICATED');
      }
      await startSession(res, user);
      const body: AuthResponse = { user: toPublicUser(user) };
      res.json(body);
    }),
  );

  router.post(
    '/auth/logout',
    asyncHandler(async (req, res) => {
      const token = req.cookies?.[REFRESH_COOKIE];
      const claims = typeof token === 'string' ? verifyRefreshToken(token) : null;
      if (claims?.jti) {
        await RefreshSession.updateOne(
          { jti: claims.jti, revokedAt: null },
          { revokedAt: new Date() },
        );
      }
      clearAuthCookies(res);
      res.status(204).end();
    }),
  );

  router.get('/me', requireAuth, (req, res) => {
    const body: AuthResponse = { user: toPublicUser(req.user as UserDoc) };
    res.json(body);
  });

  return router;
}
