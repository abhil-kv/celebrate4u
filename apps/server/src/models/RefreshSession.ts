// apps/server/src/models/RefreshSession.ts
// One document per issued refresh token. Enables rotation, logout revocation and
// reuse detection. Documents expire automatically via a TTL index.

import { Schema, model, type Types } from 'mongoose';

export interface IRefreshSession {
  jti: string;
  userId: Types.ObjectId;
  expiresAt: Date;
  revokedAt: Date | null;
}

const refreshSessionSchema = new Schema<IRefreshSession>(
  {
    jti: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshSession = model<IRefreshSession>(
  'RefreshSession',
  refreshSessionSchema,
);
