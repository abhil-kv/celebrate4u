// apps/server/src/models/PendingRegistration.ts
// An email address that has started registration but has not yet set a password.
// No account exists until the email is verified and a password is chosen.

import { Schema, model } from 'mongoose';

export const PENDING_STATUSES = ['pending', 'verified'] as const;

export interface IPendingRegistration {
  email: string;
  status: (typeof PENDING_STATUSES)[number];
  emailVerifiedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
}

const pendingRegistrationSchema = new Schema<IPendingRegistration>(
  {
    // One pending registration per normalized email.
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: PENDING_STATUSES, default: 'pending', required: true },
    emailVerifiedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'pending_registrations',
  },
);

// TTL deletion is asynchronous: application code must still check `expiresAt`.
pendingRegistrationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PendingRegistration = model<IPendingRegistration>(
  'PendingRegistration',
  pendingRegistrationSchema,
);
