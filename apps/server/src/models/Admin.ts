// apps/server/src/models/Admin.ts

import { Schema, model, type HydratedDocument, Types } from 'mongoose';
import type { PublicAdmin } from '@lets-celebrate/shared';

export const ADMIN_STATUSES = ['active', 'disabled'] as const;
export type AdminStatus = (typeof ADMIN_STATUSES)[number];

export const ADMIN_ROLES = ['super_admin', 'admin'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_AUTH_PROVIDERS = ['local', 'google', 'both'] as const;
export type AdminAuthProvider = (typeof ADMIN_AUTH_PROVIDERS)[number];

export interface IAdmin {
  _id: Types.ObjectId;
  email: string;
  role: AdminRole | string;
  name: string;
  permissions: string[];
  status: AdminStatus;
  grantedBy: Types.ObjectId | null;
  grantedAt: Date | null;
  lastLoginAt: Date | null;
  isEmailVerified: boolean;
  emailVerifiedAt: Date | null;
  googleId?: string;
  profilePicture: string | null;
  authProvider: AdminAuthProvider;
  passwordHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: ADMIN_ROLES, default: 'admin', required: true },
    name: { type: String, required: true, trim: true },
    permissions: {
      type: [String],
      default: ['users:read', 'users:write', 'settings:manage', 'admins:manage'],
      required: true,
    },
    status: { type: String, enum: ADMIN_STATUSES, default: 'active', required: true },
    grantedBy: { type: Schema.Types.ObjectId, ref: 'Admin', default: null },
    grantedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    isEmailVerified: { type: Boolean, default: true, required: true },
    emailVerifiedAt: { type: Date, default: null },
    googleId: { type: String, unique: true, sparse: true },
    profilePicture: { type: String, default: null },
    authProvider: {
      type: String,
      enum: ADMIN_AUTH_PROVIDERS,
      default: 'google',
      required: true,
    },
    passwordHash: { type: String, select: false },
  },
  { timestamps: true, collection: 'admins' },
);

export type AdminDoc = HydratedDocument<IAdmin>;
export const Admin = model<IAdmin>('Admin', adminSchema);

export function toPublicAdmin(admin: AdminDoc): PublicAdmin {
  return {
    id: admin.id as string,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    permissions: admin.permissions ?? [],
    status: admin.status,
    profilePicture: admin.profilePicture ?? null,
    createdAt: admin.createdAt ? admin.createdAt.toISOString() : new Date().toISOString(),
  };
}

export const BOOTSTRAP_ADMIN = {
  _id: new Types.ObjectId('6b2cb5cc73c5baed079195e9'),
  email: 'abhilknight@gmail.com',
  role: 'super_admin',
  name: 'Abhil _KV',
  permissions: ['users:read', 'users:write', 'settings:manage', 'admins:manage'],
  status: 'active' as const,
  grantedBy: null,
  grantedAt: new Date('2026-12-24T06:00:00.000Z'),
  lastLoginAt: null,
  isEmailVerified: true,
  emailVerifiedAt: new Date('2026-12-21T19:36:52.478Z'),
  googleId: '108272838141778302838',
  profilePicture:
    'https://lh3.googleusercontent.com/a/ACg8ocICD4QvNOmnuwIdUYRY4jujK1EPAVPDapX1G4vRYUiHWs_LZsV_=s96-c',
  authProvider: 'google' as const,
};

export async function ensureBootstrapAdmin(): Promise<AdminDoc> {
  const existing = await Admin.findOne({ email: BOOTSTRAP_ADMIN.email });
  if (existing) {
    if (!existing.googleId && BOOTSTRAP_ADMIN.googleId) {
      existing.googleId = BOOTSTRAP_ADMIN.googleId;
      await existing.save();
    }
    return existing;
  }
  return Admin.create(BOOTSTRAP_ADMIN);
}
