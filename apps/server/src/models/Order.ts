// apps/server/src/models/Order.ts
// Order entity recording payment attempts and completion via Razorpay.

import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export type OrderStatus = 'created' | 'paid' | 'failed';

export interface IOrder {
  userId: Types.ObjectId;
  draftId: Types.ObjectId;
  invitationId?: Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  method?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    draftId: { type: Schema.Types.ObjectId, ref: 'Draft', required: true, index: true },
    invitationId: { type: Schema.Types.ObjectId, ref: 'Invitation', index: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR', required: true },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created',
      required: true,
      index: true,
    },
    method: { type: String },
    paidAt: { type: Date },
  },
  { timestamps: true, minimize: false },
);

orderSchema.index({ userId: 1, draftId: 1, status: 1 });

export type OrderDoc = HydratedDocument<IOrder>;
export const Order = model<IOrder>('Order', orderSchema);
