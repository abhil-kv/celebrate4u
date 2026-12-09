# Payment Gateway Integration: Cards + UPI (Razorpay)

Adds paid plans to the invitation platform: a user upgrades (per invitation or yearly), pays by **card or UPI** in a hosted checkout, and the backend unlocks premium features only after the payment is verified.

Stack assumed (from earlier steps): Next.js (App Router) UI served by Node/Express, MongoDB/Mongoose, JWT cookie auth with `requireAuth` / `requireVerified`, `HttpError(status, message, code)` + JSON error handler, reusable `ErrorModal`, Nodemailer mailer.

---

## Table of contents

1. [Which gateway and why](#1-which-gateway-and-why)
2. [What you will build](#2-what-you-will-build)
3. [Plans and entitlements (what users buy)](#3-plans-and-entitlements)
4. [What you configure (Razorpay account, keys, webhook, env)](#4-what-you-configure)
5. [Data model](#5-data-model)
6. [Backend implementation](#6-backend-implementation)
7. [Frontend (UI) implementation](#7-frontend-ui-implementation)
8. [UPI specifics](#8-upi-specifics)
9. [Webhooks, reconciliation, refunds](#9-webhooks-reconciliation-refunds)
10. [Receipts, GST and compliance (India)](#10-receipts-gst-and-compliance-india)
11. [Security checklist](#11-security-checklist)
12. [Testing](#12-testing)
13. [Go-live checklist](#13-go-live-checklist)
14. [Swapping or adding gateways later](#14-swapping-or-adding-gateways-later)
15. [Acceptance criteria](#15-acceptance-criteria)
16. [Paste-ready build prompt](#16-paste-ready-build-prompt)
17. [Sources](#17-sources)

---

## 1. Which gateway and why

### Recommendation: **Razorpay**
- One hosted checkout ("Standard Checkout") handles **cards, UPI, netbanking, wallets and EMI** (OTP and bank redirects included), so you never touch card data.
- Works in INR for Indian businesses with normal KYC, with an instant **test mode**.
- Simple server SDK (`razorpay` on npm), Orders API + signature verification + webhooks.

### Gateway comparison

| Gateway | Cards | UPI | Notes |
|---|---|---|---|
| **Razorpay** (recommended) | Yes | Yes | Standard Checkout supports both in one modal; plenty of Node/Next examples |
| **Stripe** | Yes | Not documented for India | Stripe accounts in India are **invite-only**: new Indian businesses cannot sign up directly and must request an invite ([Stripe support](https://support.stripe.com/questions/stripe-accounts-are-invite-only-in-india)). Its page does not mention UPI. Good later for *international* customers, not as your first gateway in India |
| Cashfree, PayU, PhonePe PG, Paytm PG, CCAvenue | Yes | Yes | Also viable Indian options. I did not verify their current pricing or onboarding; compare fees and KYC before choosing. Section 14 shows how to keep the code gateway-agnostic |

### Fees (Razorpay, per [Razorpay's pricing page](https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/), published Feb 2026 and updated Nov 2026)

| Method | Platform fee (before GST) |
|---|---|
| Domestic debit/credit cards | 2% |
| UPI | 2% (bank MDR on standard UPI is zero, but Razorpay's platform fee still applies) |
| Netbanking, wallets | 2% |
| International cards | 3% (optional chargeback protection adds 1%) |

- 18% GST is charged **on the fee**, not on the transaction (2% becomes about 2.36%).
- No setup or annual fee on the standard plan; fees apply to successful transactions only.
- Settlement is typically **T+2 business days** domestic.
- The page also mentions a **0% platform fee offer** for merchants activated on or after 1 July 2026, with conditions. **Check your own dashboard/contract at activation; rates and offers change.**

---

## 2. What you will build

### 2.1 End-to-end flow

```
Browser (Next.js)                  Express API                         Razorpay
     |                                  |                                 |
 1.  | User clicks "Upgrade"            |                                 |
     | POST /api/payments/orders        |                                 |
     |  {planCode, invitationId} ------>| load plan from DB (price is      |
     |                                  | NEVER taken from the client)     |
     |                                  | create Order(status=created)     |
     |                                  | orders.create(amount in paise) ->| Order  order_XXXX
     |<-- {razorpayOrderId, keyId,...} -| save providerOrderId             |
 2.  | open Razorpay Checkout modal     |                                  |
     |  (card / UPI / netbanking) ------------------------------------------>| user pays
 3.  |<-- {payment_id, order_id, signature}  (handler)  ---------------------|
     | POST /api/payments/verify ------>| HMAC-SHA256(order_id|payment_id)  |
     |                                  | fetch payment, check captured     |
     |                                  | finalizeOrder(): mark paid,       |
     |                                  |  grant entitlement, email receipt |
     |<-- {status:"paid"} --------------|                                  |
 4.  | /billing/result shows success;   |                                  |
     | polls status if still pending    |<--- webhook payment.captured ----| (source of truth)
     |                                  | verify signature (raw body),      |
     |                                  | dedupe, finalizeOrder() (idempotent)
```

Three independent ways an order can be completed; all call the same idempotent `finalizeOrder()`:
1. **Client verify** (fast path, user sees success immediately).
2. **Webhook** (reliable path: works even if the user closes the tab, loses network, or UPI confirms late).
3. **Reconciliation job** (safety net for missed webhooks).

### 2.2 Golden rules
1. **Price comes from your database**, never from the browser.
2. **Never trust the browser's "success"**: grant access only after signature verification **and** a captured payment (or a verified webhook).
3. **Everything is idempotent**: processing the same payment twice must grant one entitlement.
4. **Secrets stay on the server.** Only the public Key ID goes to the browser.
5. UPI payments can be **pending** for a while; the UI must handle "processing" without telling the user to pay again.

---

## 3. Plans and entitlements

Prices below are **placeholders**; set your own in the `Plan` collection (no code change needed).

| Plan code | Scope | What the user gets | Example price (ex-GST) |
|---|---|---|---|
| `free` | account | 1 active invitation, "Made with Invitely" watermark, basic features | ₹0 |
| `premium_invitation` | one invitation | No watermark, vanity URL, passcode protection, RSVP CSV export, analytics, valid 12 months | ₹499 |
| `pro_yearly` | account | Everything above for **all** invitations, unlimited active invitations, 12 months | ₹1,499 |

### Entitlement rules
- An **Entitlement** is created only when an Order becomes `paid` (unique on `orderId`, so it can never be granted twice).
- Premium checks live in one function: `hasFeature(userId, invitationId, feature)` (an active `pro_yearly` for the user **or** an active `premium_invitation` for that invitation).
- When an entitlement expires or is refunded, premium features switch off (watermark returns, vanity URL stays reserved for 30 days). Decide your policy and keep it in one place.
- Gate server-side: premium actions return **`402 PLAN_REQUIRED`** and the UI opens the upgrade modal (§7.6).

> Subscriptions/auto-renew (Razorpay Subscriptions, UPI AutoPay) are intentionally **out of scope for v1**: one-time yearly payments are simpler and avoid mandate/regulatory complexity. Add later if you need it.

---

## 4. What you configure

### 4.1 Razorpay account (you do this; ~15 minutes for test mode, KYC for live)
1. Sign up at razorpay.com. **Test mode works immediately** (no KYC) and is all you need to build and test everything.
2. **Dashboard → Account & Settings → API Keys → Generate Test Key.** Save `Key Id` (`rzp_test_...`) and `Key Secret` (shown once).
3. **Payment Methods:** make sure **Cards** and **UPI** are enabled (also Netbanking/Wallets if you want them). International cards need separate activation, if you want them.
4. **Payment capture:** turn **auto-capture ON** (Razorpay's docs recommend it; authorised-but-uncaptured payments are automatically refunded after a period).
5. **Webhooks:** Dashboard → Webhooks → Add. URL: `https://<your-domain>/api/webhooks/razorpay` (for local testing use a tunnel, §4.3). Set a strong **webhook secret** (different from the API key secret). Subscribe to: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed` (plus `refund.failed` if listed). Active events can be adjusted anytime.
6. **Branding:** upload your logo, brand colour, and set a support email/phone (shown inside checkout).
7. **Live mode (when ready):** complete KYC (business type, PAN, bank account for settlements, GST if registered) and provide a **website with Terms & Conditions, Privacy Policy, Refund/Cancellation Policy, Contact Us and visible pricing** (typically required for activation). Then generate **Live Keys** (`rzp_live_...`) and a separate live webhook.

### 4.2 Environment variables (add to the Zod env schema and `.env.example`)

| Variable | Example | Notes |
|---|---|---|
| `RAZORPAY_KEY_ID` | `rzp_test_xxxxxxxx` | Public key id; safe to send to the browser |
| `RAZORPAY_KEY_SECRET` | `********` | **Server only.** Never in Git or frontend |
| `RAZORPAY_WEBHOOK_SECRET` | `********` | The secret you typed when creating the webhook |
| `PAYMENT_CURRENCY` | `INR` | |
| `ORDER_EXPIRY_MINUTES` | `30` | Unpaid orders older than this are marked `expired` |
| `GST_PERCENT_DEFAULT` | `18` | Used by the seed plans; confirm with your CA |
| `APP_BASE_URL` | `https://yourdomain.com` | Already exists; used for redirects |

Use **test keys in dev/staging and live keys only in production**, with separate webhook secrets.

### 4.3 Receiving webhooks locally
Razorpay must reach your machine. Use a tunnel and put its URL in the **test-mode** webhook:
```bash
npx cloudflared tunnel --url http://localhost:3000     # or: ngrok http 3000
# then set webhook URL to  https://<random>.trycloudflare.com/api/webhooks/razorpay
```

### 4.4 Install
```bash
npm i razorpay -w apps/server
```
(No frontend package is needed: Checkout loads from Razorpay's CDN script.)

### 4.5 Helmet CSP additions (otherwise the checkout modal is blocked)
```ts
// server.ts: ADD to your existing directives (verify the exact list against Razorpay's current CSP docs)
"script-src":  [..., "https://checkout.razorpay.com"],
"frame-src":   [..., "https://api.razorpay.com", "https://checkout.razorpay.com"],
"connect-src": [..., "https://api.razorpay.com", "https://lumberjack.razorpay.com", "https://checkout.razorpay.com"],
"img-src":     [..., "https://*.razorpay.com", "data:"],
```
Also keep `Referrer-Policy: strict-origin-when-cross-origin` (needed by some banks) and do not block third-party frames on the billing pages with `X-Frame-Options` for the page itself (that header concerns *your* pages being framed, not Razorpay's iframe).

---

## 5. Data model

### 5.1 `Plan` (seeded; editable without deploys)
```ts
const PlanSchema = new Schema({
  code:        { type: String, required: true, unique: true },       // "premium_invitation"
  name:        { type: String, required: true },
  scope:       { type: String, enum: ["invitation", "account"], required: true },
  amountPaise: { type: Number, required: true, min: 0 },            // price BEFORE GST, in paise
  gstPercent:  { type: Number, default: 18 },
  durationDays:{ type: Number, required: true },                    // 365
  features:    [String],                                            // ["no_watermark","vanity_url","rsvp_export",...]
  active:      { type: Boolean, default: true },
  sort:        Number,
});
```

### 5.2 `Order` (our record of an attempt to buy a plan)
```ts
const OrderSchema = new Schema({
  userId:        { type: Types.ObjectId, ref: "User", required: true, index: true },
  planCode:      { type: String, required: true },
  invitationId:  { type: Types.ObjectId, ref: "Invitation" },       // for scope "invitation"
  currency:      { type: String, default: "INR" },
  baseAmountPaise: Number, discountPaise: { type: Number, default: 0 }, gstPaise: Number,
  amountPaise:   { type: Number, required: true },                  // TOTAL charged = base - discount + gst
  couponCode:    String,
  status:        { type: String, enum: ["created","paid","failed","expired","refunded","partially_refunded"], default: "created", index: true },
  provider:      { type: String, default: "razorpay" },
  providerOrderId:   { type: String, unique: true, sparse: true },
  providerPaymentId: String,
  method:        String,                                            // "upi" | "card" | "netbanking" | "wallet"
  failure:       { code: String, description: String, reason: String, at: Date },
  returnTo:      String,                                            // validated relative path
  invoiceNo:     String,
  expiresAt:     Date,
  paidAt:        Date,
}, { timestamps: true });
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: 1 });                     // for the reconcile job
```

### 5.3 `Entitlement`
```ts
const EntitlementSchema = new Schema({
  userId:       { type: Types.ObjectId, required: true, index: true },
  scope:        { type: String, enum: ["invitation", "account"], required: true },
  invitationId: { type: Types.ObjectId, index: true },
  planCode:     String,
  features:     [String],
  startsAt:     Date,
  expiresAt:    { type: Date, index: true },
  status:       { type: String, enum: ["active", "revoked", "expired"], default: "active" },
  orderId:      { type: Types.ObjectId, required: true, unique: true },   // UNIQUE => idempotent grant
}, { timestamps: true });
```

### 5.4 `WebhookEvent` (dedupe + audit)
```ts
const WebhookEventSchema = new Schema({
  eventId:    { type: String, required: true, unique: true },       // x-razorpay-event-id (fallback: sha256 of body)
  type:       String,
  receivedAt: { type: Date, default: Date.now },
});
WebhookEventSchema.index({ receivedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });  // keep 30 days
```

### 5.5 `Refund` and `Counter`
```ts
Refund  { orderId, providerRefundId (unique), amountPaise, status, reason, createdBy, createdAt }
Counter { _id: "invoice-2026-27", seq: Number }       // for invoice numbers (financial year resets)
```

---

## 6. Backend implementation

### 6.1 File layout
```
apps/server/src/
  lib/razorpay.ts
  lib/money.ts
  models/{Plan,Order,Entitlement,WebhookEvent,Refund,Counter}.ts
  services/pricing.ts
  services/payments.ts          createCheckoutOrder, finalizeOrder, markFailed, reconcile
  services/entitlements.ts      grantEntitlement, hasFeature, expireEntitlements
  api/payments.routes.ts        /plans, /orders, /verify, /callback, /orders/:id, /history
  api/webhooks.razorpay.ts
  api/admin.payments.routes.ts  refund
  jobs/reconcileOrders.ts
  middleware/requireFeature.ts
  scripts/seedPlans.ts
```

### 6.2 `lib/razorpay.ts`
```ts
import Razorpay from "razorpay";
import crypto from "crypto";
import { env } from "../env";

export const razorpay = new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET });

const safeEqual = (a: string, b: string) => {
  const A = Buffer.from(a, "utf8"), B = Buffer.from(b, "utf8");
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

/** Checkout success signature: HMAC_SHA256(order_id + "|" + payment_id, KEY_SECRET) */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC_SHA256(RAW request body, WEBHOOK_SECRET) in header x-razorpay-signature */
export function verifyWebhookSignature(rawBody: Buffer, signature: string) {
  const expected = crypto.createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
```

### 6.3 `services/pricing.ts` (all money in integer paise)
```ts
export type Coupon = { code: string; type: "percent" | "flat"; value: number };

export function computePrice(plan: { amountPaise: number; gstPercent: number }, coupon?: Coupon) {
  let discount = 0;
  if (coupon) discount = coupon.type === "percent"
    ? Math.round((plan.amountPaise * coupon.value) / 100)
    : Math.min(coupon.value, plan.amountPaise);
  const taxable = plan.amountPaise - discount;
  const gst = Math.round((taxable * plan.gstPercent) / 100);
  return { base: plan.amountPaise, discount, gst, total: taxable + gst };   // total is what Razorpay charges
}
// Razorpay minimum is 100 paise (₹1). A 100%-discount order (total 0) must skip the gateway and be
// granted directly (see createCheckoutOrder).
```

### 6.4 `services/payments.ts`
```ts
import { razorpay } from "../lib/razorpay";
import { HttpError } from "../lib/errors";
import { env } from "../env";
import { Plan } from "../models/Plan";
import { Order } from "../models/Order";
import { Invitation } from "../models/Invitation";
import { computePrice } from "./pricing";
import { grantEntitlement, findActiveEntitlement } from "./entitlements";
import { nextInvoiceNo } from "./invoice";
import { sendReceiptEmail } from "./receipts";
import { logger } from "../lib/logger";

const safeReturnTo = (p?: string) => (p && p.startsWith("/") && !p.startsWith("//") ? p.slice(0, 200) : "/dashboard");

export async function createCheckoutOrder(input: {
  user: { id: string; name: string; email: string };
  planCode: string; invitationId?: string; couponCode?: string; returnTo?: string;
}) {
  const plan = await Plan.findOne({ code: input.planCode, active: true });
  if (!plan || plan.amountPaise === 0) throw new HttpError(404, "Plan not found", "PLAN_NOT_FOUND");

  if (plan.scope === "invitation") {
    if (!input.invitationId) throw new HttpError(400, "Choose an invitation to upgrade", "INVITATION_REQUIRED");
    const inv = await Invitation.exists({ _id: input.invitationId, userId: input.user.id });   // ownership check
    if (!inv) throw new HttpError(404, "Invitation not found", "NOT_FOUND");
  }
  if (await findActiveEntitlement(input.user.id, plan, input.invitationId)) {
    throw new HttpError(409, "You already have this plan active.", "ALREADY_PURCHASED");
  }

  const coupon = input.couponCode ? await resolveCoupon(input.couponCode, input.user.id, plan.code) : undefined;  // throws COUPON_INVALID
  const price = computePrice(plan, coupon);

  // reuse a still-valid open order for the same purchase (user pressed Pay twice / reopened the modal)
  const open = await Order.findOne({
    userId: input.user.id, planCode: plan.code, invitationId: input.invitationId ?? null,
    status: "created", amountPaise: price.total, expiresAt: { $gt: new Date() },
  });
  if (open?.providerOrderId) return toCheckoutPayload(open, plan, input.user);

  const order = await Order.create({
    userId: input.user.id, planCode: plan.code, invitationId: input.invitationId,
    baseAmountPaise: price.base, discountPaise: price.discount, gstPaise: price.gst, amountPaise: price.total,
    couponCode: coupon?.code, returnTo: safeReturnTo(input.returnTo),
    expiresAt: new Date(Date.now() + env.ORDER_EXPIRY_MINUTES * 60_000),
  });

  if (price.total === 0) {                       // fully discounted: no gateway involved
    await markPaidWithoutGateway(order);
    return { free: true, orderId: String(order._id) };
  }

  const rp = await razorpay.orders.create({
    amount: price.total, currency: env.PAYMENT_CURRENCY,
    receipt: String(order._id),                  // max 40 chars: a Mongo id is 24
    notes: { orderId: String(order._id), userId: input.user.id, planCode: plan.code },
  });
  order.providerOrderId = rp.id;
  await order.save();
  return toCheckoutPayload(order, plan, input.user);
}

function toCheckoutPayload(order: any, plan: any, user: { name: string; email: string }) {
  return {
    orderId: String(order._id), razorpayOrderId: order.providerOrderId,
    keyId: env.RAZORPAY_KEY_ID,                  // public key id only
    amount: order.amountPaise, currency: order.currency,
    planName: plan.name, breakup: { base: order.baseAmountPaise, discount: order.discountPaise, gst: order.gstPaise, total: order.amountPaise },
    prefill: { name: user.name, email: user.email },
  };
}

/** The ONE place an order becomes "paid". Called by verify, webhook, callback and reconcile. Idempotent. */
export async function finalizeOrder(providerOrderId: string, p: { id: string; amount: number; currency: string; method?: string }) {
  const order = await Order.findOne({ providerOrderId });
  if (!order) throw new HttpError(404, "Order not found", "ORDER_NOT_FOUND");

  if (p.amount !== order.amountPaise || p.currency !== order.currency) {          // tamper / mismatch guard
    logger.error({ orderId: order._id, expected: order.amountPaise, got: p.amount }, "payment amount mismatch");
    throw new HttpError(409, "Payment amount mismatch", "AMOUNT_MISMATCH");
  }

  // atomic state change: only ONE caller can move the order to "paid"
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: { $in: ["created", "failed", "expired"] } },        // "expired" allowed: user paid at the last second
    { $set: { status: "paid", paidAt: new Date(), providerPaymentId: p.id, method: p.method, invoiceNo: await nextInvoiceNo() },
      $unset: { failure: 1 } },
    { new: true },
  );
  if (!updated) return { alreadyProcessed: true, order: await Order.findById(order._id) };

  await grantEntitlement(updated);               // unique(orderId) makes this safe even if it runs twice
  sendReceiptEmail(updated).catch((e) => logger.error({ e: e.message }, "receipt email failed"));
  return { alreadyProcessed: false, order: updated };
}

export async function markFailed(providerOrderId: string, err: { code?: string; description?: string; reason?: string }) {
  await Order.updateOne(
    { providerOrderId, status: "created" },        // never overwrite a paid order
    { $set: { failure: { code: err.code, description: err.description, reason: err.reason, at: new Date() } } },
  );
  // status stays "created": the user can retry on the SAME Razorpay order until it expires; the last failure is shown in the UI
}
```
> Why a failed attempt does not change the status: Razorpay allows several payment attempts on one order. The order is only truly "failed/expired" when `expiresAt` passes unpaid (handled by the reconcile job).

### 6.5 `services/entitlements.ts`
```ts
export async function grantEntitlement(order: any) {
  const plan = await Plan.findOne({ code: order.planCode });
  const now = new Date();
  await Entitlement.updateOne(
    { orderId: order._id },                                         // upsert on the unique key
    { $setOnInsert: {
        userId: order.userId, scope: plan.scope, invitationId: order.invitationId, planCode: plan.code,
        features: plan.features, startsAt: now, expiresAt: new Date(now.getTime() + plan.durationDays * 86400_000), status: "active",
    } },
    { upsert: true },
  );
}

export async function hasFeature(userId: string, invitationId: string | undefined, feature: string) {
  const now = new Date();
  return !!(await Entitlement.exists({
    userId, status: "active", expiresAt: { $gt: now }, features: feature,
    $or: [{ scope: "account" }, { scope: "invitation", invitationId }],
  }));
}
```

`middleware/requireFeature.ts`
```ts
export const requireFeature = (feature: string, getInvitationId: (req: any) => string | undefined): RequestHandler =>
  async (req, res, next) => {
    if (await hasFeature((req as any).user.id, getInvitationId(req), feature)) return next();
    res.status(402).json({ code: "PLAN_REQUIRED", message: "This feature needs a premium plan.", feature });
  };

// usage
router.put("/invitations/:id/vanity-slug", requireAuth, requireVerified, requireFeature("vanity_url", (r) => r.params.id), setSlug);
router.get("/invitations/:id/rsvps.csv",  requireAuth, requireFeature("rsvp_export", (r) => r.params.id), exportRsvps);
```
For the **watermark**, do not use middleware: compute `showWatermark = !hasFeature(owner, invitationId, "no_watermark")` when rendering the public page (`/i/<hash>`), and cache it with the invitation (revalidate the page tag when entitlements change: `revalidateTag("inv:<hash>")` after grant/expire/refund).

**Free-plan limit** (1 active invitation): in `POST /api/invitations`, if the user has no `account` entitlement and already has one published invitation without an invitation entitlement → `402 PLAN_REQUIRED` with `reason: "ACTIVE_LIMIT"`.

### 6.6 Routes: `api/payments.routes.ts`
```ts
import { Router } from "express";
import express from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/requireAuth";
import { requireVerified } from "../middleware/requireVerified";
import { validate } from "../middleware/validate";
import { razorpay, verifyCheckoutSignature } from "../lib/razorpay";

const router = Router();
const orderLimiter = rateLimit({ windowMs: 10 * 60_000, limit: 20, keyGenerator: (r) => (r as any).user?.id ?? r.ip });

/* Public plan list for the pricing page */
router.get("/plans", async (_req, res) => {
  const plans = await Plan.find({ active: true }).sort({ sort: 1 }).lean();
  res.json(plans.map((p) => ({ ...p, price: computePrice(p) })));
});

/* 1. create order */
const CreateOrderBody = z.object({
  planCode: z.string().min(1).max(50),
  invitationId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  couponCode: z.string().max(40).optional(),
  returnTo: z.string().max(200).optional(),
});
router.post("/orders", requireAuth, requireVerified, orderLimiter, validate(CreateOrderBody), async (req, res, next) => {
  try {
    const u = await User.findById((req as any).user.id).select("name email");
    res.status(201).json(await createCheckoutOrder({ user: { id: String(u!._id), name: u!.name, email: u!.email }, ...req.body }));
  } catch (e) { next(e); }
});

/* 2. client-side verification (fast path) */
const VerifyBody = z.object({
  razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string(),
});
router.post("/verify", requireAuth, validate(VerifyBody), async (req, res, next) => {
  try {
    const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = req.body;
    const order = await Order.findOne({ providerOrderId: oid, userId: (req as any).user.id });   // order must belong to the caller
    if (!order) throw new HttpError(404, "Order not found", "ORDER_NOT_FOUND");
    if (!verifyCheckoutSignature(oid, pid, sig)) throw new HttpError(400, "Payment signature is invalid", "SIGNATURE_INVALID");

    const payment = await razorpay.payments.fetch(pid);                       // double-check with the gateway
    if (payment.order_id !== oid) throw new HttpError(400, "Payment does not match order", "SIGNATURE_INVALID");
    if (payment.status !== "captured") {                                      // e.g. "authorized" for a moment: webhook will finish it
      return res.status(202).json({ status: "processing" });
    }
    const r = await finalizeOrder(oid, { id: payment.id, amount: Number(payment.amount), currency: payment.currency, method: payment.method });
    res.json({ status: "paid", order: toOrderDto(r.order) });
  } catch (e) { next(e); }
});

/* 3. redirect-mode callback (see §7.3). Razorpay POSTs a form here from ITS origin:
      no auth cookie is sent (SameSite) and no CSRF token exists, so this route is public + signature-checked. */
router.post("/callback", express.urlencoded({ extended: false }), async (req, res) => {
  const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = req.body ?? {};
  const order = oid ? await Order.findOne({ providerOrderId: String(oid) }) : null;
  if (!order) return res.redirect(303, `${env.APP_BASE_URL}/billing/result?error=not_found`);
  try {
    if (pid && sig && verifyCheckoutSignature(String(oid), String(pid), String(sig))) {
      const p = await razorpay.payments.fetch(String(pid));
      if (p.status === "captured") await finalizeOrder(String(oid), { id: p.id, amount: Number(p.amount), currency: p.currency, method: p.method });
    } else if (req.body["error[code]"]) {
      await markFailed(String(oid), { code: req.body["error[code]"], description: req.body["error[description]"], reason: req.body["error[reason]"] });
    }
  } catch (e) { logger.error({ e: (e as Error).message }, "callback finalize failed"); }
  res.redirect(303, `${env.APP_BASE_URL}/billing/result?order=${order._id}`);      // the page polls; the webhook is the safety net
});

/* 4. order status (polled by the result page) */
router.get("/orders/:id", requireAuth, async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: (req as any).user.id });
    if (!order) throw new HttpError(404, "Order not found", "NOT_FOUND");
    res.json(toOrderDto(order));
  } catch (e) { next(e); }
});

/* 5. billing history */
router.get("/history", requireAuth, async (req, res) => {
  const orders = await Order.find({ userId: (req as any).user.id, status: { $in: ["paid", "refunded", "partially_refunded"] } }).sort({ paidAt: -1 }).limit(100);
  res.json(orders.map(toOrderDto));
});

export default router;
```
`toOrderDto` returns `{ id, status, planCode, planName, amountPaise, breakup, method, paidAt, invoiceNo, failure?, returnTo }` (never the provider secrets).

### 6.7 Webhook: `api/webhooks.razorpay.ts`
```ts
import { Request, Response } from "express";
import crypto from "crypto";
import { verifyWebhookSignature } from "../lib/razorpay";

export async function razorpayWebhook(req: Request, res: Response) {
  const raw = req.body as Buffer;                                          // express.raw() => Buffer (see mounting below)
  const signature = req.header("x-razorpay-signature") ?? "";
  if (!Buffer.isBuffer(raw) || !verifyWebhookSignature(raw, signature)) {
    return res.status(400).json({ code: "BAD_SIGNATURE" });
  }

  const event = JSON.parse(raw.toString("utf8"));
  const eventId = req.header("x-razorpay-event-id") || crypto.createHash("sha256").update(raw).digest("hex");

  try { await WebhookEvent.create({ eventId, type: event.event }); }       // dedupe: Razorpay may deliver the same event more than once
  catch (e: any) { if (e.code === 11000) return res.status(200).json({ duplicate: true }); throw e; }

  try {
    const payment = event.payload?.payment?.entity;
    switch (event.event) {
      case "payment.captured":
      case "order.paid":
        if (payment) await finalizeOrder(payment.order_id, { id: payment.id, amount: Number(payment.amount), currency: payment.currency, method: payment.method });
        break;
      case "payment.failed":
        if (payment) await markFailed(payment.order_id, { code: payment.error_code, description: payment.error_description, reason: payment.error_reason });
        break;
      case "refund.processed":
        await handleRefundProcessed(event.payload.refund.entity);          // update Refund/Order, revoke entitlement on full refund
        break;
      default: break;                                                      // ignore events you did not subscribe to meaningfully
    }
    res.status(200).json({ ok: true });
  } catch (err) {
    await WebhookEvent.deleteOne({ eventId });                             // let Razorpay retry: a failed handler must not be "deduped"
    logger.error({ err: (err as Error).message, event: event.event }, "webhook handler failed");
    res.status(500).json({ code: "HANDLER_FAILED" });
  }
}
```

**Mounting order in `server.ts` is critical**: the webhook needs the **raw** body, so register it **before** `express.json()`, and exempt it (and `/api/payments/callback`) from CSRF and from auth:
```ts
app.post("/api/webhooks/razorpay", express.raw({ type: "application/json", limit: "1mb" }), razorpayWebhook);
app.use(express.json({ limit: "1mb" }));            // everything else
// CSRF middleware: skip ["/api/webhooks/razorpay", "/api/payments/callback"]
app.use("/api/payments", paymentsRouter);
```

### 6.8 Reconcile job: `jobs/reconcileOrders.ts` (runs every 5 minutes)
```ts
export async function reconcileOrders() {
  // 1. pending orders that might have been paid while the webhook/verify was missed
  const candidates = await Order.find({
    status: "created", providerOrderId: { $exists: true },
    createdAt: { $lt: new Date(Date.now() - 3 * 60_000), $gt: new Date(Date.now() - 24 * 3600_000) },
  }).limit(100);

  for (const o of candidates) {
    try {
      const list = await razorpay.orders.fetchPayments(o.providerOrderId!);
      const captured = list.items.find((p: any) => p.status === "captured");
      if (captured) await finalizeOrder(o.providerOrderId!, { id: captured.id, amount: Number(captured.amount), currency: captured.currency, method: captured.method });
      else if (o.expiresAt && o.expiresAt < new Date()) await Order.updateOne({ _id: o._id, status: "created" }, { $set: { status: "expired" } });
    } catch (e) { logger.error({ orderId: o._id, e: (e as Error).message }, "reconcile failed"); }
  }
  // 2. expire entitlements
  await Entitlement.updateMany({ status: "active", expiresAt: { $lt: new Date() } }, { $set: { status: "expired" } });
}
// schedule with node-cron "*/5 * * * *"; run it from ONE instance (or a worker) if you scale out
```

### 6.9 Seed plans: `scripts/seedPlans.ts`
```ts
await Plan.bulkWrite([
  { updateOne: { filter: { code: "premium_invitation" }, upsert: true, update: { $set: {
      code: "premium_invitation", name: "Premium Invitation", scope: "invitation", amountPaise: 49900, gstPercent: 18, durationDays: 365,
      features: ["no_watermark", "vanity_url", "passcode", "rsvp_export", "analytics"], sort: 1 } } } },
  { updateOne: { filter: { code: "pro_yearly" }, upsert: true, update: { $set: {
      code: "pro_yearly", name: "Pro (Yearly)", scope: "account", amountPaise: 149900, gstPercent: 18, durationDays: 365,
      features: ["no_watermark", "vanity_url", "passcode", "rsvp_export", "analytics", "unlimited_active"], sort: 2 } } } },
]);
```

---

## 7. Frontend (UI) implementation

### 7.1 Files
```
web/app/pricing/page.tsx                    public pricing page (plan cards)
web/app/billing/page.tsx                    billing history + invoices
web/app/billing/result/page.tsx             payment result (polls status)
web/components/billing/PlanCard.tsx
web/components/billing/CheckoutSummaryModal.tsx
web/components/billing/UpgradeModal.tsx     opened on 402 PLAN_REQUIRED
web/components/billing/PaymentErrorModal.tsx
web/lib/payments/loadRazorpay.ts
web/lib/payments/useCheckout.ts
web/lib/payments/messages.ts                gateway error -> friendly text
```

### 7.2 Load the Checkout script on demand: `loadRazorpay.ts`
```ts
declare global { interface Window { Razorpay: any } }

let loading: Promise<void> | null = null;
export function loadRazorpay(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("browser only"));
  if (window.Razorpay) return Promise.resolve();
  return (loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";               // always from Razorpay's CDN, never self-hosted
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { loading = null; reject(new Error("CHECKOUT_SCRIPT_BLOCKED")); };   // ad-blocker / offline
    document.body.appendChild(s);
  }));
}
```

### 7.3 `useCheckout.ts`: the payment flow
```ts
"use client";
import { useRouter } from "next/navigation";

type CreateOrderRes =
  | { free: true; orderId: string }
  | { orderId: string; razorpayOrderId: string; keyId: string; amount: number; currency: string; planName: string;
      prefill: { name: string; email: string } };

export function useCheckout() {
  const router = useRouter();

  return async function pay(args: { planCode: string; invitationId?: string; couponCode?: string; returnTo?: string },
                            ui: { onFailed: (err: GatewayError) => void; onCancelled: () => void }) {
    const o = await api.post<CreateOrderRes>("/payments/orders", args);            // may throw ALREADY_PURCHASED, COUPON_INVALID...
    if ("free" in o) return router.push(`/billing/result?order=${o.orderId}`);

    await loadRazorpay();                                                           // may throw CHECKOUT_SCRIPT_BLOCKED

    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    let lastError: GatewayError | null = null;

    const rzp = new window.Razorpay({
      key: o.keyId,
      order_id: o.razorpayOrderId,
      amount: o.amount,                       // must equal the order amount
      currency: o.currency,
      name: "Invitely",
      description: o.planName,
      image: "/icon-192.png",
      prefill: { name: o.prefill.name, email: o.prefill.email },                    // phone optional
      notes: { orderId: o.orderId },
      theme: { color: "#7C3AED" },
      retry: { enabled: true, max_count: 3 },
      modal: {
        confirm_close: true,                  // "Are you sure you want to cancel?"
        escape: false,
        ondismiss: () => (lastError ? ui.onFailed(lastError) : ui.onCancelled()),  // closed without paying
      },
      // Optional: show UPI first, then cards (check Razorpay's "customize checkout" docs for the exact schema)
      config: { display: {
        blocks: {
          upi:   { name: "Pay using UPI",  instruments: [{ method: "upi" }] },
          cards: { name: "Pay using Card", instruments: [{ method: "card" }] },
        },
        sequence: ["block.upi", "block.cards"],
        preferences: { show_default_blocks: true },                                 // keep netbanking/wallets under "Other"
      } },

      // Desktop: JS callback. Mobile: full-page redirect (more reliable when UPI apps / in-app browsers switch tabs)
      ...(isMobile
        ? { callback_url: `${location.origin}/api/payments/callback`, redirect: true }
        : { handler: (r: any) => {
              api.post("/payments/verify", r).catch(() => {});                      // best effort; webhook is the safety net
              router.push(`/billing/result?order=${o.orderId}`);
            } }),
    });

    rzp.on("payment.failed", (resp: any) => { lastError = resp.error; });           // fires per failed attempt; the user may retry inside the modal
    rzp.open();                                                                      // must run inside a user click handler
  };
}
```
Why two modes: on phones, UPI intent switches to the UPI app and back, and in-app browsers can drop JS callbacks. The redirect mode (`callback_url`) does a normal page navigation, and the **result page + webhook** decide the outcome. On desktop the `handler` is smoother.

### 7.4 Result page: `app/billing/result/page.tsx` (polls the status)
```tsx
"use client";
const FINAL = ["paid", "failed", "expired", "refunded"];

export default function ResultPage() {
  const orderId = useSearchParams().get("order");
  const [slow, setSlow] = useState(false);
  const started = useRef(Date.now());

  const { data: order, isError } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => api.get<OrderDto>(`/payments/orders/${orderId}`),
    enabled: !!orderId,
    refetchInterval: (q) => {
      const s = q.state.data?.status;
      if (s && FINAL.includes(s)) return false;
      if (Date.now() - started.current > 120_000) { setSlow(true); return false; }   // stop after 2 minutes
      return 2000;
    },
  });

  if (!orderId || isError) return <PaymentErrorModal kind="not_found" />;
  if (!order) return <Spinner label="Confirming your payment..." />;

  switch (order.status) {
    case "paid":    return <SuccessCard order={order} onContinue={() => router.replace(order.returnTo ?? "/dashboard")} />;
    case "failed":
    case "expired": return <PaymentErrorModal kind="failed" failure={order.failure} onRetry={() => router.push("/pricing")} />;
    default:        return slow
        ? <PaymentErrorModal kind="processing" />                      // §7.5: "still processing, do NOT pay again"
        : <Spinner label="Confirming your payment... Don't close this page." />;
  }
}
```
`SuccessCard`: green check, "Payment successful", plan name, amount, invoice number, "Continue" (to `returnTo`, e.g. back to the submit page) and "View receipt" (billing page). Fire `queryClient.invalidateQueries(["me"])` and `["entitlements"]` so the UI immediately shows premium.

### 7.5 Payment error modals (reuse `ErrorModal` from the email-verification guide)

| Situation | Title / message | Buttons |
|---|---|---|
| User closes checkout without paying | No modal; small toast "Payment cancelled. You haven't been charged." | n/a |
| **Payment failed** (declined card, wrong OTP, UPI declined/timeout) | **"Payment failed"**: "Your bank didn't complete this payment (reason). No money was taken, or it will be refunded automatically within 5 to 7 working days." | **Try again** · **Use another method** · Contact support |
| **Payment pending / still processing** (UPI awaiting confirmation) | **"We're confirming your payment"**: "This can take a few minutes. Please **don't pay again**. We'll email you as soon as it's confirmed and unlock your plan automatically." | **Go to dashboard** · Check status |
| Checkout script blocked/offline | "Couldn't open the payment window. Check your connection or disable ad-blockers for this site, then try again." | **Try again** |
| Order creation failed (`5xx`/network) | Generic error modal (`toAppError`) | Try again |
| `409 ALREADY_PURCHASED` | "You already have this plan." | Go to dashboard |
| `COUPON_INVALID` | Inline error under the coupon field (not a modal) | n/a |
| `SIGNATURE_INVALID` / `AMOUNT_MISMATCH` | "We couldn't verify this payment. If money was deducted, it will be refunded automatically. Please contact support with your order id: XXXX." | Contact support |
| Refunded | Billing row shows "Refunded"; plan features switched off | n/a |

`messages.ts` maps gateway error codes (`error.code`, `error.reason`, e.g. `BAD_REQUEST_ERROR` with reasons like `payment_failed`, `payment_cancelled`, `payment_timed_out`, `input_validation_failed`) to short human text; always show the gateway's `error.description` as the "reason" line when present, and never show raw JSON.

### 7.6 Upgrade gating and the checkout summary
- The `api` helper catches `402 PLAN_REQUIRED` globally and opens **`UpgradeModal`** (plan cards for the missing feature). After a successful payment the user returns to where they were (`returnTo`, e.g. `/submit/<draftId>`), and the blocked action can be retried.
- **`CheckoutSummaryModal`** shows before opening Razorpay: plan name, bullet features, price breakup (base, discount, GST, total), optional coupon field, accepted methods (UPI, Cards, Netbanking), "Secured by Razorpay", and a **Pay ₹X** button (disabled while the order is being created, to prevent double clicks).

```
┌──────────────────────────────────────────────┐
│ Premium Invitation                           │
│ ✔ No watermark  ✔ Custom link  ✔ RSVP export │
│ ──────────────────────────────────────────── │
│ Price                         ₹499.00        │
│ Coupon  [ WELCOME10 ] [Apply]  - ₹49.90      │
│ GST (18%)                       ₹80.82       │
│ Total                         ₹529.92        │
│                                              │
│ [        Pay ₹529.92  (UPI · Cards)       ]  │
│ 🔒 Secured by Razorpay · Valid 12 months     │
└──────────────────────────────────────────────┘
```
- **Pricing page** (`/pricing`): Free / Premium Invitation / Pro cards, "+ 18% GST" note, FAQ (refund policy, invoices, UPI/cards accepted). Logged-out users click a plan → `/register?next=/pricing`.
- **Billing page** (`/billing`): table of paid orders (date, plan, amount, method, status, invoice no., "Download invoice"), plus active entitlements with expiry dates.
- **Dashboard badges:** "Premium" chip on upgraded invitations; "Expires in N days" with a Renew button 30 days before expiry (and an email reminder).
- Next `middleware.ts`: `/pricing` public; `/billing/**` requires login. The result page works for the redirect-mode return (top-level GET keeps the `SameSite=Lax` cookie).

### 7.7 Accessibility and UX notes
- Pay button states: idle → creating order → "Opening secure payment..." (never double-submit).
- Don't hide the price breakup; show **inclusive total** prominently.
- Keep the user's editor state safe: drafts are server-saved, so redirects during payment never lose work.
- Test the whole flow at 360 px width and with a screen reader (the Razorpay modal is theirs; your summary/result screens are yours).

---

## 8. UPI specifics

- Razorpay Checkout presents the UPI options automatically (UPI app choice on phones, QR code on desktop, and entering a UPI ID, depending on what is enabled for your account and the device). Confirm the exact set in your dashboard/test mode.
- **UPI can be pending.** The user approves in their UPI app; the confirmation can arrive seconds to minutes later. This is why the result page polls and why the webhook is the source of truth.
- UPI transactions have **per-transaction limits** set by the payment network and banks. For high-value plans offer cards/netbanking as alternatives (the checkout does this by default).
- On mobile, prefer **redirect mode** (§7.3) so returning from the UPI app lands on your result page.
- Never ask the user to "pay again" while an order is pending. A second payment on the same order is blocked once the first succeeds; separate orders would double charge.
- Test UPI IDs in test mode (from Razorpay's docs): `success@razorpay` (succeeds), `failure@razorpay` (fails), `pending@razorpay` (stays pending, ideal for testing your pending UI and webhook flow).
- UPI AutoPay (recurring) is a separate Subscriptions product; not part of v1.

---

## 9. Webhooks, reconciliation, refunds

### 9.1 Webhook rules
- Verify the **signature over the raw body** (not re-serialized JSON).
- Respond `200` quickly (do slow work, like emails, asynchronously); respond `5xx` only when your handler genuinely failed so Razorpay retries (it retries failed deliveries for a limited period; check their docs for the schedule).
- Dedupe with `x-razorpay-event-id` (§6.7). Handlers must be idempotent anyway (`finalizeOrder`).
- Events can arrive **out of order** (e.g. `order.paid` before your `verify` call). `finalizeOrder` makes order irrelevant.
- Log event id and outcome; never log the signature header, secrets, or full card/UPI details.

### 9.2 Refunds
Admin-only endpoint (role check) that calls the gateway, then records it:
```ts
router.post("/admin/orders/:id/refund", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order?.providerPaymentId || order.status === "created") throw new HttpError(409, "Nothing to refund", "NOT_REFUNDABLE");
    const amount = req.body.amountPaise ?? order.amountPaise;                       // partial refunds allowed
    const rf = await razorpay.payments.refund(order.providerPaymentId, { amount, speed: "normal", notes: { reason: req.body.reason ?? "requested_by_customer", orderId: String(order._id) } });
    await Refund.create({ orderId: order._id, providerRefundId: rf.id, amountPaise: amount, status: rf.status, reason: req.body.reason, createdBy: (req as any).user.id });
    res.status(202).json({ refundId: rf.id, status: rf.status });
  } catch (e) { next(e); }
});
```
The `refund.processed` webhook then sets `Order.status = refunded | partially_refunded`, revokes the entitlement on a **full** refund, calls `revalidateTag` for the affected invitation pages, and emails the customer. Banks typically take several working days to credit the customer.

### 9.3 Failed payments and disputes
- Failed attempts: surface the gateway's reason, let the user retry on the same order until it expires (30 min by default).
- If a customer disputes a payment (chargeback), Razorpay notifies you; respond through the dashboard with your invoice and proof of service; revoke the entitlement if you lose.

---

## 10. Receipts, GST and compliance (India)

> This is general guidance, **not tax or legal advice**. Confirm GST, invoicing and data rules with your CA/lawyer.

- **Card data:** because Checkout is hosted by Razorpay, card numbers, CVV and UPI credentials never touch your servers, which keeps your PCI scope minimal. Never log or store them, and never build your own card form.
- **Invoice/receipt:** on `paid`, email a receipt (reuse the Nodemailer setup) with order id, plan, base amount, GST, total, payment method, date and invoice number. Generate a PDF on demand for `/billing` (e.g. with `pdfkit` or Puppeteer). Invoice numbers must be sequential per financial year (April to March); use the `Counter` collection with a key like `invoice-2026-27`.
- **GST:** software/online services are typically charged 18% GST, but registration thresholds, place-of-supply rules and the correct service classification are for your CA to confirm. Store `baseAmountPaise`, `gstPaise` and the customer's GSTIN (optional field on the checkout summary for B2B buyers) so invoices are correct.
- **Policies pages** (also needed for Razorpay activation): Terms, Privacy, **Refund & Cancellation** (state clearly when refunds are given, e.g. "within 7 days if the invitation was not published"), Contact. Link them from the pricing and checkout screens.
- **Data protection:** payments store only provider ids, amounts, method type and status (no card/UPI details). Mention payment processing by Razorpay in your Privacy Policy.
- **RBI rules** on card storage/recurring payments are handled by Razorpay's tokenization and mandates; another reason to avoid custom card handling.

---

## 11. Security checklist
- [ ] `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` only in server env/secret manager; never sent to the client or logged.
- [ ] **Amounts computed server-side** from `Plan`; `finalizeOrder` rejects any payment whose amount/currency differs from the order.
- [ ] Checkout signature verified with HMAC-SHA256 and **constant-time compare**; payment re-fetched from Razorpay and checked as `captured` before granting.
- [ ] Webhook: raw body, signature verified, deduped by event id, idempotent handlers.
- [ ] Orders belong to the caller (`userId` check) on verify/status; invitation ownership checked at order creation.
- [ ] `/api/payments/callback` and `/api/webhooks/razorpay` are public but signature-verified, excluded from CSRF, and never trust query/body fields without verification.
- [ ] `returnTo` is validated (relative path only) to prevent open redirects.
- [ ] Rate limits on order creation; coupon attempts limited; admin refund endpoint role-protected and audit-logged.
- [ ] CSP allows only Razorpay's script/frame/connect origins; checkout script loaded from `checkout.razorpay.com` only.
- [ ] HTTPS everywhere; separate test and live keys/webhooks; rotate keys if leaked.
- [ ] Entitlement grant is unique on `orderId`; premium checks happen **server-side** (UI gating is cosmetic).
- [ ] No card, UPI ID, CVV or OTP is ever stored or logged.

---

## 12. Testing

### 12.1 Manual (Razorpay **test mode**, no real money)
- Use `rzp_test_` keys. In Checkout, pay with Razorpay's **test cards** (see their "Test Cards" docs page) and **test UPI IDs**: `success@razorpay`, `failure@razorpay`, `pending@razorpay`. For OTP screens follow their test OTP rules (a 4-digit or 6 to 10-digit OTP succeeds; a 5-digit OTP starting with 1 fails).
- Scenarios: success by card; success by UPI; failed card then retry success on the same order; UPI pending then webhook confirms; close modal; open on a phone (redirect mode); expired order; coupon 100% off; double-click Pay; refund from the admin endpoint.

### 12.2 Unit tests (Vitest)
- `computePrice`: percent/flat coupons, GST rounding, zero total.
- `verifyCheckoutSignature` / `verifyWebhookSignature`: valid, wrong secret, tampered payload, length mismatch.
- `finalizeOrder`: paid once; **called twice concurrently (`Promise.all`) → one entitlement, second returns `alreadyProcessed`**; amount mismatch → rejected, nothing granted; a `failed`/`expired` order paid late still completes.
- `hasFeature`: account vs invitation scope, expired, revoked.
- `safeReturnTo`: `//evil.com`, `https://evil.com`, `/dashboard`.

### 12.3 Integration (Supertest; mock the Razorpay SDK)
- `POST /payments/orders`: unauthenticated 401; unverified email 403; other user's invitation 404; already purchased 409; client-supplied price ignored; reuses an open order.
- `POST /payments/verify`: bad signature 400; another user's order 404; payment not captured 202; success 200 and entitlement exists.
- **Webhook:** compute the real HMAC in the test using the test webhook secret: valid → 200 and order paid; invalid → 400; same event twice → second is `duplicate`; handler throws → 500 and the event is **not** left deduped.
- `callback`: form POST without cookies → 303 redirect to `/billing/result?order=...`; failure fields recorded.
- 402 gating: premium route without entitlement → `402 PLAN_REQUIRED`; with entitlement → 200.

### 12.4 E2E (Playwright)
The Razorpay modal is a third-party iframe and is brittle to automate. Recommended approach:
```ts
// 1. UI test with window.Razorpay stubbed: click "Pay" -> assert options (amount, order_id, prefill), then invoke
//    options.handler({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) with a signature
//    computed in the test using the TEST key secret -> expect redirect to /billing/result and "Payment successful"
// 2. API-level: create order, POST a correctly signed webhook payload -> GET /payments/orders/:id shows "paid",
//    GET the premium feature -> 200
// 3. Do one manual run per release in Razorpay test mode with the real modal (card + UPI).
```

---

## 13. Go-live checklist
- [ ] KYC approved; settlement bank account verified; Live mode activated.
- [ ] Live API keys + **live webhook** (URL, secret, events) configured; env vars set in production secret store.
- [ ] Auto-capture on; UPI and Cards enabled in live mode; international cards enabled if needed.
- [ ] Policy pages live (Terms, Privacy, Refund/Cancellation, Contact) and linked from checkout.
- [ ] CSP/headers verified in production (checkout opens; no console violations).
- [ ] Real-money smoke test with a small amount (UPI and card), then refund it; confirm webhook delivery in the Razorpay dashboard and your logs.
- [ ] Reconcile job scheduled on exactly one instance; alerting on webhook 5xx, amount mismatches and reconcile errors.
- [ ] Invoice numbering/GST details confirmed with your CA; receipt email tested in Gmail/Outlook.
- [ ] Support process for "paid but not activated" (look up by order id; the reconcile job normally fixes it within minutes).

---

## 14. Swapping or adding gateways later

Keep gateway-specific code behind a small interface so Cashfree/PhonePe/Stripe (e.g. for international buyers) can be added without touching orders, entitlements or UI:
```ts
interface PaymentProvider {
  name: "razorpay" | "cashfree" | "stripe";
  createOrder(i: { amountMinor: number; currency: string; receipt: string; notes: Record<string, string> }): Promise<{ providerOrderId: string; clientPayload: unknown }>;
  verifyClientCallback(p: unknown): boolean;
  verifyWebhook(raw: Buffer, headers: Record<string, string>): { ok: boolean; event?: NormalizedEvent };
  fetchPayment(id: string): Promise<{ id: string; orderId: string; amountMinor: number; currency: string; status: "captured" | "failed" | "pending"; method?: string }>;
  refund(paymentId: string, amountMinor?: number): Promise<{ id: string; status: string }>;
}
```
`finalizeOrder`, entitlements, `Order.provider`, the polling result page and the billing UI are already provider-neutral; only `lib/razorpay.ts`, the webhook adapter and the checkout hook are Razorpay-specific. Choose the provider per order (e.g. INR via Razorpay, foreign cards via Stripe).

---

## 15. Acceptance criteria
- [ ] Pricing page lists plans with GST shown; checkout summary shows the breakup and total.
- [ ] A verified user can pay with **card** and with **UPI** in Razorpay Checkout (test mode), on desktop (modal callback) and on mobile (redirect mode).
- [ ] Price is always computed on the server; tampering with the amount in the browser fails.
- [ ] After payment, the result page shows success, the plan unlocks immediately (watermark removed, vanity URL, RSVP export, etc.), and the user returns to where they started.
- [ ] Failed, cancelled and pending payments show the correct friendly modal/toast; pending UPI never tells the user to pay again and resolves automatically via webhook.
- [ ] Webhook is signature-verified, deduplicated and idempotent; paying/processing twice grants exactly one entitlement.
- [ ] Reconcile job completes orders whose webhook was missed and expires stale orders and entitlements.
- [ ] Billing page lists payments with invoice numbers; receipt email is sent; refunds (full/partial) update status and revoke premium on full refund.
- [ ] Premium endpoints return `402 PLAN_REQUIRED` without an entitlement and the UI opens the upgrade modal.
- [ ] Security checklist passes; unit, integration and e2e tests pass; no secrets or card data in logs.

---

## 16. Paste-ready build prompt

```
Integrate Razorpay (cards + UPI) per PAYMENTS_RAZORPAY_README.md.

Backend: add models Plan, Order, Entitlement, WebhookEvent, Refund, Counter; seed plans
(premium_invitation per invitation, pro_yearly per account; prices in paise, GST 18%); lib/razorpay
(orders client, constant-time checkout-signature and raw-body webhook-signature verification);
services pricing (server-side price + coupon + GST), payments (createCheckoutOrder, idempotent
finalizeOrder with amount/currency check and atomic status change, markFailed), entitlements
(grantEntitlement unique on orderId, hasFeature), receipts + sequential invoice numbers; routes
GET /api/payments/plans, POST /orders, POST /verify (verify signature + fetch payment + must be
captured), POST /callback (public form POST for mobile redirect mode, redirects with 303),
GET /orders/:id, GET /history; POST /api/webhooks/razorpay mounted BEFORE express.json with
express.raw, excluded from CSRF/auth, deduped by x-razorpay-event-id, handling payment.captured,
order.paid, payment.failed, refund.processed; admin refund endpoint; reconcile cron every 5 min
(fetchPayments for stuck orders, expire orders and entitlements); requireFeature middleware
returning 402 PLAN_REQUIRED and the free-plan active-invitation limit; watermark computed from
entitlements with revalidateTag on changes; Helmet CSP for checkout.razorpay.com / api.razorpay.com
/ lumberjack.razorpay.com; env vars and .env.example.

Frontend: loadRazorpay (CDN script on demand), useCheckout (handler on desktop, callback_url redirect
on mobile, UPI-first display blocks, ondismiss and payment.failed handling), PlanCard, pricing page,
CheckoutSummaryModal with price breakup and coupon, UpgradeModal opened by a global 402 handler,
/billing/result page that polls order status (stop after 2 min with a "still processing, do not
pay again" modal), PaymentErrorModal variants (failed, pending, script blocked, not found), billing
history page with invoice download, premium chips and expiry/renew prompts, returnTo handling.

Add unit tests (pricing, signatures, idempotent finalizeOrder, hasFeature), Supertest integration
tests (orders, verify, signed webhook, dedupe, callback, 402 gating) and a Playwright test with a
stubbed window.Razorpay. At the end list every Razorpay dashboard setting and env var I must configure
and a go-live checklist.
```

---

## 17. Sources
- Razorpay pricing explained: https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/
- Razorpay Standard Checkout integration docs: https://razorpay.com/docs/developer-tools/integrations/standard-checkout/
- Stripe accounts are invite-only in India: https://support.stripe.com/questions/stripe-accounts-are-invite-only-in-india

Fees, offers, CSP origins, event names and checkout option schemas are taken from public docs at the time of writing; **re-check them against Razorpay's current documentation when you implement and before going live.**
