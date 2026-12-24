// apps/server/src/models/Session.ts
// One document per login. The cookie holds the random token; only its hash is stored here,
// so sessions are revocable server-side. Expired documents are removed by a TTL index.

import { Schema, model, type Types } from 'mongoose';

export interface ISession {
  userId?: Types.ObjectId;
  adminId?: Types.ObjectId;
  sessionTokenHash: string;
  expiresAt: Date;
  lastUsedAt: Date;
  userAgent?: string;
  ipAddress?: string;
  createdAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', index: true },
    sessionTokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    lastUsedAt: { type: Date, required: true },
    userAgent: { type: String },
    ipAddress: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'sessions' },
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = model<ISession>('Session', sessionSchema);
