// apps/server/src/server.ts
// Single Node.js entry point.
// Express handles all /api/* routes and delegates everything else to Next.js.
// Why Express hosts Next (not a standalone Next server)?
//   - We need a single process for both the API and the UI, so one Dockerfile,
//     one port binding, one health check, and no CORS surprises between UI and API.
//   - Next's custom-server API (`next({ dev })` + `app.getRequestHandler()`) is the
//     officially supported way to do this.

import 'dotenv/config';
import http from 'http';
import path from 'path';
import next from 'next';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';

import { env } from './lib/env.js';
import { logger } from './lib/logger.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './api/health.js';

async function bootstrap() {
  const dev = env.NODE_ENV !== 'production';

  // ── Next.js ──────────────────────────────────────────────────────────────
  // `dir` is relative to the working directory (apps/server).
  const nextApp = next({ dev, dir: path.join(__dirname, '..', 'web') });
  const nextHandler = nextApp.getRequestHandler();

  logger.info({ dev }, 'Preparing Next.js…');
  await nextApp.prepare();
  logger.info('Next.js ready');

  // ── Express ───────────────────────────────────────────────────────────────
  const app = express();

  // Trust the first proxy hop when behind a reverse proxy (needed for
  // express-rate-limit and for logging real client IPs).
  app.set('trust proxy', 1);

  // ── Security headers ──────────────────────────────────────────────────────
  // In dev, disable the strict Content-Security-Policy so Next's HMR works.
  app.use(
    helmet({
      contentSecurityPolicy: dev ? false : undefined,
    }),
  );

  // ── CORS ──────────────────────────────────────────────────────────────────
  // Only the app's own origin is allowed. In production add any CDN or mobile
  // origins to the allowlist in .env as a comma-separated CORS_ORIGINS var.
  const allowedOrigins = [env.APP_BASE_URL];
  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow server-to-server calls (no Origin header) and listed origins.
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        cb(new Error(`CORS: origin ${origin} not allowed`));
      },
      credentials: true,
    }),
  );

  // ── Request tracing, logging, body parsing ────────────────────────────────
  app.use(requestIdMiddleware);
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => (req as express.Request).requestId,
      // Skip logging for Next.js static assets and HMR to keep logs clean.
      autoLogging: {
        ignore: (req) => /^\/_next\//.test(req.url ?? ''),
      },
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // ── Global rate limit ─────────────────────────────────────────────────────
  // Individual sensitive routes (auth, upload) add tighter limits on top.
  const globalLimiter = rateLimit({
    windowMs: 60_000, // 1 minute
    max: 300, // 300 requests per IP per minute
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: (req) => /^\/_next\//.test(req.url ?? ''), // don't rate-limit HMR
  });
  app.use(globalLimiter);

  // ── API routes ────────────────────────────────────────────────────────────
  // All API routes live under /api so Next.js never conflicts with them.
  app.use('/api/health', healthRouter);

  // TODO (added per step): auth, drafts, uploads, invitations, public routes

  // ── Centralised error handler ─────────────────────────────────────────────
  // Must be registered BEFORE the Next.js catch-all handler, but AFTER all routes.
  app.use(errorHandler);

  // ── Next.js catch-all ─────────────────────────────────────────────────────
  // Every request not matched by an Express route above falls through to Next.
  app.all('*', (req, res) => {
    return nextHandler(req, res);
  });

  // ── HTTP server ───────────────────────────────────────────────────────────
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      `🎉 Server listening — UI: http://localhost:${env.PORT}/  API: http://localhost:${env.PORT}/api/health`,
    );
  });

  // ── Graceful shutdown ─────────────────────────────────────────────────────
  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down…');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
    // Force-exit after 10 s if connections don't drain
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal error during bootstrap', err);
  process.exit(1);
});
