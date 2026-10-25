// apps/server/src/models/View.ts
// Lightweight analytics record written asynchronously on every public page load.
// Never blocks the render; failures are swallowed silently.

import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export interface IView {
  invitationId: Types.ObjectId;
  /** e.g. "https://wa.me/" → "whatsapp" */
  referrer?: string;
  /** "mobile" | "tablet" | "desktop" */
  device?: string;
  /** Two-letter ISO 3166-1 alpha-2, best-effort from request headers */
  country?: string;
  ts: Date;
}

const viewSchema = new Schema<IView>(
  {
    invitationId: {
      type: Schema.Types.ObjectId,
      ref: 'Invitation',
      required: true,
      index: true,
    },
    referrer: { type: String, maxlength: 500 },
    device: { type: String, maxlength: 20 },
    country: { type: String, maxlength: 2 },
    ts: { type: Date, default: () => new Date(), index: true },
  },
  { collection: 'views', versionKey: false },
);

// TTL — keep views for 180 days (analytics retention)
viewSchema.index({ ts: 1 }, { expireAfterSeconds: 180 * 24 * 3600 });

export type ViewDoc = HydratedDocument<IView>;
export const View = model<IView>('View', viewSchema);
