// apps/server/src/server.ts
// Single Node.js entry point.
// Express handles all /api/* routes (see app.ts) and delegates everything else to Next.js,
// so one process / one port serves both the API and the UI.

import 'dotenv/config';
import http from 'http';
import path from 'path';
import next from 'next';

import { env } from './lib/env.js';
import { logger } from './lib/logger.js';
import { connectToMongoDB, ensureAuthIndexes, disconnectFromMongoDB } from './lib/db.js';
import { createApp } from './app.js';
import { scheduleAssetCleanup } from './jobs/cleanupAssets.js';

async function bootstrap() {
  const dev = env.NODE_ENV !== 'production';

  await connectToMongoDB();
  // Unique + TTL indexes must exist before any authentication traffic is accepted.
  await ensureAuthIndexes();
  scheduleAssetCleanup();

  // ── Next.js ──────────────────────────────────────────────────────────────
  // Source (tsx): apps/server/src. Compiled: apps/server/dist/src (tsc keeps web/templates in dist).
  const serverRoot = path.resolve(__dirname, dev ? '..' : '../..');
  const nextApp = next({ dev, dir: path.join(serverRoot, 'web') });
  const nextHandler = nextApp.getRequestHandler();

  logger.info({ dev }, 'Preparing Next.js…');
  await nextApp.prepare();
  logger.info('Next.js ready');

  // ── Express ───────────────────────────────────────────────────────────────
  // API routes, security middleware and the error handler live in app.ts.
  // Every request not matched by an /api route falls through to Next.
  const app = createApp({ dev, fallback: (req, res) => nextHandler(req, res) });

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
    server.close(async () => {
      logger.info('HTTP server closed');
      try {
        await disconnectFromMongoDB();
      } catch (err) {
        logger.error({ err }, 'Error during MongoDB disconnect');
      }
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
