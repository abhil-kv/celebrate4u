# Razorpay: Pay to Publish (Charil)

**The one rule of this document: a user gets the shareable link only after their payment has been confirmed by the server.**

Flow in one line: the user edits a template (free, private preview) -> clicks **Publish** -> pays with card or UPI through Razorpay -> the server confirms the payment -> only then is the public link created and shown.

This README is the complete, step-by-step guide: Razorpay dashboard setup, data model, backend code, frontend code, link gating, webhooks, edge cases, testing, go-live, and ready-to-paste prompts for your AI coding assistant. It assumes the stack from earlier steps: Next.js frontend served by an Express (Node) server, MongoDB with Mongoose, Zod schemas, the mail module from `POSTMARK_INTEGRATION_PROMPT.md` (or any provider behind the same `sendMail`), and the S3 image upload flow.

> Brand in code samples is **Charil**. Replace with your final name where needed.

---

## Table of contents

1. [How it works](#1-how-it-works)
2. [States and rules](#2-states-and-rules)
3. [Razorpay account setup (your to-do list)](#3-razorpay-account-setup-your-to-do-list)
4. [Environment variables](#4-environment-variables)
5. [Data models](#5-data-models)
6. [Backend implementation](#6-backend-implementation)
7. [Frontend implementation](#7-frontend-implementation)
8. [Making sure the link cannot leak before payment](#8-making-sure-the-link-cannot-leak-before-payment)
9. [Webhooks and reconciliation](#9-webhooks-and-reconciliation)
10. [Edge cases](#10-edge-cases)
11. [Testing](#11-testing)
12. [Security checklist](#12-security-checklist)
13. [Go-live checklist](#13-go-live-checklist)
14. [Prompts for your AI coding assistant](#14-prompts-for-your-ai-coding-assistant)
15. [Acceptance criteria and QA](#15-acceptance-criteria-and-qa)
16. [Sources and what to verify](#16-sources-and-what-to-verify)

---

## 1. How it works

```
 Editor (draft, free)                Server                       Razorpay
 --------------------                ------                       --------
 user edits template  ----save--->   Site{status: draft}
 user sees PRIVATE PREVIEW           (no hash, no public URL)
 clicks "Publish"
        |
        +--- POST /api/sites/:id/checkout --->  validate site, price from server
        |                                        create Razorpay order  ---------> orders.create
        |   <--- {keyId, orderId, amount} ----   save Order{created}
        |
 Razorpay Checkout opens (card / UPI / netbanking / wallet)  <----------------------> user pays
        |
        +--- POST /api/payments/verify {order_id, payment_id, signature} --->
        |                                        verify signature
        |                                        fetch payment from Razorpay ------> payments.fetch
        |                                        status captured + amount + order match?
        |                                        Order{paid}, Site{published}
        |                                        generate hash ONCE  -> public URL exists now
        |   <--- {status: "paid"} -------------
        |
 Share screen shows https://yourdomain/<hash>   (GET /api/sites/:id/share)

 In parallel (source of truth, covers closed tabs and slow UPI):
 Razorpay --- POST /webhooks/razorpay (order.paid / payment.captured) ---> same finalize function
```

Three independent paths all call the **same idempotent `finalizeOrder()`**: the browser's verify call, the webhook, and a scheduled reconciliation job. Whichever arrives first wins; the others are no-ops. That is how you stay correct when users close the tab, UPI is slow, or webhooks arrive twice.

---

## 2. States and rules

### Site states

| Status | Meaning | Hash / public URL | Who can see it |
|---|---|---|---|
| `draft` | User is editing | **None** | Owner only (private preview) |
| `pending_payment` | Checkout opened, not paid yet (optional marker) | **None** | Owner only |
| `published` | Payment confirmed | Created **once** | Anyone with the link |
| `suspended` | Refunded, charged back or removed | Kept, but returns "unavailable" | Nobody |

### Order states

`created` -> `paid` (or `failed` attempts are recorded but the order stays `created` so the user can retry) -> `refunded` (optional).

### Rules (these are the contract)

1. **The server decides the price.** The client never sends an amount.
2. **The hash is generated only inside `finalizeOrder()`**, after a captured payment has been confirmed. No other code path may create it.
3. **A paid order publishes exactly once.** Repeated calls change nothing.
4. **Every API response for an unpaid site has `shareUrl: null`** and no hash field.
5. **The public route only serves `published` sites.**
6. **Webhooks are the source of truth.** The browser callback is a fast path, not the authority.
7. **Edits after payment** are allowed and keep the same link (decide the policy in section 10).

---

## 3. Razorpay account setup (your to-do list)

Do these in the Razorpay Dashboard. The code can be built and tested with test keys before any of this is finished, except KYC.

- [ ] Create a Razorpay account and verify your email and mobile.
- [ ] Stay in **Test Mode** while developing. Generate **Test** API keys: Account & Settings -> API Keys. Copy **Key ID** and **Key Secret** (the secret is shown once; store it safely).
- [ ] Payment capture: use **auto-capture** (recommended by Razorpay). Deliver the product only after the payment is **captured**; uncaptured payments are auto-refunded.
- [ ] Enable the payment methods you want (cards, UPI, netbanking, wallets) in Dashboard settings.
- [ ] Create a webhook (see section 9). You can only create it when Razorpay can reach a public URL (a tunnel locally, your real domain later). Subscribe to `order.paid`, `payment.captured` and `payment.failed`. Set a **webhook secret** (a long random string you generate).
- [ ] Prepare for **activation (KYC)** to go live: business or individual details, bank account, and a website that shows the usual policy pages (Terms, Privacy, Refund/Cancellation, Contact). Requirements change, so check the Dashboard's activation checklist.
- [ ] If you use redirect mode on mobile (section 7.4), add your callback URL to the allowed list as the docs require.
- [ ] Decide your **price(s)** and what is included (validity period, number of edits, extras). Put prices in configuration, not in code.
- [ ] Decide your **refund policy** and publish it on your site.

---

## 4. Environment variables

```
# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=a-long-random-string-you-set-in-the-dashboard

# App
PUBLIC_BASE_URL=http://localhost:3000        # becomes https://yourdomain in production
PLAN_PRICE_PAISE=49900                       # example only: amount in paise (49900 = INR 499). Set your own.
PLAN_NAME=Standard
HASH_SECRET=another-long-random-string       # used to create the public link hash
```

- Keys starting `rzp_test_` are test keys; `rzp_live_` are live keys. Never mix them.
- `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and `HASH_SECRET` exist **only on the server**. Only the Key ID goes to the browser.
- Validate all of these at startup with Zod and refuse to boot if a live key is used with a non-https `PUBLIC_BASE_URL` in production.

---

## 5. Data models

```ts
// models/Site.ts (additions to your existing site/invitation model)
status:      "draft" | "pending_payment" | "published" | "suspended"   // default "draft"
hash:        { type: String, unique: true, sparse: true }               // set ONLY by publishSite()
publishedAt: Date
// keep: userId, eventType, templateNo, metadata, createdAt, updatedAt

// models/Order.ts
siteId:            ObjectId (index)
userId:            ObjectId (index)
razorpayOrderId:   { type: String, unique: true }
razorpayPaymentId: String                       // set when paid
amount:            Number                       // paise, from the server config
currency:          { type: String, default: "INR" }
status:            "created" | "paid" | "refunded"
method:            String                       // card, upi, netbanking, wallet (from Razorpay)
attempts:          [{ paymentId, status, errorCode, errorDescription, at }]
paidAt:            Date
createdAt:         Date

// models/WebhookEvent.ts   (for idempotency and debugging)
eventKey:    { type: String, unique: true }     // Razorpay event id header, or `${event}:${paymentId}`
type:        String
receivedAt:  Date
processedAt: Date
```

Indexes: `Order.razorpayOrderId` unique, `Site.hash` unique sparse, `Order {siteId, status}`.

---

## 6. Backend implementation

Install: `npm i razorpay zod express-rate-limit` (and keep your existing mail module).

### 6.1 Razorpay client

```ts
// backend/src/payments/razorpay.ts
import Razorpay from "razorpay";
import {
  validatePaymentVerification,
  validateWebhookSignature,
} from "razorpay/dist/utils/razorpay-utils";
import { env } from "../config";

export const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

export const verifyPaymentSignature = (orderId: string, paymentId: string, signature: string) =>
  validatePaymentVerification({ order_id: orderId, payment_id: paymentId }, signature, env.RAZORPAY_KEY_SECRET);

export const verifyWebhookSignature = (rawBody: string, signature: string) =>
  validateWebhookSignature(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET);
```

The signature check is HMAC-SHA256 (hex) of `order_id + "|" + payment_id` with the key secret. Always use the **order id you saved on your server**, never the one the browser sends.

### 6.2 Create the order (price comes from the server)

```ts
// backend/src/payments/routes.ts
router.post("/api/sites/:id/checkout", requireAuth, publishLimiter, async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, userId: req.user.id });
  if (!site) return res.status(404).json({ code: "SITE_NOT_FOUND" });
  if (site.status === "published") return res.status(409).json({ code: "ALREADY_PUBLISHED" });

  // Block publishing an incomplete or invalid site (reuse your shared Zod schema)
  const check = invitationSchema.safeParse(site.metadata);
  if (!check.success) return res.status(422).json({ code: "SITE_INCOMPLETE", issues: check.error.issues });

  const amount = Number(env.PLAN_PRICE_PAISE);

  // Reuse an open order for this site and price so the user can retry without creating clutter
  let order = await Order.findOne({ siteId: site.id, status: "created", amount });
  if (!order) {
    const rzp = await razorpay.orders.create({
      amount,                                   // paise, integer
      currency: "INR",
      receipt: `site_${site.id}`.slice(0, 40),  // max 40 chars
      notes: { siteId: String(site.id), userId: String(req.user.id) },
    });
    order = await Order.create({
      siteId: site.id, userId: req.user.id, razorpayOrderId: rzp.id,
      amount, currency: "INR", status: "created",
    });
  }
  if (site.status === "draft") { site.status = "pending_payment"; await site.save(); }

  res.json({
    keyId: env.RAZORPAY_KEY_ID,
    orderId: order.razorpayOrderId,
    amount: order.amount,
    currency: order.currency,
    name: "Charil",
    description: `${site.eventType} invitation website`,
    prefill: { name: req.user.name, email: req.user.email, contact: req.user.phone },
  });
});
```

### 6.3 The one function that publishes: `finalizeOrder`

```ts
// backend/src/payments/finalize.ts
import crypto from "node:crypto";

export async function finalizeOrder(razorpayOrderId: string, razorpayPaymentId: string) {
  const order = await Order.findOne({ razorpayOrderId });
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (order.status === "paid") return { status: "paid" as const, order };   // idempotent fast path

  // Ask Razorpay directly; never trust the browser or an unverified body.
  const payment = await razorpay.payments.fetch(razorpayPaymentId);
  if (payment.order_id !== order.razorpayOrderId) throw new Error("ORDER_MISMATCH");
  if (Number(payment.amount) !== order.amount || payment.currency !== order.currency) throw new Error("AMOUNT_MISMATCH");

  if (payment.status !== "captured") {
    // "authorized" or still processing: wait for the payment.captured / order.paid webhook
    return { status: "processing" as const, order };
  }

  // Atomically claim the transition created -> paid (only one caller can win)
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, status: { $ne: "paid" } },
    { $set: { status: "paid", razorpayPaymentId, method: payment.method, paidAt: new Date() } },
    { new: true },
  );
  if (!claimed) return { status: "paid" as const, order: await Order.findById(order._id) };

  await publishSite(claimed.siteId);
  return { status: "paid" as const, order: claimed };
}

// The ONLY place a hash is created
export async function publishSite(siteId: unknown) {
  const site = await Site.findById(siteId);
  if (!site || site.hash) return site;               // already published: do nothing
  const nonce = crypto.randomBytes(8).toString("hex");
  const hash = crypto
    .createHmac("sha256", env.HASH_SECRET)
    .update(`${site.id}:${nonce}`)
    .digest("base64url")
    .slice(0, 16);

  const published = await Site.findOneAndUpdate(
    { _id: site._id, hash: { $exists: false } },     // only if still unpublished
    { $set: { hash, status: "published", publishedAt: new Date() } },
    { new: true },
  );
  if (published) {
    // Non-blocking: tell the user the link is ready (uses your mail module)
    notifyPublished(published).catch((e) => logger.error({ err: e }, "publish email failed"));
  }
  return published ?? (await Site.findById(site._id));
}
```

Why this is safe:
- The atomic `findOneAndUpdate` on the order means two simultaneous callers cannot both mark it paid.
- The atomic `findOneAndUpdate` on the site (`hash` must not exist) means the hash cannot be created twice, even if `publishSite` is called repeatedly.
- If the server crashes **between** the two steps, the reconciliation job (section 9.3) finds a paid order whose site is not published and calls `publishSite` again.

### 6.4 Browser verify endpoint (fast path)

```ts
router.post("/api/payments/verify", requireAuth, async (req, res) => {
  const body = z.object({
    razorpay_order_id: z.string(),
    razorpay_payment_id: z.string(),
    razorpay_signature: z.string(),
  }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ code: "BAD_REQUEST" });

  const order = await Order.findOne({ razorpayOrderId: body.data.razorpay_order_id, userId: req.user.id });
  if (!order) return res.status(404).json({ code: "ORDER_NOT_FOUND" });

  const ok = verifyPaymentSignature(order.razorpayOrderId, body.data.razorpay_payment_id, body.data.razorpay_signature);
  if (!ok) return res.status(400).json({ code: "BAD_SIGNATURE" });

  try {
    const result = await finalizeOrder(order.razorpayOrderId, body.data.razorpay_payment_id);
    res.json({ status: result.status });              // "paid" or "processing"
  } catch (e) {
    logger.error({ err: e }, "finalize failed");
    res.status(202).json({ status: "processing" });   // the webhook or reconciliation will finish it
  }
});
```

### 6.5 Status and share endpoints (the gate)

```ts
router.get("/api/sites/:id/status", requireAuth, async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, userId: req.user.id }).select("status publishedAt");
  if (!site) return res.status(404).json({ code: "SITE_NOT_FOUND" });
  res.json({ status: site.status });                  // never include the hash here
});

router.get("/api/sites/:id/share", requireAuth, async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, userId: req.user.id });
  if (!site) return res.status(404).json({ code: "SITE_NOT_FOUND" });
  if (site.status !== "published" || !site.hash) {
    return res.status(402).json({ code: "PAYMENT_REQUIRED" });   // 402 = payment required
  }
  res.set("Cache-Control", "no-store");
  res.json({ url: `${env.PUBLIC_BASE_URL}/${site.hash}` });
});
```

### 6.6 Public page route

```ts
// serves the invitation to guests
app.get("/:hash", async (req, res, next) => {
  const site = await Site.findOne({ hash: req.params.hash, status: "published" });
  if (!site) return next();                            // 404 page; suspended sites also land here
  // render with your shared TemplateRenderer ...
});
```

---

## 7. Frontend implementation

### 7.1 User experience

1. In the editor, the top bar shows **Preview** and **Publish** (the share control is disabled with a lock and the text "Link available after payment").
2. **Preview** opens the private preview (owner-only, watermark, section 8).
3. **Publish** first runs a checklist (names, date, venue filled in, photos uploaded). If something is missing it says what.
4. Then a **Review and pay** modal shows the template name, what is included, the price, and a "Pay securely with Razorpay" button.
5. Razorpay Checkout opens. After success the modal changes to **"Payment received. Creating your link..."**, then to the **Share screen**.

### 7.2 Load Checkout and pay

```ts
// web/lib/pay.ts
declare global { interface Window { Razorpay: any } }

function loadCheckout(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay Checkout"));
    document.body.appendChild(s);
  });
}

export async function payAndPublish(
  siteId: string,
  ui: {
    setState: (s: "idle" | "opening" | "verifying" | "waiting" | "done" | "error") => void;
    setError: (m: string) => void;
  },
) {
  try {
    ui.setState("opening");
    await loadCheckout();
    const cfg = await api.post(`/api/sites/${siteId}/checkout`);   // 422 -> show missing fields

    const rzp = new window.Razorpay({
      key: cfg.keyId,
      order_id: cfg.orderId,
      amount: cfg.amount,
      currency: cfg.currency,
      name: cfg.name,
      description: cfg.description,
      prefill: cfg.prefill,
      theme: { color: "#F2685B" },
      handler: async (resp: {
        razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string;
      }) => {
        ui.setState("verifying");
        await api.post("/api/payments/verify", resp);
        ui.setState("waiting");
        const published = await pollUntilPublished(siteId);          // up to ~60 s
        ui.setState(published ? "done" : "waiting");
      },
      modal: { ondismiss: () => ui.setState("idle") },
    });

    rzp.on("payment.failed", (e: any) => {
      ui.setError(e?.error?.description ?? "Payment failed. You can try again.");
      ui.setState("error");
    });

    rzp.open();
  } catch (e: any) {
    ui.setError(e?.message ?? "Something went wrong. Please try again.");
    ui.setState("error");
  }
}

export async function pollUntilPublished(siteId: string, maxMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    const { status } = await api.get(`/api/sites/${siteId}/status`);
    if (status === "published") return true;
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;       // webhook or reconciliation will finish; show "we'll email you"
}
```

### 7.3 Screens and states

| State | What the user sees |
|---|---|
| `idle` | Publish button enabled |
| `opening` | Button spinner while Checkout loads and the order is created |
| Checkout open | Razorpay's own window |
| `verifying` / `waiting` | "Payment received. Creating your link..." (do not let them pay again) |
| `done` | **Share screen**: link, Copy, Share on WhatsApp, Open, QR code |
| `error` after failed payment | "Payment failed: <reason>. Try again." with a Retry button (same order is reused) |
| Closed Checkout without paying | Returns to idle; no charge |
| Waiting longer than a minute | "We're confirming your payment. We'll email your link as soon as it's ready." and the dashboard shows "Confirming payment" |

The **Share screen is rendered only from the `/share` response**. It never builds the link on the client.

### 7.4 Mobile and UPI apps

UPI intent can send the user to another app and back, and some in-app browsers (Instagram, Facebook Messenger and similar) don't support Checkout's iframe flow well. Razorpay's docs describe a **redirect mode** for these cases: set `callback_url` (it must be allowlisted) and `redirect: true`; after payment Razorpay **POSTs** the result to that URL.

```ts
// backend: handles the redirect-mode callback
router.post("/api/payments/callback", express.urlencoded({ extended: false }), async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
  if (!order || !razorpay_payment_id || !razorpay_signature) return res.redirect(303, "/pay/result?s=error");
  const ok = verifyPaymentSignature(order.razorpayOrderId, razorpay_payment_id, razorpay_signature);
  if (!ok) return res.redirect(303, "/pay/result?s=error");
  await finalizeOrder(order.razorpayOrderId, razorpay_payment_id).catch(() => {});
  res.redirect(303, `/pay/result?site=${order.siteId}`);
});
```

The `/pay/result` page needs the user to be logged in (cookie auth), then polls `/status` and shows the Share screen when published. Use redirect mode on mobile only if you see drop-offs; the default handler mode is simpler.

### 7.5 Dashboard

- Draft sites show **Preview**, **Edit** and **Publish and pay**.
- Published sites show the link, a copy button, edit, and the payment receipt (payment id, date, method, amount).
- A site with a paid order that is still being published shows "Confirming payment".

---

## 8. Making sure the link cannot leak before payment

Check every place a link or hash could appear:

| Place | Rule |
|---|---|
| Site JSON from any API | Use a `toClient(site)` serializer that removes `hash` unless `status === "published"` and the viewer is the owner |
| `/api/sites/:id/status` | Returns only `status` |
| `/api/sites/:id/share` | `402 PAYMENT_REQUIRED` unless published |
| Public route `/:hash` | Looks up by hash **and** `status: "published"` |
| Preview | A separate route `/preview/:siteId`, requires login and ownership, `Cache-Control: no-store`, `X-Robots-Tag: noindex`, visible **PREVIEW** watermark; it never uses the hash |
| Metadata stored in `localStorage` | Contains content only, never the hash or URL |
| Logs and error messages | Never print a hash or full link |
| Emails | The "live" email is sent only from `publishSite` |
| Hash generation | Only `publishSite`; add a test that greps the codebase for other `createHmac` calls on the hash secret |
| Images | Preview images are visible to the owner; if you want stronger protection, serve preview images through short-lived signed URLs |

Add an automated test: create a draft, call every endpoint a client could use, and assert that no response contains the hash or a URL of the form `PUBLIC_BASE_URL/<token>`.

---

## 9. Webhooks and reconciliation

### 9.1 Webhook endpoint

It needs the **raw request body** to check the signature. Mount it **before** `express.json()`.

```ts
// backend/src/server.ts  (order matters)
app.post(
  "/webhooks/razorpay",
  express.raw({ type: "application/json" }),
  razorpayWebhookHandler,
);
app.use(express.json());   // everything else
```

```ts
async function razorpayWebhookHandler(req: Request, res: Response) {
  const signature = req.get("x-razorpay-signature");
  const raw = (req.body as Buffer).toString("utf8");
  if (!signature || !verifyWebhookSignature(raw, signature)) return res.sendStatus(400);

  const event = JSON.parse(raw);
  const payment = event.payload?.payment?.entity;
  const eventKey = req.get("x-razorpay-event-id") ?? `${event.event}:${payment?.id ?? event.created_at}`;

  // Deduplicate: Razorpay may deliver the same event more than once
  try {
    await WebhookEvent.create({ eventKey, type: event.event, receivedAt: new Date() });
  } catch (e: any) {
    if (e.code === 11000) return res.sendStatus(200);   // already handled
    throw e;
  }

  try {
    switch (event.event) {
      case "order.paid":
      case "payment.captured":
        if (payment?.order_id && payment?.id) await finalizeOrder(payment.order_id, payment.id);
        break;
      case "payment.failed":
        if (payment?.order_id) {
          await Order.updateOne(
            { razorpayOrderId: payment.order_id },
            { $push: { attempts: {
              paymentId: payment.id, status: "failed",
              errorCode: payment.error_code, errorDescription: payment.error_description, at: new Date(),
            } } },
          );
        }
        break;
    }
    await WebhookEvent.updateOne({ eventKey }, { $set: { processedAt: new Date() } });
    res.sendStatus(200);
  } catch (e) {
    logger.error({ err: e, eventKey }, "webhook processing failed");
    await WebhookEvent.deleteOne({ eventKey });          // let Razorpay's retry run again
    res.sendStatus(500);
  }
}
```

Respond quickly (do heavy work, like emails, without blocking the response). A `payment.failed` event never cancels an order, because the user can retry the same order.

### 9.2 Setting up the webhook

- **Production:** Dashboard -> Webhooks -> add `https://yourdomain/webhooks/razorpay`, set the secret to `RAZORPAY_WEBHOOK_SECRET`, enable `order.paid`, `payment.captured`, `payment.failed`.
- **Local development:** Razorpay cannot call `localhost`. Either run a tunnel (for example `cloudflared tunnel --url http://localhost:3000` or `ngrok http 3000`) and use the tunnel URL for a **test-mode webhook**, or skip webhooks locally: the verify call and polling already complete the flow. Test the webhook path with the tunnel at least once before go-live.

### 9.3 Reconciliation job (safety net)

Run every 10 minutes (node-cron or your host's scheduler):

1. **Stuck paid orders:** find `Order {status:"paid"}` whose site is not `published`; call `publishSite`.
2. **Orders that may have been paid but missed:** find `Order {status:"created", createdAt < now-5min}` that have a payment attempt; call `razorpay.orders.fetchPayments(order.razorpayOrderId)` and, for any `captured` payment, call `finalizeOrder`.
3. **Cleanup:** sites stuck in `pending_payment` for more than 24 h return to `draft` (they have no hash, so nothing leaks).

---

## 10. Edge cases

| Situation | What happens |
|---|---|
| User closes the tab after paying | The webhook finalizes. The dashboard shows the link and an email arrives |
| UPI payment pending for a few minutes | `finalizeOrder` returns `processing`; the UI says "confirming"; `payment.captured` arrives later and publishes |
| Payment authorized but not captured | Not published; with auto-capture this resolves quickly, otherwise Razorpay auto-refunds uncaptured payments |
| Payment fails or is cancelled | Attempt is stored; user retries with the same order |
| Browser verify and webhook arrive together | The atomic order claim lets only one publish; the other returns "paid" |
| Same webhook delivered twice | `WebhookEvent` unique key ignores the duplicate |
| Tampered amount or order id | `finalizeOrder` compares the fetched payment with the stored order and throws |
| User edits the site after opening checkout | The order is for the site, not a snapshot; edits are fine before payment. If your price depends on content (extra pages), recompute and create a new order |
| Two browser tabs click Publish | The open `created` order is reused; only one payment can succeed per order |
| User pays twice (two orders) | The second finalize sees the site already published; flag the duplicate and refund it from the dashboard or with `razorpay.payments.refund(paymentId, ...)` (check the exact refund parameters in the API reference) |
| Refund or chargeback | Set `Order.status = "refunded"` and `Site.status = "suspended"`; the public route stops serving it. Decide your policy first |
| Editing after publish | Recommended: unlimited edits on the same link until the event date; the link and hash never change |
| Changing the template after publish | Allowed only if the template is in the same price tier; keep the same hash |
| Site expiry | Optional: add `expiresAt` (event date plus N days). Public route shows "This invitation has ended" |
| Taxes (GST) and invoices | Ask your accountant whether to show prices inclusive of GST and how to issue invoices; Razorpay sends its own payment receipt |
| Razorpay API outage | `checkout` returns 502 with "Payments are unavailable right now. Please try again shortly." No site state changes |

---

## 11. Testing

Use **Test Mode** keys only.

### Test payment methods (from Razorpay's docs)

- Cards (any future expiry, any CVV): Visa `4100 2800 0000 1007`, Mastercard `5500 6700 0000 1002`, RuPay `6527 6589 0000 1005`.
- UPI: `success@razorpay` succeeds, `failure@razorpay` fails.
- Netbanking and wallets show a mock page with Success and Failure buttons.

### Test cases

1. **Happy path (card):** edit, publish, pay, link appears; open the link in a private window and see the invitation.
2. **Happy path (UPI success):** same with `success@razorpay`.
3. **Failed payment:** `failure@razorpay`; no link, retry works, same order reused.
4. **Dismiss Checkout:** closing the window leaves the site draft or pending; no link.
5. **Tab closed after paying:** pay, close the tab immediately; with webhooks (tunnel) the site becomes published; without webhooks the reconciliation job (or the next dashboard poll) finishes it.
6. **Duplicate webhook:** replay the same webhook payload; the site and email happen once.
7. **Bad signature:** call `/api/payments/verify` with a wrong signature; 400, nothing published.
8. **Amount tamper:** unit-test `finalizeOrder` with a mocked payment of a different amount; it throws.
9. **Gate test:** for a draft site, every API and page response contains no hash, `/share` returns 402, and `/:someGuessedHash` returns 404.
10. **Concurrency:** call `finalizeOrder` 10 times in parallel; exactly one hash is created and one email sent.
11. **Preview:** preview shows the watermark, needs login, and is not reachable by another user.
12. **Reconciliation:** mark an order `paid` manually while the site is a draft; the job publishes it.

Write 1 to 3 and 9 as end-to-end tests (Playwright) against test mode, and 6 to 10 as unit and integration tests with a mocked `razorpay` client.

---

## 12. Security checklist

- [ ] `RAZORPAY_KEY_SECRET` and webhook secret only on the server; never in the frontend bundle, logs or git.
- [ ] Amount, currency and plan decided on the server; the client sends none.
- [ ] Signature verified with the stored order id and a constant-time comparison (the SDK helper does this).
- [ ] Payment re-fetched from Razorpay and checked: `captured`, same order id, same amount and currency.
- [ ] Webhook uses the raw body and verifies `X-Razorpay-Signature`; duplicates ignored.
- [ ] All payment routes require login except the webhook and the redirect callback; the callback verifies the signature itself.
- [ ] Rate limit `/checkout` and `/verify` (for example 10 per minute per user).
- [ ] CSP allows `https://checkout.razorpay.com` for scripts and frames and Razorpay's API for connections (check the CSP guidance in Razorpay's docs).
- [ ] HTTPS everywhere in production; secure, HttpOnly, SameSite cookies.
- [ ] No card data ever touches your server (Checkout handles it, which keeps you out of heavy PCI scope).
- [ ] Hash secret rotated only with a migration plan (existing links must not break).
- [ ] Logs redact tokens, keys, hashes and email addresses where possible.

---

## 13. Go-live checklist

- [ ] Razorpay account activated (KYC approved) and bank account linked.
- [ ] Live keys generated and set as production environment variables; test keys removed there.
- [ ] Live-mode webhook created with your production URL and a new secret; events `order.paid`, `payment.captured`, `payment.failed` enabled.
- [ ] Capture setting: auto-capture.
- [ ] Payment methods enabled in live mode.
- [ ] `PUBLIC_BASE_URL` is the real https domain; CSP and CORS updated.
- [ ] Terms, Privacy, Refund/Cancellation and Contact pages published and linked in the footer.
- [ ] Price, validity and edit policy are shown clearly on the pay screen.
- [ ] Mail provider live (domain authenticated) so the "your invitation is live" email arrives.
- [ ] One real low-value payment tested end to end with a real card and a real UPI app; check dashboard, webhook delivery log, email, link in a private window.
- [ ] Reconciliation job scheduled and monitored; alert on `finalizeOrder` errors and webhook failures.
- [ ] Refund procedure documented (who, how, what happens to the site).

---

## 14. Prompts for your AI coding assistant

Paste one at a time. Review and run tests between steps.

**Step 1: Foundations**
```
Read RAZORPAY_PAY_TO_PUBLISH_README.md sections 2, 4 and 5. In my repo (Express + TypeScript,
MongoDB/Mongoose, Zod): add the env vars to the Zod config with startup validation, add
Site.status (draft | pending_payment | published | suspended, default draft) and an optional unique
sparse Site.hash and publishedAt, create the Order and WebhookEvent models with the indexes described,
and write a toClient(site) serializer that never includes the hash unless the site is published and
the viewer is the owner. Migrate existing sites: any site that already has a hash becomes published.
Add tests. Show me a short plan before coding.
```

**Step 2: Razorpay client and order creation**
```
Implement section 6.1 and 6.2: backend/src/payments/razorpay.ts and POST /api/sites/:id/checkout.
Price comes only from PLAN_PRICE_PAISE. Validate the site with the existing shared Zod schema (422
SITE_INCOMPLETE with issues). Reuse an open created order for the same site and amount. Rate limit it.
Use the official `razorpay` package; read its types before using it. Add tests with a mocked client.
```

**Step 3: finalizeOrder and publishSite**
```
Implement section 6.3 exactly: an idempotent finalizeOrder(razorpayOrderId, razorpayPaymentId) that
re-fetches the payment from Razorpay, checks order id, amount, currency and status captured, atomically
claims created -> paid, and then calls publishSite. publishSite is the ONLY place the hash is created
(HMAC-SHA256 with HASH_SECRET plus a random nonce, only if the site has no hash). Send the
"your invitation is live" email through the existing mail module without blocking. Tests: 10 parallel
calls create exactly one hash and one email; amount mismatch throws; authorized-not-captured returns
processing.
```

**Step 4: Verify, status and share endpoints**
```
Implement sections 6.4 and 6.5: POST /api/payments/verify (signature check with the stored order id,
then finalizeOrder), GET /api/sites/:id/status (status only), GET /api/sites/:id/share (402
PAYMENT_REQUIRED unless published, Cache-Control no-store). Add the public route /:hash serving only
published sites. Add a test that walks every client-facing endpoint for a draft site and asserts no
response contains the hash or a public URL.
```

**Step 5: Webhook**
```
Implement section 9.1: POST /webhooks/razorpay mounted before express.json with express.raw, signature
verification via validateWebhookSignature, deduplication through WebhookEvent, handling for order.paid,
payment.captured and payment.failed. Confirm the exact signature and event-id header names from
Razorpay's webhook documentation before coding. Tests: bad signature 400, duplicate event ignored,
captured event publishes.
```

**Step 6: Reconciliation**
```
Implement section 9.3 as a node-cron job every 10 minutes with the three tasks described and structured
logging. Provide an npm script to run it once manually. Tests with fixtures.
```

**Step 7: Frontend: pay flow**
```
Implement section 7 in the Next.js app: a "Publish" button in the editor top bar with a pre-publish
checklist, a Review and pay modal, the payAndPublish function that loads Razorpay Checkout, the verify
call, polling /status, and the screens in the state table (error, retry, waiting, done). The Share
screen must render only from GET /api/sites/:id/share. The share control is disabled with a lock until
the site is published. Match the existing design system. Add component tests and a Playwright test for
the happy path in Razorpay test mode.
```

**Step 8: Preview and dashboard**
```
Implement the private preview route /preview/:siteId (login and ownership required, no-store, noindex,
visible PREVIEW watermark, never uses the hash) and update the dashboard per section 7.5: Preview, Edit,
Publish and pay for drafts; link, copy, edit and receipt for published sites; "Confirming payment" for
paid-but-not-published.
```

**Step 9: Mobile redirect mode (only if needed)**
```
Add the redirect-mode callback from section 7.4 (POST /api/payments/callback, urlencoded, signature
check, finalizeOrder, 303 to /pay/result) and the /pay/result page that polls status. Make it opt-in
through a config flag. Do not break the default handler flow.
```

**Step 10: Hardening and docs**
```
Go through sections 8, 10 and 12 and make a checklist PR: fix any leak of the hash, add missing tests
(especially the gate test, concurrency test and reconciliation test), add a docs/payments.md describing
the flow, env vars, how to run a webhook tunnel locally, and the go-live checklist from section 13.
```

---

## 15. Acceptance criteria and QA

1. A draft or pending site has **no hash** and no response in the system contains a public URL for it.
2. After a successful test payment (card and UPI), the Share screen shows the link, and the link opens the invitation in a private window.
3. If the payment fails or Checkout is closed, no link exists and the user can retry.
4. Paying, closing the tab and returning later still produces the link (webhook or reconciliation).
5. Replayed webhooks and parallel finalize calls create exactly one hash, one email and one `paid` transition.
6. A tampered signature, order id or amount never publishes.
7. Refunded orders suspend the public page.
8. Test-mode and live-mode keys are never mixed; secrets never appear in the browser bundle or logs.
9. The pay-to-publish flow passes the Playwright happy-path and failure tests on desktop and a mobile viewport.

---

## 16. Sources and what to verify

From Razorpay's official docs (Node.js integration and Standard Checkout best practices):

- [Razorpay: Node.js server integration steps](https://razorpay.com/docs/payments/server-integration/nodejs/integration-steps.md): `razorpay` package, `orders.create`, amounts in the smallest currency unit, Checkout options (`key`, `order_id`, `handler`, `callback_url`, `redirect`, `prefill`), signature verification formula and SDK helpers, webhook signature helper using the raw body, test cards and UPI test IDs, go-live steps.
- [Razorpay: Standard Checkout best practices](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/best-practices.md): capture must be configured, create orders server-side, signature verification is mandatory, check `captured` and `paid` before fulfilling, use webhooks (`payment.captured`, `payment.failed`, `order.paid`) to handle callback failures, use a callback URL for in-app browsers.
- [Razorpay: Standard Checkout overview](https://razorpay.com/docs/developer-tools/integrations/standard-checkout.md)

**Verify before relying on these (I could not confirm them from the pages I read):**

- The exact webhook header names (`X-Razorpay-Signature` and an event-id header) and the full webhook payload shapes.
- The refund API parameters and how refunds interact with the `refund.*` webhook events.
- Whether an `orders.fetchPayments` helper exists under that name in the current SDK.
- Activation (KYC) and website-policy requirements, fees and settlement times for your account type.
- The Content Security Policy values Razorpay recommends.
- GST and invoicing requirements for your business.

I also have not run this code against a Razorpay test account, so treat the snippets as a reviewed starting point and run the test plan in section 11 before launch.
