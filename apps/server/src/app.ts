// apps/server/src/app.ts
// Builds the Express API app. Kept separate from server.ts so tests can
// mount it with Supertest without booting Next.js.

import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';

import { env } from './lib/env.js';
import { logger } from './lib/logger.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { ensureCsrfCookie, verifyCsrf } from './middleware/csrf.js';
import { errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './api/health.js';
import { createAuthRouter, type AuthRouterOptions } from './api/auth.js';
import { createCatalogRouter } from './api/catalog.js';
import { createDraftsRouter } from './api/drafts.js';
import { createUploadsRouter } from './api/uploads.js';
import { createInvitationsRouter } from './api/invitations.js';
import { createPaymentsRouter } from './api/payments.js';
import { createPublicRouter } from './api/public.js';
import { createAdminRouter } from './api/admin.js';

export interface CreateAppOptions {
  dev: boolean;
  auth?: AuthRouterOptions;
  /** Registered after the API routes and before the error handler (Next.js in prod). */
  fallback?: express.RequestHandler;
}

export function createApp({ dev, auth, fallback }: CreateAppOptions): Express {
  const app = express();

  // Trust the first proxy hop (rate limiting + real client IPs).
  app.set('trust proxy', 1);

  const s3Origin = new URL(`https://${env.S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com`)
    .origin;
  const cdnOrigin = new URL(env.CDN_BASE_URL).origin;

  app.use(
    helmet({
      // Google's sign-in popup must be able to post the credential back to this page;
      // helmet's default `same-origin` severs that channel and leaves the popup hanging.
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      contentSecurityPolicy: dev
        ? false
        : {
            directives: {
              ...helmet.contentSecurityPolicy.getDefaultDirectives(),
              // Google Identity Services: script, button iframe and avatars
              // Razorpay Checkout: script, frame, API connections
              // (helmet's default style-src already allows https: styles).
              'script-src': [
                "'self'",
                'https://accounts.google.com/gsi/client',
                'https://checkout.razorpay.com',
              ],
              'frame-src': [
                "'self'",
                'https://accounts.google.com/gsi/',
                'https://api.razorpay.com',
                'https://checkout.razorpay.com',
              ],
              'img-src': [
                "'self'",
                'data:',
                'blob:',
                cdnOrigin,
                'https://*.googleusercontent.com',
                'https://*.razorpay.com',
              ],
              'connect-src': [
                "'self'",
                s3Origin,
                'https://accounts.google.com/gsi/',
                'https://api.razorpay.com',
                'https://lumberjack.razorpay.com',
                'https://lumberjack-cx.razorpay.com',
              ],
              'media-src': ["'self'", 'blob:', cdnOrigin],
            },
          },
    }),
  );

  const customOrigins = (
    env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()) : []
  ).filter(Boolean);
  const baseOrigins = [env.APP_BASE_URL, env.FRONTEND_URL, ...customOrigins].filter(
    Boolean,
  ) as string[];

  const allowedOriginsSet = new Set(baseOrigins.map((u) => u.replace(/\/+$/, '')));

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (allowedOriginsSet.has(normalized)) return cb(null, true);

        // Allow localhost, 127.0.0.1, and ngrok tunnels in development or when matched
        if (
          dev ||
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized) ||
          /^https:\/\/[a-z0-9-]+\.(ngrok-free\.(dev|app)|ngrok\.(io|app))$/i.test(
            normalized,
          )
        ) {
          return cb(null, true);
        }

        cb(new Error(`CORS: origin ${origin} not allowed`));
      },
      credentials: true,
    }),
  );

  app.use(requestIdMiddleware);
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => (req as express.Request).requestId,
      autoLogging: { ignore: (req) => /^\/_next\//.test(req.url ?? '') },
      // Never log credentials.
      redact: [
        'req.headers.cookie',
        'req.headers.authorization',
        'res.headers["set-cookie"]',
      ],
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use(
    rateLimit({
      windowMs: 60_000,
      max: 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      skip: (req) => /^\/_next\//.test(req.url ?? ''),
    }),
  );

  // CSRF: issue the token cookie on every response; require it on unsafe /api requests.
  app.use(ensureCsrfCookie);

  app.use('/api/health', healthRouter);
  app.use('/api/v1/auth', verifyCsrf, createAuthRouter(auth));
  app.use('/api/v1/admin', verifyCsrf, createAdminRouter());
  app.use('/api', createCatalogRouter());
  app.use('/api/drafts', verifyCsrf, createDraftsRouter());
  app.use('/api/uploads', verifyCsrf, createUploadsRouter());
  app.use('/api/invitations', verifyCsrf, createInvitationsRouter());
  app.use('/api/payments', verifyCsrf, createPaymentsRouter());
  // Public endpoints — no auth, no CSRF (read-only metadata + passcode verify)
  app.use('/api/public', createPublicRouter());

  // Unknown /api routes get JSON 404 instead of falling through to Next.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  if (fallback) app.all('*', fallback);

  app.use(errorHandler);
  return app;
}
