// apps/server/src/models/Draft.ts
// An in-progress invitation. `metadata` is the full InvitationMetadata document, validated by
// the API on every write, so it is stored as an opaque object.

import { Schema, model, type HydratedDocument, type Types } from 'mongoose';
import {
  EVENT_TYPES,
  type EventType,
  type InvitationMetadata,
} from '@lets-celebrate/shared';

export interface IDraft {
  userId: Types.ObjectId;
  eventType: EventType;
  templateId: string;
  templateNo: number;
  metadata: InvitationMetadata;
  /** Set once the draft has been submitted; later submits update that invitation. */
  invitationId?: Types.ObjectId;
  isPaid?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const draftSchema = new Schema<IDraft>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    eventType: { type: String, enum: EVENT_TYPES, required: true },
    templateId: { type: String, required: true },
    templateNo: { type: Number, min: 1, max: 99, required: true },
    metadata: { type: Schema.Types.Mixed, required: true },
    invitationId: { type: Schema.Types.ObjectId, ref: 'Invitation' },
    isPaid: { type: Boolean, default: false },
  },
  { timestamps: true, minimize: false },
);

// Dashboard query: a user's drafts for an event type / template, newest first.
draftSchema.index({ userId: 1, eventType: 1, templateNo: 1, updatedAt: -1 });

export type DraftDoc = HydratedDocument<IDraft>;
export const Draft = model<IDraft>('Draft', draftSchema);
