// packages/shared/src/payments.ts
// Shared types and Zod schemas for Razorpay payment integration.

import { z } from 'zod';

export const checkoutOrderSchema = z.object({
  draftId: z.string().min(1, 'draftId is required'),
});

export type CheckoutOrderInput = z.infer<typeof checkoutOrderSchema>;

export interface CheckoutOrderResponse {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  alreadyPaid?: boolean;
}

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1, 'razorpay_order_id is required'),
  razorpay_payment_id: z.string().min(1, 'razorpay_payment_id is required'),
  razorpay_signature: z.string().min(1, 'razorpay_signature is required'),
  draftId: z.string().optional(),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;

export interface VerifyPaymentResponse {
  success: boolean;
  status: 'paid' | 'processing';
  orderId?: string;
  draftId?: string;
  url?: string;
  hash?: string;
}

export interface PaymentStatusResponse {
  isPaid: boolean;
  orderId?: string;
  amount?: number;
  currency?: string;
  paidAt?: string;
}
