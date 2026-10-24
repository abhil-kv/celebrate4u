// apps/server/src/models/Asset.ts

import { Schema, model, Types, type Document, type Model } from 'mongoose';

export type AssetKind = 'image' | 'audio';
export type AssetStatus = 'pending' | 'ready' | 'published' | 'failed';
export type ImageOrientationType = 'landscape' | 'portrait' | 'square';

export interface AssetDoc extends Document {
  assetId: string;
  userId: Types.ObjectId;
  draftId?: Types.ObjectId;
  invitationId?: Types.ObjectId;
  kind: AssetKind;
  status: AssetStatus;
  originalName?: string;
  mime?: string;
  declaredSize?: number;
  bytes: number;
  rawKey?: string;
  key?: string;
  thumbKey?: string;
  url?: string;
  thumbUrl?: string;
  width?: number;
  height?: number;
  orientation?: ImageOrientationType;
  dominantColor?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AssetSchema = new Schema<AssetDoc>(
  {
    assetId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    draftId: { type: Schema.Types.ObjectId, ref: 'Draft', index: true },
    invitationId: { type: Schema.Types.ObjectId, ref: 'Invitation', index: true },
    kind: { type: String, enum: ['image', 'audio'], default: 'image' },
    status: {
      type: String,
      enum: ['pending', 'ready', 'published', 'failed'],
      default: 'pending',
      index: true,
    },
    originalName: { type: String },
    mime: { type: String },
    declaredSize: { type: Number },
    bytes: { type: Number, default: 0 },
    rawKey: { type: String },
    key: { type: String },
    thumbKey: { type: String },
    url: { type: String },
    thumbUrl: { type: String },
    width: { type: Number },
    height: { type: Number },
    orientation: { type: String, enum: ['landscape', 'portrait', 'square'] },
    dominantColor: { type: String },
  },
  { timestamps: true },
);

export const Asset: Model<AssetDoc> = model<AssetDoc>('Asset', AssetSchema);
