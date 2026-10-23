// apps/server/src/middleware/requireAuth.ts
// Verifies the access-token cookie and attaches `req.user`.

import type { NextFunction, Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { ACCESS_COOKIE } from '../lib/cookies.js';
import { httpError } from '../lib/httpError.js';
import { verifyAccessToken } from '../lib/tokens.js';
import { User, type UserDoc } from '../models/User.js';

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
    const token = req.cookies?.[ACCESS_COOKIE];
    const claims = typeof token === 'string' ? verifyAccessToken(token) : null;
    if (!claims || !isValidObjectId(claims.sub)) {
      return next(httpError(401, 'Authentication required', 'UNAUTHENTICATED'));
    }
    const user = await User.findById(claims.sub);
    if (!user) {
      return next(httpError(401, 'Authentication required', 'UNAUTHENTICATED'));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
