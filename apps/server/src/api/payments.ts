// apps/server/src/api/payments.ts
// Razorpay payment integration endpoints: order creation, signature verification, and status.

import { Router, type Request } from 'express';
import rateLimit from 'express-rate-limit';
import { isValidObjectId } from 'mongoose';
import {
  checkoutOrderSchema,
  verifyPaymentSchema,
  type CheckoutOrderInput,
  type CheckoutOrderResponse,
  type PaymentStatusResponse,
  type VerifyPaymentInput,
  type VerifyPaymentResponse,
} from '@lets-celebrate/shared';

import { asyncHandler } from '../lib/asyncHandler.js';
import { env } from '../lib/env.js';
import { httpError } from '../lib/httpError.js';
import { logger } from '../lib/logger.js';
import { getRazorpayClient, verifyPaymentSignature } from '../lib/razorpay.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { Draft } from '../models/Draft.js';
import { Order } from '../models/Order.js';
import { TemplateConfig } from '../models/TemplateConfig.js';
import { sendEmail } from '../services/email/email.service.js';
import { paymentSuccessTemplate } from '../services/email/templates/payment-success.template.js';
import { publishDraftToInvitation } from './invitations.js';

const BRAND = env.APP_NAME ?? env.BREVO_SENDER_NAME;

/** Best effort: a mail problem must never turn a successful payment into an error. */
async function sendPaymentSuccessEmail(opts: {
  to: string;
  eventName: string;
  url: string;
}): Promise<void> {
  try {
    const { htmlContent, textContent } = paymentSuccessTemplate({
      brand: BRAND,
      eventName: opts.eventName,
      url: opts.url,
    });
    await sendEmail({
      to: opts.to,
      subject: `Your invitation website is live | ${BRAND}`,
      htmlContent,
      textContent,
    });
  } catch (err) {
    // Never log the address or message content.
    logger.error(
      { err: err instanceof Error ? err.name : 'unknown' },
      'Payment success email failed',
    );
  }
}

export function createPaymentsRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  const paymentLimiter = rateLimit({
    windowMs: 60_000,
    max: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => req.user?._id?.toString() || req.ip || 'anonymous',
  });

  // Create or reuse an open Razorpay order for this draft
  router.post(
    '/checkout',
    paymentLimiter,
    validateBody(checkoutOrderSchema),
    asyncHandler(async (req: Request, res) => {
      const { draftId } = req.body as CheckoutOrderInput;
      if (!isValidObjectId(draftId)) {
        throw httpError(400, 'Invalid draft ID', 'INVALID_ID');
      }

      const draft = await Draft.findOne({ _id: draftId, userId: req.user?._id });
      if (!draft) {
        throw httpError(404, 'Draft not found', 'NOT_FOUND');
      }

      // Check if already paid
      if (draft.isPaid) {
        const body: CheckoutOrderResponse = {
          keyId: env.RAZORPAY_KEY_ID,
          orderId: '',
          amount: 0,
          currency: env.PLAN_CURRENCY,
          name: "Let's Celebrate",
          description: `${draft.metadata?.meta?.title || 'Invitation'} digital template`,
          alreadyPaid: true,
        };
        res.json(body);
        return;
      }

      const paidOrder = await Order.findOne({
        draftId: draft._id,
        userId: req.user?._id,
        status: 'paid',
      });
      if (paidOrder) {
        await Draft.updateOne({ _id: draft._id }, { $set: { isPaid: true } });
        const body: CheckoutOrderResponse = {
          keyId: env.RAZORPAY_KEY_ID,
          orderId: paidOrder.razorpayOrderId,
          amount: paidOrder.amount,
          currency: paidOrder.currency,
          name: "Let's Celebrate",
          description: `${draft.metadata?.meta?.title || 'Invitation'} digital template`,
          alreadyPaid: true,
        };
        res.json(body);
        return;
      }

      const templateCfg = await TemplateConfig.findOne({ templateId: draft.templateId });
      const amount = templateCfg?.pricePaise ?? env.PLAN_PRICE_PAISE;
      const currency = env.PLAN_CURRENCY;

      const isPlaceholderKey =
        env.NODE_ENV === 'test' ||
        env.RAZORPAY_KEY_ID === 'rzp_test_placeholder' ||
        env.RAZORPAY_KEY_ID.includes('placeholder');

      // Reuse an existing open order if one exists
      let order = await Order.findOne({
        draftId: draft._id,
        userId: req.user?._id,
        status: 'created',
        amount,
      });

      // If we previously stored a mock order but now have real Razorpay keys configured, remove the mock order
      if (order && order.razorpayOrderId.startsWith('order_mock_') && !isPlaceholderKey) {
        await Order.deleteOne({ _id: order._id });
        order = null;
      }

      if (!order) {
        let razorpayOrderId: string;
        if (isPlaceholderKey) {
          razorpayOrderId = `order_mock_${draft.id.slice(-6)}_${Date.now()}`;
        } else {
          try {
            const rzp = getRazorpayClient();
            const rzpOrder = await rzp.orders.create({
              amount,
              currency,
              receipt: `draft_${draft.id}`.slice(0, 40),
              notes: {
                draftId: draft.id,
                userId: req.user?._id?.toString() || '',
              },
            });
            razorpayOrderId = rzpOrder.id;
          } catch (err: unknown) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const rzpErr = err as any;
            const errorDescription =
              rzpErr?.error?.description ||
              rzpErr?.error?.reason ||
              rzpErr?.message ||
              'Failed to create Razorpay order';
            const error = httpError(
              502,
              `Razorpay Error: ${errorDescription}. Please verify your RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.`,
              'PAYMENT_GATEWAY_ERROR',
            );
            error.expose = true;
            throw error;
          }
        }

        order = await Order.create({
          userId: req.user?._id,
          draftId: draft._id,
          razorpayOrderId,
          amount,
          currency,
          status: 'created',
        });
      }

      const body: CheckoutOrderResponse = {
        keyId: env.RAZORPAY_KEY_ID,
        orderId: order.razorpayOrderId,
        amount: order.amount,
        currency: order.currency,
        name: "Let's Celebrate",
        description: `${draft.metadata?.meta?.title || 'Invitation'} digital template`,
        prefill: {
          name: req.user?.name,
          email: req.user?.email,
        },
        alreadyPaid: false,
      };
      res.json(body);
    }),
  );

  // Verify payment cryptographic signature and mark order + draft as paid
  router.post(
    '/verify',
    paymentLimiter,
    validateBody(verifyPaymentSchema),
    asyncHandler(async (req: Request, res) => {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
        req.body as VerifyPaymentInput;

      const order = await Order.findOne({
        razorpayOrderId: razorpay_order_id,
        userId: req.user?._id,
      });

      if (!order) {
        throw httpError(404, 'Payment order not found', 'ORDER_NOT_FOUND');
      }

      // Idempotency: if already paid, return success immediately
      if (order.status === 'paid') {
        const body: VerifyPaymentResponse = {
          success: true,
          status: 'paid',
          orderId: order._id.toHexString(),
          draftId: order.draftId.toHexString(),
        };
        res.json(body);
        return;
      }

      const isMock =
        env.NODE_ENV !== 'production' && order.razorpayOrderId.startsWith('order_mock_');

      const isSignatureValid =
        isMock ||
        verifyPaymentSignature({
          orderId: order.razorpayOrderId,
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
        });

      if (!isSignatureValid) {
        order.status = 'failed';
        await order.save();
        throw httpError(400, 'Invalid payment signature', 'BAD_SIGNATURE');
      }

      let method = 'online';
      if (!isMock && !env.RAZORPAY_KEY_ID.includes('placeholder')) {
        try {
          const rzp = getRazorpayClient();
          const payment = await rzp.payments.fetch(razorpay_payment_id);
          if (payment.order_id && payment.order_id !== order.razorpayOrderId) {
            throw httpError(400, 'Payment does not match order', 'ORDER_MISMATCH');
          }
          if (payment.method) method = payment.method;
        } catch {
          // If signature check passed, proceed
        }
      }

      order.status = 'paid';
      order.razorpayPaymentId = razorpay_payment_id;
      order.razorpaySignature = razorpay_signature;
      order.method = method;
      order.paidAt = new Date();
      await order.save();

      // Mark the draft as paid
      await Draft.updateOne({ _id: order.draftId }, { $set: { isPaid: true } });

      // Auto-publish to create the live invitation share link immediately
      let publishedUrl: string | undefined;
      let publishedHash: string | undefined;
      try {
        const pub = await publishDraftToInvitation(
          order.draftId.toHexString(),
          order.userId,
        );
        publishedUrl = pub.url;
        publishedHash = pub.hash;
      } catch {
        // If draft metadata needs fixing on /submit/<id>, payment is still recorded
      }

      if (publishedUrl && req.user?.email) {
        const draft = await Draft.findById(order.draftId).select('metadata.meta.title');
        await sendPaymentSuccessEmail({
          to: req.user.email,
          eventName: draft?.metadata?.meta?.title?.trim() || 'your event',
          url: publishedUrl,
        });
      }

      const body: VerifyPaymentResponse = {
        success: true,
        status: 'paid',
        orderId: order._id.toHexString(),
        draftId: order.draftId.toHexString(),
        url: publishedUrl,
        hash: publishedHash,
      };
      res.json(body);
    }),
  );

  // Status check for a draft
  router.get(
    '/status/:draftId',
    asyncHandler(async (req: Request, res) => {
      const { draftId } = req.params;
      if (!isValidObjectId(draftId)) {
        throw httpError(400, 'Invalid draft ID', 'INVALID_ID');
      }

      const draft = await Draft.findOne({ _id: draftId, userId: req.user?._id });
      if (!draft) {
        throw httpError(404, 'Draft not found', 'NOT_FOUND');
      }

      if (draft.isPaid) {
        const body: PaymentStatusResponse = { isPaid: true };
        res.json(body);
        return;
      }

      const paidOrder = await Order.findOne({
        draftId: draft._id,
        userId: req.user?._id,
        status: 'paid',
      });

      if (paidOrder) {
        await Draft.updateOne({ _id: draft._id }, { $set: { isPaid: true } });
        const body: PaymentStatusResponse = {
          isPaid: true,
          orderId: paidOrder._id.toHexString(),
          amount: paidOrder.amount,
          currency: paidOrder.currency,
          paidAt: paidOrder.paidAt?.toISOString(),
        };
        res.json(body);
        return;
      }

      const body: PaymentStatusResponse = { isPaid: false };
      res.json(body);
    }),
  );

  return router;
}
