// apps/server/src/lib/logger.ts
// Structured pino logger. In development, output is pretty-printed.
// In production, output is newline-delimited JSON (friendly to log aggregators).

import pino from 'pino';
import { env } from './env.js';

export const logger = pino(
  {
    level: env.NODE_ENV === 'test' ? 'silent' : 'info',
    base: { service: 'lets-celebrate' },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  env.NODE_ENV === 'development'
    ? pino.transport({ target: 'pino-pretty', options: { colorize: true } })
    : undefined,
);
