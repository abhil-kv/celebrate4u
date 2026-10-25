// apps/server/src/middleware/errorHandler.ts
// Centralised error handler — always the LAST middleware registered.
// Logs the error with its request ID and returns a structured JSON error response.
// Never exposes internal stack traces to clients.

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../lib/logger.js';

/** One problem in a rejected request: the same shape Zod validation errors use. */
export interface ErrorIssue {
  path: string;
  message: string;
}

export interface AppError extends Error {
  status?: number;
  code?: string;
  /** Field-level details, returned to the client for 4xx errors only. */
  details?: ErrorIssue[];
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.requestId ?? 'unknown';

  // Zod validation errors → 400
  if (err instanceof ZodError) {
    logger.warn({ requestId, issues: err.issues }, 'Validation error');
    res.status(400).json({
      error: 'Validation failed',
      issues: err.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
    return;
  }

  const status = err.status ?? 500;
  const isServerError = status >= 500;

  if (isServerError) {
    logger.error({ requestId, err, stack: err.stack }, 'Unhandled server error');
  } else {
    logger.warn({ requestId, message: err.message, status }, 'Client error');
  }

  res.status(status).json({
    error: isServerError ? 'Internal server error' : err.message,
    ...(!isServerError && err.code ? { code: err.code } : {}),
    ...(!isServerError && err.details ? { issues: err.details } : {}),
    requestId,
  });
}
