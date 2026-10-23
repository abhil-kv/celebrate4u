// apps/server/src/lib/httpError.ts

import type { AppError } from '../middleware/errorHandler.js';

export function httpError(status: number, message: string, code?: string): AppError {
  const err = new Error(message) as AppError;
  err.status = status;
  err.code = code;
  return err;
}
