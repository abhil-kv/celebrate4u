// apps/server/src/middleware/requireAuth.ts
// Validates the session cookie against MongoDB and attaches `req.user`.

import type { NextFunction, Request, Response } from 'express';
import { SESSION_COOKIE } from '../lib/cookies.js';
import { httpError } from '../lib/httpError.js';
import { resolveSession } from '../services/session.service.js';
import type { UserDoc } from '../models/User.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: UserDoc;
  }
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await resolveSession(req.cookies?.[SESSION_COOKIE]);
    if (!user) {
      return next(httpError(401, 'Authentication required', 'UNAUTHENTICATED'));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
