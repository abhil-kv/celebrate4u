// apps/server/src/models/VerificationToken.ts
// Single-use, short-lived tokens. Only the SHA-256 hash of the token is stored.

import { Schema, model, type Types } from 'mongoose';

export const TOKEN_PURPOSES = [
  'email_verification',
  'registration_completion',
  'password_reset',
] as const;
export type TokenPurpose = (typeof TOKEN_PURPOSES)[number];

export interface IVerificationToken {
  /** Set for email_verification and registration_completion. */
  pendingRegistrationId?: Types.ObjectId;
  /** Set for password_reset. */
  userId?: Types.ObjectId;
  tokenHash: string;
  purpose: TokenPurpose;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

const verificationTokenSchema = new Schema<IVerificationToken>(
  {
    pendingRegistrationId: { type: Schema.Types.ObjectId, ref: 'PendingRegistration' },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    tokenHash: { type: String, required: true, unique: true },
    purpose: { type: String, enum: TOKEN_PURPOSES, required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'verification_tokens',
  },
);

verificationTokenSchema.index({ pendingRegistrationId: 1, purpose: 1 });
verificationTokenSchema.index({ userId: 1, purpose: 1 });
// TTL deletion is asynchronous: application code must still check `expiresAt`.
verificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const VerificationToken = model<IVerificationToken>(
  'VerificationToken',
  verificationTokenSchema,
);
