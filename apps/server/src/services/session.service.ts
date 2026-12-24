// apps/server/src/services/session.service.ts
// Database-backed sessions. The cookie carries a random token; only its hash is stored.

import { SESSION_TTL_MS } from '../lib/cookies.js';
import { generateSecureToken, hashToken } from '../lib/tokens.js';
import { Session } from '../models/Session.js';
import { User, type UserDoc } from '../models/User.js';
import { Admin, type AdminDoc } from '../models/Admin.js';
import type { Types } from 'mongoose';

const LAST_USED_REFRESH_MS = 5 * 60_000;

export interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

/** Creates a session and returns the raw token to put in the cookie. */
export async function createSession(
  userId: Types.ObjectId,
  meta: SessionMeta = {},
): Promise<string> {
  const token = generateSecureToken();
  const now = new Date();
  await Session.create({
    userId,
    sessionTokenHash: hashToken(token),
    expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
    lastUsedAt: now,
    userAgent: meta.userAgent?.slice(0, 256),
    ipAddress: meta.ipAddress,
  });
  return token;
}

/** Creates an admin session and returns the raw token to put in the cookie. */
export async function createAdminSession(
  adminId: Types.ObjectId,
  meta: SessionMeta = {},
): Promise<string> {
  const token = generateSecureToken();
  const now = new Date();
  await Session.create({
    adminId,
    sessionTokenHash: hashToken(token),
    expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
    lastUsedAt: now,
    userAgent: meta.userAgent?.slice(0, 256),
    ipAddress: meta.ipAddress,
  });
  return token;
}

/** Returns the active user for a session cookie value, or null if it is not valid. */
export async function resolveSession(token: unknown): Promise<UserDoc | null> {
  if (typeof token !== 'string' || token.length === 0 || token.length > 256) return null;

  const now = new Date();
  const session = await Session.findOne({
    sessionTokenHash: hashToken(token),
    expiresAt: { $gt: now },
  });
  if (!session) return null;

  const user = await User.findById(session.userId);
  if (!user || user.status !== 'active') return null;

  if (now.getTime() - session.lastUsedAt.getTime() > LAST_USED_REFRESH_MS) {
    await Session.updateOne({ _id: session._id }, { lastUsedAt: now });
  }
  return user;
}

/** Returns the active admin for a session cookie value, or null if it is not valid. */
export async function resolveAdminSession(token: unknown): Promise<AdminDoc | null> {
  if (typeof token !== 'string' || token.length === 0 || token.length > 256) return null;

  const now = new Date();
  const session = await Session.findOne({
    sessionTokenHash: hashToken(token),
    expiresAt: { $gt: now },
  });
  if (!session) return null;

  let admin: AdminDoc | null = null;
  if (session.adminId) {
    admin = await Admin.findById(session.adminId);
  } else if (session.userId) {
    // If user logged in and user's email matches an active admin
    const user = await User.findById(session.userId);
    if (user && user.status === 'active') {
      admin = await Admin.findOne({ email: user.email, status: 'active' });
    }
  }

  if (!admin || admin.status !== 'active') return null;

  if (now.getTime() - session.lastUsedAt.getTime() > LAST_USED_REFRESH_MS) {
    await Session.updateOne({ _id: session._id }, { lastUsedAt: now });
  }
  return admin;
}

export async function revokeSession(token: unknown): Promise<void> {
  if (typeof token !== 'string' || token.length === 0) return;
  await Session.deleteOne({ sessionTokenHash: hashToken(token) });
}

export async function revokeAllSessions(userId: Types.ObjectId): Promise<void> {
  await Session.deleteMany({ userId });
}
