// apps/server/src/lib/httpError.ts

import type { AppError, ErrorIssue } from '../middleware/errorHandler.js';

export function httpError(
  status: number,
  message: string,
  code?: string,
  issues?: ErrorIssue[],
): AppError {
  const err = new Error(message) as AppError;
  err.status = status;
  err.code = code;
  if (issues) err.details = issues;
  return err;
}
