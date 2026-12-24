// apps/server/src/middleware/requireAdmin.ts

import type { Request, Response, NextFunction } from 'express';
import { SESSION_COOKIE } from '../lib/cookies.js';
import { resolveAdminSession } from '../services/session.service.js';
import type { AdminDoc } from '../models/Admin.js';

declare module 'express-serve-static-core' {
  interface Request {
    admin?: AdminDoc;
  }
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const admin = await resolveAdminSession(req.cookies?.[SESSION_COOKIE]);
  if (!admin) {
    res.status(401).json({
      success: false,
      authenticated: false,
      message: 'Admin authentication required',
    });
    return;
  }
  req.admin = admin;
  next();
}
