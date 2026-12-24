// apps/server/src/models/TemplateConfig.ts

import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export interface ITemplateConfig {
  templateId: string;
  price: number; // in INR (e.g. 499)
  pricePaise: number; // in paise (e.g. 49900)
  defaultTheme?: Record<string, unknown>;
  defaultMetadata?: Record<string, unknown>;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const templateConfigSchema = new Schema<ITemplateConfig>(
  {
    templateId: { type: String, required: true, unique: true, index: true },
    price: { type: Number, default: 499, required: true },
    pricePaise: { type: Number, default: 49900, required: true },
    defaultTheme: { type: Schema.Types.Mixed },
    defaultMetadata: { type: Schema.Types.Mixed },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, collection: 'template_configs' },
);

export type TemplateConfigDoc = HydratedDocument<ITemplateConfig>;
export const TemplateConfig = model<ITemplateConfig>(
  'TemplateConfig',
  templateConfigSchema,
);
