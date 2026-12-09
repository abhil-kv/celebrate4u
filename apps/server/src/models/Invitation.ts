// apps/server/src/models/Invitation.ts
// A published invitation. `hash` is generated once and is the public address (/i/<hash>); the
// document it points at is `metadata`, which edits replace in place (keeping the last
// MAX_INVITATION_VERSIONS previous documents in `versions`).
//
// The field is called `metadata` on purpose: the asset cleanup job looks for asset references
// under `metadata.*` on both drafts and invitations.

import { Schema, model, type HydratedDocument, type Types } from 'mongoose';
import {
  EVENT_TYPES,
  INVITATION_STATUSES,
  type EventType,
  type InvitationMetadata,
  type InvitationStatus,
} from '@lets-celebrate/shared';

export interface IInvitationVersion {
  version: number;
  metadata: InvitationMetadata;
  contentHash: string;
  savedAt: Date;
}

export interface IInvitation {
  userId: Types.ObjectId;
  /** The draft this invitation is edited through. Cleared if that draft is deleted. */
  draftId?: Types.ObjectId;
  eventType: EventType;
  templateId: string;
  templateNo: number;
  hash: string;
  metadata: InvitationMetadata;
  contentHash: string;
  status: InvitationStatus;
  version: number;
  versions: IInvitationVersion[];
  views: number;
  passcodeHash?: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const versionSchema = new Schema<IInvitationVersion>(
  {
    version: { type: Number, required: true },
    metadata: { type: Schema.Types.Mixed, required: true },
    contentHash: { type: String, required: true },
    savedAt: { type: Date, required: true },
  },
  { _id: false, minimize: false },
);

const invitationSchema = new Schema<IInvitation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    draftId: { type: Schema.Types.ObjectId, ref: 'Draft', index: true },
    eventType: { type: String, enum: EVENT_TYPES, required: true },
    templateId: { type: String, required: true },
    templateNo: { type: Number, min: 1, max: 99, required: true },
    hash: { type: String, required: true, unique: true },
    metadata: { type: Schema.Types.Mixed, required: true },
    contentHash: { type: String, required: true },
    status: { type: String, enum: INVITATION_STATUSES, default: 'published' },
    version: { type: Number, default: 1 },
    versions: { type: [versionSchema], default: [] },
    views: { type: Number, default: 0 },
    passcodeHash: { type: String },
    expiresAt: { type: Date },
  },
  { timestamps: true, minimize: false },
);

// user → eventType → templateNo → invitations (dashboard listing, newest first).
invitationSchema.index({ userId: 1, eventType: 1, templateNo: 1, updatedAt: -1 });

export type InvitationDoc = HydratedDocument<IInvitation>;
export const Invitation = model<IInvitation>('Invitation', invitationSchema);
