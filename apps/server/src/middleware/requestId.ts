// apps/server/src/middleware/requestId.ts
// Attaches a unique request ID to every incoming request.
// Used by pino-http and by the error handler for tracing.

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Augment the Express Request type to include requestId.
// Using module augmentation with an interface merging (not namespace) for ESM compatibility.
declare module 'express-serve-static-core' {
  interface Request {
    requestId: string;
  }
}

export function requestIdMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.requestId = (req.headers['x-request-id'] as string) ?? uuidv4();
  next();
}
