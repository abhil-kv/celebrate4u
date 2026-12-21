// apps/server/src/models/User.ts

import { Schema, model, type HydratedDocument } from 'mongoose';
import { PLANS, type Plan, type PublicUser } from '@lets-celebrate/shared';

export const USER_STATUSES = ['active', 'disabled'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const AUTH_PROVIDERS = ['local', 'google', 'both'] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export interface IUser {
  email: string;
  /** Absent for accounts created through Google until the user sets a password. */
  passwordHash?: string;
  name: string;
  plan: Plan;
  status: UserStatus;
  isEmailVerified: boolean;
  emailVerifiedAt: Date | null;
  /** Google account identifier (`sub` claim). */
  googleId?: string;
  profilePicture: string | null;
  authProvider: AuthProvider;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    name: { type: String, required: true, trim: true },
    plan: { type: String, enum: PLANS, default: 'free', required: true },
    status: { type: String, enum: USER_STATUSES, default: 'active', required: true },
    isEmailVerified: { type: Boolean, default: false, required: true },
    emailVerifiedAt: { type: Date, default: null },
    googleId: { type: String, unique: true, sparse: true },
    profilePicture: { type: String, default: null },
    authProvider: {
      type: String,
      enum: AUTH_PROVIDERS,
      default: 'local',
      required: true,
    },
  },
  { timestamps: true },
);

export type UserDoc = HydratedDocument<IUser>;
export const User = model<IUser>('User', userSchema);

/** Maps a user document to the shape that is safe to send to clients. */
export function toPublicUser(user: UserDoc): PublicUser {
  return {
    id: user.id as string,
    email: user.email,
    name: user.name,
    plan: user.plan,
    profilePicture: user.profilePicture ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}
