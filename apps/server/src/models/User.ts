// apps/server/src/models/User.ts

import { Schema, model, type HydratedDocument } from 'mongoose';
import { PLANS, type Plan, type PublicUser } from '@lets-celebrate/shared';

export interface IUser {
  email: string;
  passwordHash: string;
  name: string;
  plan: Plan;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    plan: { type: String, enum: PLANS, default: 'free', required: true },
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
    createdAt: user.createdAt.toISOString(),
  };
}
