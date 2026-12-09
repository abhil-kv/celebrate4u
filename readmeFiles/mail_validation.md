# Email Verification on Registration: Workflow & Implementation

Adds email-ownership verification to the existing Step 3 auth (Express + Mongoose + JWT in HTTP-only cookies + Next.js App Router).

**Flow in one line:** user registers → "Verify your email" modal → backend emails a time-limited single-use link → user clicks → app page calls the verify API with the token → account is verified → user lands on `/dashboard`.

**Failure cases get error modals (see [§8](#8-error-handling-and-error-modals)):**
- Registering with an email that already has an account shows **"Email already registered: A user with this email already exists."**
- Opening a link older than 24 hours shows **"Verification link expired"** with a one-click "Send a new verification email".
- Invalid or already-used links, network failures, rate limits and server errors each have their own clear modal.

---

## Table of contents

1. [Workflow](#1-workflow)
2. [Key design decisions](#2-key-design-decisions)
3. [Data model](#3-data-model)
4. [Environment and setup (what you configure)](#4-environment-and-setup-what-you-configure)
5. [Backend implementation](#5-backend-implementation)
6. [Frontend implementation](#6-frontend-implementation)
7. [Route protection and the verified gate](#7-route-protection-and-the-verified-gate)
8. [Error handling and error modals (email already exists, link expired, and more)](#8-error-handling-and-error-modals)
9. [Edge cases and states](#9-edge-cases-and-states)
10. [Security checklist](#10-security-checklist)
11. [Email deliverability](#11-email-deliverability)
12. [Testing](#12-testing)
13. [Acceptance criteria](#13-acceptance-criteria)
14. [Paste-ready build prompt](#14-paste-ready-build-prompt)

---

## 1. Workflow

### 1.1 Happy path

```
Browser (Next.js)                 Express API                         Mail provider        User's inbox
     |                                 |                                    |                    |
 1.  | POST /api/auth/register         |                                    |                    |
     |  {name,email,password} -------->| validate, hash password            |                    |
     |                                 | create User(emailVerified=false)   |                    |
     |                                 | create VerificationToken           |                    |
     |                                 |   (store SHA-256 of random token,  |                    |
     |                                 |    expiresAt = now + 24h)          |                    |
     |                                 | enqueue/send email ---------------->| deliver ---------->|
     |<-- 201 {user, emailSent:true} --| set session cookie (unverified)    |                    |
 2.  | show "Verify your email" modal  |                                    |                    |
     |  (shows address, Resend, Change email, "I've verified" auto-check)   |                    |
 3.  |                                 |                                    |   user opens mail  |
     |                                 |                                    |   clicks button -->|
 4.  | GET /verify-email?token=XXXX  (Next page, NOT the API)               |                    |
 5.  | page loads, reads token,        |                                    |                    |
     | POST /api/auth/verify-email     |                                    |                    |
     |  {token} ---------------------->| hash token, find record            |                    |
     |                                 | check: exists, not used, not expired                    |
     |                                 | set user.emailVerified=true        |                    |
     |                                 | mark token used (delete)           |                    |
     |<-- 200 {user} + Set-Cookie -----| issue/refresh session cookies      |                    |
 6.  | router.replace("/dashboard")    |                                    |                    |
```

### 1.2 Why the email link points at a Next page, not the API
Corporate mail gateways and some clients (Outlook Safe Links, Gmail previews, antivirus) **prefetch every link in an email with a GET request**. If the link hit a GET API that verifies on request, the scanner would consume the token before the user ever clicks. So:

- The email link is a **frontend page** `GET /verify-email?token=...` (safe, no side effects).
- That page then calls **`POST /api/auth/verify-email`** (state change happens only from real browser JS).

### 1.3 Alternate paths

| Situation | Behaviour |
|---|---|
| **Email already registered** | Register API returns `409 EMAIL_EXISTS`; the app shows the **"User with this email already exists" error modal** with Log in / Use a different email (§8.2) |
| **Link expired** | Verify API returns `410 TOKEN_EXPIRED`; the app shows the **"Verification link expired" error modal** with a one-click "Send a new link" (§8.3) |
| Link already used / invalid | **"Link not valid" error modal**; if the user is already verified, offer "Go to dashboard" (§8.4) |
| User clicks link on a different device/browser | Verify API issues a fresh session, so they land on `/dashboard` there too |
| User never verifies | Can log in but sees the verify gate; cannot create/publish invitations (see §7) |
| Typo in email | "Change email" in the modal (only while unverified) re-sends to the new address |
| Original tab still open on the modal | Detects verification (BroadcastChannel + light polling) and redirects automatically |

---

## 2. Key design decisions

| Decision | Choice | Why |
|---|---|---|
| Token | 32 random bytes (`crypto.randomBytes`), base64url | Unguessable; no JWT needed |
| Storage | Store **SHA-256 hash** of the token, never the token | DB leak cannot be used to verify accounts |
| Lifetime | **24 h** (env: `EMAIL_VERIFY_TTL_HOURS`) | Long enough for real inboxes; short enough to limit risk |
| Single use | Delete the token on success | Replay-proof |
| Latest wins | Issuing a new token invalidates older ones for that user | Avoids many live tokens |
| Verification request | `POST` from a Next page | Defeats link prefetchers |
| Session after verify | Verification **issues session cookies** | Satisfies "opens `/dashboard`" even on another device; clicking the link proves mailbox ownership |
| Session at register | Issue an **unverified** session | Lets the modal call `/api/me` and the resend endpoint authenticated |
| Gate | `emailVerified` flag; enforced by `requireVerified` on create/publish routes | Account exists immediately, but value actions require verification |
| Mail sending | Provider-agnostic `mailer` (Nodemailer SMTP: Mailpit locally, SES/Resend/SendGrid in prod) | Swap without code changes |
| Duplicate email | Register returns an **explicit** `409 EMAIL_EXISTS` and the UI shows an error modal | Clear feedback for the user. Trade-off: it reveals that an address is registered; mitigated by rate limiting on register (§10). Resend endpoints still always answer generically (`202`) |
| Expired token | Expired records are **kept for 7 days** (TTL grace) so the API can truthfully answer `TOKEN_EXPIRED` and offer a one-click resend | Without the grace period the DB would delete the record at expiry and the user would see a confusing "invalid" instead of "expired" |
| Existing users | One-time migration sets `emailVerified=true` | Don't lock out current accounts |
| Google sign-in (if added) | Created with `emailVerified=true` | Provider already verified it |

> **Trade-off to know:** because the verify link logs the user in, anyone who controls the mailbox can sign in as that new account. That is acceptable (they own the address, same as password-reset). If you prefer stricter behaviour, make verify only mark the flag and redirect to `/login` when no valid session exists. Section 6.4 shows the switch.

---

## 3. Data model

### 3.1 `User` (add fields)
```ts
emailVerified:   { type: Boolean, default: false, index: true },
emailVerifiedAt: { type: Date },
pendingEmail:    { type: String, lowercase: true, trim: true }, // for "change email" before verification
```
Normalise email: `lowercase().trim()`; unique index on `email` (already exists).

### 3.2 `EmailVerificationToken` (new collection)
```ts
import { Schema, model, Types } from "mongoose";

const EmailVerificationTokenSchema = new Schema({
  userId:    { type: Types.ObjectId, ref: "User", required: true, index: true },
  email:     { type: String, required: true },          // the address this token verifies
  tokenHash: { type: String, required: true, unique: true }, // sha256 hex
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});
// Keep the record 7 days AFTER it expires so an old link can still be recognised as "expired"
// (not "invalid") and offer a resend. MongoDB's TTL monitor then removes it automatically.
EmailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 7 * 24 * 3600 });
// NOTE: the TTL index is only a cleanup. Expiry is always checked in code (expiresAt < now).

export const EmailVerificationToken = model("EmailVerificationToken", EmailVerificationTokenSchema);
```
Keeping `email` on the token means a token issued for an old address cannot verify a changed address.

### 3.3 Optional send log (for rate-limiting + support)
Not required; rate limiting below uses `express-rate-limit` plus a per-user cooldown stored on the user (`lastVerificationSentAt`). Add `lastVerificationSentAt: Date` to `User`.

---

## 4. Environment and setup (what you configure)

### 4.1 Environment variables (add to the Zod env schema and `.env.example`)

| Variable | Example | Notes |
|---|---|---|
| `APP_BASE_URL` | `https://yourdomain.com` | Used to build the link; must be the public URL of the Next UI |
| `EMAIL_VERIFY_TTL_HOURS` | `24` | Token lifetime |
| `EMAIL_RESEND_COOLDOWN_SECONDS` | `60` | Min gap between sends per user |
| `EMAIL_RESEND_MAX_PER_HOUR` | `5` | Per user |
| `MAIL_FROM` | `Invitely <no-reply@yourdomain.com>` | Must be on a domain you control |
| `SMTP_HOST` | `smtp.example.com` (local: `mailpit`) | |
| `SMTP_PORT` | `587` (local: `1025`) | |
| `SMTP_USER` / `SMTP_PASS` | | Empty for Mailpit |
| `SMTP_SECURE` | `false` | `true` for port 465 |
| `APP_NAME` | `Invitely` | Shown in the email |

### 4.2 Local development: Mailpit (catches all email, no real sending)
Add to `docker-compose.yml`:
```yaml
  mailpit:
    image: axllent/mailpit:latest
    ports:
      - "1025:1025"   # SMTP
      - "8025:8025"   # web UI + API  -> http://localhost:8025
```
Local `.env`:
```
SMTP_HOST=mailpit
SMTP_PORT=1025
SMTP_SECURE=false
MAIL_FROM=Invitely <no-reply@localhost>
APP_BASE_URL=http://localhost:3000
```
Register in the app, open http://localhost:8025, and click the link in the captured mail.

### 4.3 Production mail provider (pick one)
- **Amazon SES** (cheap, you already use AWS): verify your domain, request production access (exit sandbox), create SMTP credentials; host `email-smtp.<region>.amazonaws.com`, port 587.
- **Resend / SendGrid / Postmark / Mailgun**: create an API key or SMTP credentials; verify the sending domain.
- Whichever you choose, **verify your domain and add SPF, DKIM and DMARC DNS records** (see §10), or verification emails will land in spam.

### 4.4 Install
```bash
npm i nodemailer mjml-or-handlebars -w apps/server   # use plain template strings if you prefer no extra dep
npm i -D @types/nodemailer -w apps/server
```
(The templates below are plain HTML strings, so no template library is required.)

---

## 5. Backend implementation

### 5.1 File layout
```
apps/server/src/
  lib/mailer.ts
  lib/emailTemplates.ts
  models/EmailVerificationToken.ts
  services/emailVerification.ts
  api/auth.routes.ts            (extend)
  middleware/requireVerified.ts
```

### 5.2 `lib/mailer.ts`
```ts
import nodemailer from "nodemailer";
import { env } from "../env";
import { logger } from "./logger";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
});

export async function sendMail(opts: { to: string; subject: string; html: string; text: string }) {
  try {
    await transporter.sendMail({ from: env.MAIL_FROM, ...opts });
  } catch (err) {
    // never log the email body (it contains the token); log only metadata
    logger.error({ err: (err as Error).message, to: opts.to, subject: opts.subject }, "mail send failed");
    throw err;
  }
}
```

### 5.3 `lib/emailTemplates.ts`
```ts
import { env } from "../env";

export function verificationEmail(name: string, link: string) {
  const hours = env.EMAIL_VERIFY_TTL_HOURS;
  const safeName = name.replace(/[<>&"]/g, "");        // escape basic HTML
  const subject = `Verify your email for ${env.APP_NAME}`;

  const text =
`Hi ${safeName},

Welcome to ${env.APP_NAME}! Please confirm your email address to activate your account:

${link}

This link expires in ${hours} hours and can be used once.
If you didn't create an account, you can safely ignore this email.`;

  const html = `<!doctype html><html><body style="margin:0;background:#f6f4fb;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px;">
      <tr><td style="font-size:22px;font-weight:700;color:#7C3AED;">${env.APP_NAME}</td></tr>
      <tr><td style="padding-top:16px;font-size:16px;color:#2B2D42;">Hi ${safeName},</td></tr>
      <tr><td style="padding-top:8px;font-size:15px;line-height:1.5;color:#2B2D42;">
        Welcome! Please confirm your email address to activate your account.</td></tr>
      <tr><td align="center" style="padding:24px 0;">
        <a href="${link}" style="background:#7C3AED;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:10px;font-weight:700;display:inline-block;">Verify email</a></td></tr>
      <tr><td style="font-size:13px;color:#6B6F85;line-height:1.5;">
        This link expires in ${hours} hours and works once.<br>
        Button not working? Paste this into your browser:<br>
        <span style="word-break:break-all;color:#7C3AED;">${link}</span></td></tr>
      <tr><td style="padding-top:20px;font-size:12px;color:#9A9DB0;">If you didn't create an account, ignore this email.</td></tr>
    </table>
  </td></tr></table></body></html>`;

  return { subject, html, text };
}
```

### 5.4 `services/emailVerification.ts`
```ts
import crypto from "crypto";
import { env } from "../env";
import { User } from "../models/User";
import { EmailVerificationToken } from "../models/EmailVerificationToken";
import { sendMail } from "../lib/mailer";
import { verificationEmail } from "../lib/emailTemplates";
import { HttpError } from "../lib/errors";

export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function issueAndSendVerification(user: { _id: any; name: string; email: string }) {
  const raw = crypto.randomBytes(32).toString("base64url");           // 43 chars, URL safe
  const expiresAt = new Date(Date.now() + env.EMAIL_VERIFY_TTL_HOURS * 3600_000);

  // latest wins: remove any older tokens for this user
  await EmailVerificationToken.deleteMany({ userId: user._id });
  await EmailVerificationToken.create({ userId: user._id, email: user.email, tokenHash: sha256(raw), expiresAt });
  await User.updateOne({ _id: user._id }, { $set: { lastVerificationSentAt: new Date() } });

  const link = `${env.APP_BASE_URL}/verify-email?token=${raw}`;
  await sendMail({ to: user.email, ...verificationEmail(user.name, link) });
}

/** "john.doe@gmail.com" -> "j*****e@gmail.com" (safe to show on the expired-link modal) */
export function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  const masked = local.length <= 2 ? local[0] + "*" : local[0] + "*".repeat(Math.min(local.length - 2, 6)) + local[local.length - 1];
  return `${masked}@${domain}`;
}

export type VerifyResult =
  | { ok: true; userId: string }
  | { ok: false; reason: "invalid" }
  | { ok: false; reason: "expired"; maskedEmail: string };

export async function consumeVerificationToken(rawToken: string): Promise<VerifyResult> {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(rawToken)) return { ok: false, reason: "invalid" };

  const rec = await EmailVerificationToken.findOne({ tokenHash: sha256(rawToken) });
  if (!rec) return { ok: false, reason: "invalid" };                  // never existed, already used, or removed after the 7-day grace
  if (rec.expiresAt.getTime() < Date.now()) {
    // DO NOT delete: keep it (TTL cleans up later) so the user can use "Send a new link" and so
    // repeated clicks keep saying "expired" instead of turning into "invalid"
    return { ok: false, reason: "expired", maskedEmail: maskEmail(rec.email) };
  }

  // the address must still match (user could have changed email since)
  const user = await User.findOneAndUpdate(
    { _id: rec.userId, email: rec.email },
    { $set: { emailVerified: true, emailVerifiedAt: new Date() }, $unset: { pendingEmail: 1 } },
    { new: true }
  );
  await EmailVerificationToken.deleteMany({ userId: rec.userId });     // single use + clear siblings
  if (!user) return { ok: false, reason: "invalid" };
  return { ok: true, userId: String(user._id) };
}
```

### 5.5 Routes: `api/auth.routes.ts` (additions)
```ts
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { issueAndSendVerification, consumeVerificationToken, maskEmail, sha256 } from "../services/emailVerification";
import { EmailVerificationToken } from "../models/EmailVerificationToken";

const verifyLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true });
const resendIpLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 20, standardHeaders: true });

/* ---- REGISTER (modify your existing handler) ---- */
router.post("/register", authLimiter, validate(RegisterBody), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalized = email.toLowerCase().trim();

    // 1) friendly pre-check
    if (await User.exists({ email: normalized })) {
      throw new HttpError(409, "A user with this email already exists.", "EMAIL_EXISTS");
    }

    // 2) race-condition safety: two simultaneous sign-ups both pass the pre-check; the unique
    //    index on User.email makes the second insert fail with Mongo error 11000 -> same response
    let user;
    try {
      user = await User.create({
        name, email: normalized, passwordHash: await bcrypt.hash(password, 12), emailVerified: false,
      });
    } catch (err: any) {
      if (err?.code === 11000) throw new HttpError(409, "A user with this email already exists.", "EMAIL_EXISTS");
      throw err;
    }

    // do not fail registration if mail is down: user can press "Resend"
    let emailSent = true;
    try { await issueAndSendVerification(user); } catch { emailSent = false; }

    setSessionCookies(res, user);                         // unverified session
    res.status(201).json({ user: publicUser(user), emailSent });
  } catch (e) { next(e); }
});
```
> **Duplicate-email behaviour (as requested):** the API answers `409` with `{ code: "EMAIL_EXISTS", message: "A user with this email already exists." }` and the frontend shows an **error modal** (§8.2). This does reveal that the address has an account; that is the usual trade-off for clear sign-up feedback, and it is limited by the register rate limiter (§10). (If you ever need the privacy-preserving alternative: always return 201 and email the existing owner "someone tried to register with your address".)

`HttpError` needs an optional third argument so the error handler can return a stable machine-readable `code` (the UI switches on `code`, never on the message text):
```ts
// lib/errors.ts
export class HttpError extends Error {
  constructor(public status: number, message: string, public code?: string, public extra?: Record<string, unknown>) { super(message); }
}

// middleware/errorHandler.ts  (response shape used by every endpoint in this README)
app.use((err: any, req, res, _next) => {
  const status = err.status ?? 500;
  res.status(status).json({
    code: err.code ?? (status >= 500 ? "SERVER_ERROR" : "REQUEST_FAILED"),
    message: status >= 500 ? "Something went wrong. Please try again." : err.message,
    ...(err.extra ?? {}),
  });
});
```

```ts
/* ---- VERIFY (public, no auth required) ---- */
const VerifyBody = z.object({ token: z.string().min(20).max(200) });

router.post("/verify-email", verifyLimiter, validate(VerifyBody), async (req, res, next) => {
  try {
    const result = await consumeVerificationToken(req.body.token);
    if (!result.ok) {
      if (result.reason === "expired") {
        return res.status(410).json({
          code: "TOKEN_EXPIRED",
          message: "This verification link has expired.",
          maskedEmail: result.maskedEmail,            // shown in the modal: "We'll send a new link to j*****e@gmail.com"
          validForHours: env.EMAIL_VERIFY_TTL_HOURS,
        });
      }
      return res.status(400).json({ code: "TOKEN_INVALID", message: "This verification link is not valid or was already used." });
    }
    const user = await User.findById(result.userId);
    if (!user) return res.status(400).json({ code: "TOKEN_INVALID", message: "This verification link is not valid or was already used." });

    setSessionCookies(res, user);                         // logs them in (section 2 trade-off)
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

/* ---- RESEND (auth required, because the modal is shown to a logged-in unverified user) ---- */
router.post("/resend-verification", requireAuth, resendIpLimiter, async (req, res, next) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user) throw new HttpError(401, "Unauthorized", "UNAUTHORIZED");
    if (user.emailVerified) return res.status(200).json({ alreadyVerified: true });

    const since = user.lastVerificationSentAt ? Date.now() - user.lastVerificationSentAt.getTime() : Infinity;
    const cooldownMs = env.EMAIL_RESEND_COOLDOWN_SECONDS * 1000;
    if (since < cooldownMs) {
      return res.status(429).json({ code: "COOLDOWN", retryAfterSeconds: Math.ceil((cooldownMs - since) / 1000) });
    }

    // hourly cap per user: count tokens created in the last hour (tokens are replaced, so track via a counter)
    await enforceHourlyCap(user._id, env.EMAIL_RESEND_MAX_PER_HOUR);   // implement with a small counter field or Redis

    await issueAndSendVerification(user);
    res.status(202).json({ sent: true, cooldownSeconds: env.EMAIL_RESEND_COOLDOWN_SECONDS });
  } catch (e) { next(e); }
});

/* ---- RESEND FROM AN EXPIRED LINK (public: the user may be logged out, e.g. clicked the link days later on another device) ----
   The (expired) token itself is the proof that the caller received that email, so no login is needed.
   The new link is always sent to the address stored with the token, never to an address the caller supplies. */
const ResendByTokenBody = z.object({ token: z.string().min(20).max(200) });
router.post("/resend-verification-by-token", resendIpLimiter, validate(ResendByTokenBody), async (req, res, next) => {
  try {
    const rec = await EmailVerificationToken.findOne({ tokenHash: sha256(req.body.token) });
    if (!rec) throw new HttpError(400, "This verification link is not valid.", "TOKEN_INVALID");

    const user = await User.findOne({ _id: rec.userId, email: rec.email });
    if (!user) throw new HttpError(400, "This verification link is not valid.", "TOKEN_INVALID");
    if (user.emailVerified) return res.status(200).json({ alreadyVerified: true });

    const since = user.lastVerificationSentAt ? Date.now() - user.lastVerificationSentAt.getTime() : Infinity;
    const cooldownMs = env.EMAIL_RESEND_COOLDOWN_SECONDS * 1000;
    if (since < cooldownMs) {
      throw new HttpError(429, "Please wait before requesting another email.", "COOLDOWN",
        { retryAfterSeconds: Math.ceil((cooldownMs - since) / 1000) });
    }
    await enforceHourlyCap(user._id, env.EMAIL_RESEND_MAX_PER_HOUR);

    await issueAndSendVerification(user);                 // replaces the expired token with a fresh one
    res.status(202).json({ sent: true, maskedEmail: maskEmail(user.email), cooldownSeconds: env.EMAIL_RESEND_COOLDOWN_SECONDS });
  } catch (e) { next(e); }
});

/* ---- CHANGE EMAIL (only while unverified) ---- */
const ChangeEmailBody = z.object({ email: z.string().email().max(254) });
router.post("/change-email", requireAuth, resendIpLimiter, validate(ChangeEmailBody), async (req, res, next) => {
  try {
    const user = await User.findById((req as any).user.id);
    if (!user) throw new HttpError(401, "Unauthorized");
    if (user.emailVerified) throw new HttpError(409, "Your email is already verified.", "ALREADY_VERIFIED");

    const newEmail = req.body.email.toLowerCase().trim();
    if (await User.exists({ email: newEmail, _id: { $ne: user._id } })) {
      throw new HttpError(409, "A user with this email already exists.", "EMAIL_EXISTS");   // same modal as registration
    }

    user.email = newEmail;
    await user.save();
    await issueAndSendVerification(user);                 // old tokens deleted inside; new one is bound to newEmail
    res.status(202).json({ sent: true, email: newEmail });
  } catch (e) { next(e); }
});

/* ---- ME (extend): must return emailVerified ---- */
// publicUser(user) => { id, name, email, emailVerified, plan }
```

`enforceHourlyCap` can be a simple Mongo counter (`verifyEmailSends: [{ at: Date }]` trimmed to the last hour) or Redis `INCR` with a 1-hour TTL if you already run Redis.

### 5.6 `middleware/requireVerified.ts`
```ts
import { RequestHandler } from "express";
import { User } from "../models/User";

export const requireVerified: RequestHandler = async (req, res, next) => {
  const u = await User.findById((req as any).user.id).select("emailVerified");
  if (!u?.emailVerified) return res.status(403).json({ code: "EMAIL_NOT_VERIFIED", message: "Please verify your email first" });
  next();
};
```
(If you put `emailVerified` in the JWT to avoid a DB hit, re-issue the cookie at verify time, which `setSessionCookies` already does; a stale unverified JWT should still fall back to a DB check.)

Apply it to value actions:
```ts
router.post("/api/drafts", requireAuth, requireVerified, createDraft);
router.post("/api/invitations", requireAuth, requireVerified, submitInvitation);
router.post("/api/uploads/presign", requireAuth, requireVerified, presign);
```
Leave `GET /api/me`, `GET /api/event-types`, and `resend/change-email` open to unverified users.

### 5.7 Migration for existing users
```ts
// scripts/migrate-verify-existing.ts: run once
await User.updateMany({ emailVerified: { $exists: false } }, { $set: { emailVerified: true, emailVerifiedAt: new Date() } });
```

---

## 6. Frontend implementation

### 6.1 File layout
```
web/app/(auth)/register/page.tsx          (extend: open modal on success)
web/app/verify-email/page.tsx             (token landing page; public)
web/components/auth/VerifyEmailModal.tsx
web/components/auth/ErrorModal.tsx             (reusable error dialog, see §8.1)
web/components/auth/EmailExistsModal.tsx       (duplicate email, see §8.2)
web/components/auth/LinkExpiredModal.tsx       (expired link, see §8.3)
web/components/auth/LinkInvalidModal.tsx       (invalid / used link, see §8.4)
web/lib/auth/errors.ts                         (maps API error codes to UI, see §8.1)
web/lib/auth/useVerifyStatus.ts
```

### 6.2 Registration → modal (`register/page.tsx`)
```tsx
"use client";
const [pendingEmail, setPendingEmail] = useState<string | null>(null);
const [existsEmail, setExistsEmail] = useState<string | null>(null);   // drives the "already exists" error modal
const [genericError, setGenericError] = useState<AppError | null>(null);

const onSubmit = async (values: RegisterValues) => {
  try {
    const res = await api.post<{ user: User; emailSent: boolean }>("/auth/register", values);
    queryClient.setQueryData(["me"], res.user);
    setPendingEmail(res.user.email);         // opens the "Verify your email" modal; stay on the page (no redirect yet)
    if (!res.emailSent) toast.error("We couldn't send the email. Tap Resend.");
  } catch (e: any) {
    switch (e.data?.code) {
      case "EMAIL_EXISTS":                   // 409 -> error modal "A user with this email already exists"
        setExistsEmail(values.email);
        setError("email", { message: "This email is already registered" });   // also mark the field red
        break;
      case "VALIDATION_ERROR":               // 400/422 -> show field errors from e.data.fields on the form
        applyFieldErrors(e.data.fields, setError);
        break;
      default:                               // network, 429, 5xx -> generic error modal (see §8.5)
        setGenericError(toAppError(e));
    }
  }
};

return (<>
  {/* ...form... */}
  {pendingEmail && <VerifyEmailModal email={pendingEmail} onEmailChanged={setPendingEmail} />}
  {existsEmail && (
    <EmailExistsModal
      email={existsEmail}
      onUseDifferent={() => { setExistsEmail(null); setFocus("email"); }}   // closes modal, focus + select the email input
    />
  )}
  {genericError && <ErrorModal {...genericError} onClose={() => setGenericError(null)} />}
</>);
```
> The modal is **not dismissible** by clicking outside (the user must verify, resend, or log out), but include a "Log out" link so they are never trapped.

### 6.3 `VerifyEmailModal.tsx`
```tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function VerifyEmailModal({ email, onEmailChanged }: { email: string; onEmailChanged: (e: string) => void }) {
  const router = useRouter();
  const [cooldown, setCooldown] = useState(60);       // starts at 60 s after register
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  // countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // detect verification done in ANOTHER tab/device
  useEffect(() => {
    const bc = "BroadcastChannel" in window ? new BroadcastChannel("email-verified") : null;
    bc && (bc.onmessage = () => router.replace("/dashboard"));
    const poll = setInterval(async () => {                       // light polling every 5 s, only while visible
      if (document.visibilityState !== "visible") return;
      const me = await api.get<{ user: { emailVerified: boolean } }>("/me").catch(() => null);
      if (me?.user.emailVerified) router.replace("/dashboard");
    }, 5000);
    return () => { bc?.close(); clearInterval(poll); };
  }, [router]);

  const resend = async () => {
    setBusy(true);
    try { await api.post("/auth/resend-verification"); setCooldown(60); toast.success("Email sent"); }
    catch (e: any) { if (e.status === 429) setCooldown(e.data?.retryAfterSeconds ?? 60); else toast.error("Couldn't send. Try again."); }
    finally { setBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ve-title" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl">
        <div aria-hidden className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-violet-100 text-2xl">✉️</div>
        <h2 id="ve-title" className="text-xl font-bold">Verify your email</h2>
        <p className="mt-2 text-sm text-neutral-600">
          We sent a verification link to <strong className="break-all">{email}</strong>. Click the link in that email to activate your account. It expires in 24 hours.
        </p>

        <button onClick={resend} disabled={busy || cooldown > 0} className="mt-5 w-full rounded-lg bg-violet-600 py-2.5 font-semibold text-white disabled:opacity-50">
          {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend email"}
        </button>

        <div className="mt-3 flex justify-between text-sm">
          <button onClick={() => setEditing(true)} className="text-violet-700 underline">Wrong email?</button>
          <button onClick={logout} className="text-neutral-500 underline">Log out</button>
        </div>
        <p className="mt-4 text-xs text-neutral-500">Can't find it? Check your spam or promotions folder.</p>
        <span aria-live="polite" className="sr-only">{cooldown === 0 ? "You can resend the email now" : ""}</span>
      </div>
      {editing && <ChangeEmailForm onDone={(e) => { onEmailChanged(e); setEditing(false); setCooldown(60); }} onCancel={() => setEditing(false)} />}
    </div>
  );
}
```

### 6.4 Token landing page `app/verify-email/page.tsx`
```tsx
"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type State =
  | { kind: "verifying" }
  | { kind: "success" }
  | { kind: "expired"; maskedEmail?: string }
  | { kind: "invalid" }
  | { kind: "error"; app: AppError };

function VerifyInner() {
  const token = useSearchParams().get("token");
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "verifying" });
  const tokenRef = useRef<string | null>(null);    // keep the token in memory: needed by "Send a new link" after we clean the URL
  const ran = useRef(false);                       // React strict mode runs effects twice in dev: guard so the token is consumed once

  const verify = (t: string) =>
    api.post<{ user: User }>("/auth/verify-email", { token: t })
      .then((res) => {
        queryClient.setQueryData(["me"], res.user);
        try { new BroadcastChannel("email-verified").postMessage("done"); } catch {}
        setState({ kind: "success" });
        setTimeout(() => router.replace("/dashboard"), 1200);   // brief success message, then dashboard
      })
      .catch((e) => {
        const code = e.data?.code;
        if (code === "TOKEN_EXPIRED") setState({ kind: "expired", maskedEmail: e.data?.maskedEmail });   // 410
        else if (code === "TOKEN_INVALID") setState({ kind: "invalid" });                                  // 400
        else setState({ kind: "error", app: toAppError(e) });                                              // network / 429 / 5xx
      });

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!token) { setState({ kind: "invalid" }); return; }
    tokenRef.current = token;
    window.history.replaceState(null, "", "/verify-email");     // remove the token from the address bar/history immediately
    verify(token);
  }, [token]);

  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-50 p-4">
      {state.kind === "verifying" && <Spinner label="Verifying your email..." />}
      {state.kind === "success"   && <SuccessCard onGo={() => router.replace("/dashboard")} />}   {/* "Email verified! Taking you to your dashboard..." */}
      {state.kind === "expired"   && <LinkExpiredModal token={tokenRef.current!} maskedEmail={state.maskedEmail} />}   {/* §8.3 */}
      {state.kind === "invalid"   && <LinkInvalidModal />}                                                              {/* §8.4 */}
      {state.kind === "error"     && <ErrorModal {...state.app} onRetry={() => { setState({ kind: "verifying" }); verify(tokenRef.current!); }} />}
    </main>
  );
}

export default function Page() { return <Suspense fallback={null}><VerifyInner /></Suspense>; }
```
Result by API outcome (full copy, buttons and behaviour in §8):

| API result | UI shown on `/verify-email` |
|---|---|
| `200` | Success card, then redirect to `/dashboard` |
| `410 TOKEN_EXPIRED` | **"Verification link expired" error modal** + **Send a new link** |
| `400 TOKEN_INVALID` | **"This link isn't valid" error modal** (used, replaced by a newer email, or tampered) |
| network / `429` / `5xx` | Generic error modal with **Try again** (retrying the same POST is safe) |

To switch to the stricter behaviour from §2 (don't auto-login), have the API return `{ verified: true }` without setting cookies and, on success, `router.replace(isLoggedIn ? "/dashboard" : "/login?verified=1")`.

### 6.5 Next middleware
Add `/verify-email` to the public (unauthenticated) allow-list in `middleware.ts`, otherwise a logged-out user who clicks the email link is bounced to `/login` and loses the token.

```ts
const PUBLIC = ["/", "/login", "/register", "/verify-email", "/i/"];   // /i/ is the public invitation page
```

---

## 7. Route protection and the verified gate

| Area | Unverified user | Verified user |
|---|---|---|
| `/login`, `/register`, `/verify-email` | allowed | allowed (redirect to dashboard) |
| `/dashboard` | allowed, shows a top **banner**: "Verify your email to create invitations" + Resend | normal |
| `/create`, `/editor`, `/submit` | redirect to `/dashboard?verify=1` (modal re-opens) | allowed |
| `POST /api/drafts`, `/invitations`, `/uploads/presign` | `403 EMAIL_NOT_VERIFIED` | allowed |
| Public invitation pages `/i/<hash>` | n/a | public |

Frontend: a `useRequireVerified()` hook reads `me.emailVerified`; when `false` it opens the same `VerifyEmailModal` (reused). The `api` helper should globally catch `403 EMAIL_NOT_VERIFIED` and open the modal.

> **Login while unverified:** allow login (so the user can resend or change email) but land them on `/dashboard` with the modal/banner, instead of blocking login with an error.

---

## 8. Error handling and error modals

Every failure in this flow shows a clear **error modal** (not just a toast or a red line) with a plain-language message and a way forward. The UI switches on the API's stable `code`, never on message text.

### 8.1 Error catalogue

| Where | Trigger | HTTP + `code` | What the user sees | Buttons |
|---|---|---|---|---|
| Register | Email already has an account | `409 EMAIL_EXISTS` | **Error modal: "Email already registered"**, text "A user with this email already exists." (§8.2). The email field is also marked red | **Log in** · **Use a different email** |
| Register | Two sign-ups race for the same email | `409 EMAIL_EXISTS` (from Mongo duplicate-key `11000`) | Same modal as above | same |
| Register | Invalid input (bad email, weak password) | `400 VALIDATION_ERROR` + `fields` | Inline field errors | n/a |
| Register | Too many attempts | `429 RATE_LIMITED` | Generic error modal (§8.5): "Too many attempts. Try again in N minutes." | Close |
| Register | Mail provider down | `201` with `emailSent:false` | Verify modal opens + toast "We couldn't send the email" | **Resend email** |
| Verify page | **Link expired** | `410 TOKEN_EXPIRED` + `maskedEmail` | **Error modal: "Verification link expired"** (§8.3) | **Send a new verification email** · Go to login |
| Verify page | Link invalid, already used, replaced by a newer email, or tampered | `400 TOKEN_INVALID` | **Error modal: "This link isn't valid"** (§8.4) | **Go to login** / **Go to dashboard** (if already verified) |
| Verify page | No `token` in the URL | (client-side) | Same "This link isn't valid" modal | Go to login |
| Verify page | Network failure / server error | no response / `5xx` | Generic error modal: "We couldn't verify your email right now" | **Try again** |
| Resend (modal or expired link) | Asked again too soon | `429 COOLDOWN` + `retryAfterSeconds` | Button shows a countdown "Resend in 42s" (no scary error) | n/a |
| Resend | Hourly cap reached | `429 RATE_LIMITED` | Error modal: "You've requested too many emails. Try again in an hour or contact support." | Close · Contact support |
| Change email | New email already has an account | `409 EMAIL_EXISTS` | Same "Email already registered" modal | **Log in** · **Use a different email** |
| Any protected API | Not verified yet | `403 EMAIL_NOT_VERIFIED` | Opens the "Verify your email" modal | Resend · Wrong email? |
| Any API | Session expired | `401 UNAUTHORIZED` | Redirect to `/login?next=...` | n/a |

### 8.2 "Email already exists" error modal

**When:** `POST /api/auth/register` (or `/auth/change-email`) returns `409` with `code: "EMAIL_EXISTS"`.

**Copy (exact text):**
- Title: **Email already registered**
- Message: **A user with this email already exists.** (the address is shown below the message: `jane@example.com`)
- Help line: "If this is your account, log in instead. Otherwise use a different email address."
- Primary button: **Log in**: navigates to `/login?email=<address>` (the login form pre-fills the email)
- Secondary button: **Use a different email**: closes the modal, puts the cursor in the email field and selects its text
- Optional link: "Forgot your password?" → `/forgot-password?email=<address>` (only if the password-reset flow from Step 14 is implemented)

```
┌──────────────────────────────────────────┐
│                  ⚠️                       │
│        Email already registered          │
│                                          │
│  A user with this email already exists.  │
│            jane@example.com              │
│                                          │
│  If this is your account, log in         │
│  instead. Otherwise use a different      │
│  email address.                          │
│                                          │
│  [        Log in        ]                │
│  [ Use a different email ]               │
│        Forgot your password?             │
└──────────────────────────────────────────┘
```

**Behaviour notes**
- The password the user typed is **cleared** (never kept after a failed registration); name and email stay.
- If that account exists but was **never verified**, the user logs in and immediately sees the normal "Verify your email" modal with Resend. No special-casing is needed in the register API.
- This modal is also used when "Wrong email?" in the verify modal is given an address that already belongs to someone else.

```tsx
// components/auth/EmailExistsModal.tsx
"use client";
import { useRouter } from "next/navigation";
import { ErrorModal } from "./ErrorModal";

export function EmailExistsModal({ email, onUseDifferent }: { email: string; onUseDifferent: () => void }) {
  const router = useRouter();
  return (
    <ErrorModal
      icon="warning"
      title="Email already registered"
      message="A user with this email already exists."
      detail={<><strong className="break-all">{email}</strong><br />If this is your account, log in instead. Otherwise use a different email address.</>}
      primary={{ label: "Log in", onClick: () => router.push(`/login?email=${encodeURIComponent(email)}`) }}
      secondary={{ label: "Use a different email", onClick: onUseDifferent }}
      onClose={onUseDifferent}                       // Esc / backdrop behaves like "Use a different email"
    />
  );
}
```

### 8.3 "Verification link expired" error modal

**When:** the verify page gets `410 TOKEN_EXPIRED` (the link is older than `EMAIL_VERIFY_TTL_HOURS`, default 24 h).

**Why this works reliably:** expired token records are kept for 7 days after expiry (§3.2). Without that, MongoDB's TTL cleanup would delete the record the moment it expires and the user would wrongly see "invalid".

**Copy (exact text):**
- Title: **Verification link expired**
- Message: "This verification link has expired. Links are valid for 24 hours."
- Detail: "We can send a new link to **j*****e@gmail.com**." (masked address from the API)
- Primary button: **Send a new verification email**
- Secondary button: **Go to login**

**What the primary button does (works even if the user is logged out):**
1. Calls `POST /api/auth/resend-verification-by-token` with the expired token (kept in memory; the URL was already cleaned).
2. The server sends a **fresh link to the address stored with that token** (the caller can never choose a different address).
3. The modal switches to the **sent state**: title "Check your inbox", text "We sent a new link to j*****e@gmail.com. It's valid for 24 hours.", button **Back to login**.
4. Already verified in the meantime (`alreadyVerified:true`) → "Your email is already verified" + **Go to dashboard**.
5. `429 COOLDOWN` → button disabled with "Try again in 42s".
6. `400 TOKEN_INVALID` (record gone after 7 days) → switch to the "This link isn't valid" modal (§8.4), which sends them to login where the verify modal has a normal Resend.
7. Network/5xx → inline error under the button: "Couldn't send. Please try again." (button re-enabled).

```
┌──────────────────────────────────────────┐
│                  ⏰                       │
│       Verification link expired          │
│                                          │
│  This verification link has expired.     │
│  Links are valid for 24 hours.           │
│                                          │
│  We can send a new link to               │
│  j*****e@gmail.com                       │
│                                          │
│  [ Send a new verification email ]       │
│  [         Go to login          ]        │
└──────────────────────────────────────────┘
```

> After a successful resend the *old* token record is replaced by the new one, so this modal cannot resend a second time. The sent state therefore says: "Didn't get it? Log in and use **Resend** from the verification screen." (the logged-in modal has its own cooldown-protected Resend button.)

```tsx
// components/auth/LinkExpiredModal.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorModal } from "./ErrorModal";
import { LinkInvalidModal } from "./LinkInvalidModal";

type Phase = "idle" | "sending" | "sent" | "verified" | "invalid" | "cooldown" | "failed";

export function LinkExpiredModal({ token, maskedEmail }: { token: string; maskedEmail?: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [sentTo, setSentTo] = useState(maskedEmail);
  const [wait, setWait] = useState(0);

  useEffect(() => {                                  // cooldown countdown
    if (wait <= 0) return;
    const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => clearInterval(t);
  }, [wait]);

  const send = async () => {
    setPhase("sending");
    try {
      const r = await api.post<{ sent?: boolean; alreadyVerified?: boolean; maskedEmail?: string }>(
        "/auth/resend-verification-by-token", { token });
      if (r.alreadyVerified) return setPhase("verified");
      setSentTo(r.maskedEmail ?? maskedEmail);
      setPhase("sent");
    } catch (e: any) {
      const code = e.data?.code;
      if (code === "COOLDOWN") { setWait(e.data.retryAfterSeconds ?? 60); setPhase("cooldown"); }
      else if (code === "TOKEN_INVALID") setPhase("invalid");
      else setPhase("failed");
    }
  };

  if (phase === "invalid") return <LinkInvalidModal />;

  if (phase === "sent")
    return <ErrorModal icon="success" title="Check your inbox"
      message={<>We sent a new link to <strong>{sentTo}</strong>. It's valid for 24 hours.</>}
      detail="Didn't get it? Log in and use Resend from the verification screen."
      primary={{ label: "Back to login", onClick: () => router.push("/login") }} />;

  if (phase === "verified")
    return <ErrorModal icon="success" title="Your email is already verified"
      message="You're all set. You can continue to your dashboard."
      primary={{ label: "Go to dashboard", onClick: () => router.replace("/dashboard") }} />;

  return (
    <ErrorModal
      icon="clock"
      title="Verification link expired"
      message="This verification link has expired. Links are valid for 24 hours."
      detail={sentTo ? <>We can send a new link to <strong>{sentTo}</strong>.</> : undefined}
      error={phase === "failed" ? "Couldn't send. Please try again." : undefined}
      primary={{
        label: phase === "sending" ? "Sending..." : wait > 0 ? `Try again in ${wait}s` : "Send a new verification email",
        onClick: send,
        disabled: phase === "sending" || wait > 0,
      }}
      secondary={{ label: "Go to login", onClick: () => router.push("/login") }}
    />
  );
}
```

### 8.4 "This link isn't valid" error modal

**When:** `400 TOKEN_INVALID`, or no `token` in the URL. Causes: link already used, a newer email was requested (older links are replaced), the email address was changed, the link was cut off/edited by an email client, or the 7-day grace period passed.

**Copy (exact text):**
- Title: **This link isn't valid**
- Message: "This verification link is not valid or has already been used."
- Detail: "If you've already verified your email, just log in. If not, log in and we'll offer to send a new link."
- Buttons: **Go to login** (primary). If the browser already has a verified session (`GET /api/me` → `emailVerified:true`) the primary button becomes **Go to dashboard**.

```tsx
// components/auth/LinkInvalidModal.tsx
"use client";
export function LinkInvalidModal() {
  const router = useRouter();
  const { data: me } = useMe();                      // React Query: GET /api/me (null when logged out)
  const verified = !!me?.emailVerified;
  return (
    <ErrorModal
      icon="warning"
      title={verified ? "Already verified" : "This link isn't valid"}
      message={verified ? "Your email is already verified." : "This verification link is not valid or has already been used."}
      detail={verified ? undefined : "If you've already verified your email, just log in. If not, log in and we'll offer to send a new link."}
      primary={verified
        ? { label: "Go to dashboard", onClick: () => router.replace("/dashboard") }
        : { label: "Go to login", onClick: () => router.push("/login") }}
    />
  );
}
```

### 8.5 Reusable `ErrorModal` and error mapping

```tsx
// components/auth/ErrorModal.tsx
"use client";
import { useEffect, useRef } from "react";

type Btn = { label: string; onClick: () => void; disabled?: boolean };
type Props = {
  icon?: "warning" | "clock" | "success" | "offline";
  title: string;
  message: React.ReactNode;
  detail?: React.ReactNode;
  error?: string;                                    // inline error line (e.g. a failed retry)
  primary?: Btn; secondary?: Btn;
  onRetry?: () => void;                              // shortcut: renders a "Try again" primary button
  onClose?: () => void;                              // if omitted the modal is not dismissible by Esc/backdrop
};
const ICONS = { warning: "⚠️", clock: "⏰", success: "✅", offline: "📡" };

export function ErrorModal({ icon = "warning", title, message, detail, error, primary, secondary, onRetry, onClose }: Props) {
  const first = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<Element | null>(null);

  useEffect(() => {
    prevFocus.current = document.activeElement;
    first.current?.focus();                          // focus the primary action
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) onClose();
      if (e.key === "Tab") trapFocus(e);             // keep Tab inside the dialog (small helper, or use a dialog lib)
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); (prevFocus.current as HTMLElement | null)?.focus?.(); };
  }, [onClose]);

  const main = primary ?? (onRetry ? { label: "Try again", onClick: onRetry } : undefined);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="em-title" aria-describedby="em-msg"
           className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl">
        <div aria-hidden className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-2xl">{ICONS[icon]}</div>
        <h2 id="em-title" className="text-xl font-bold">{title}</h2>
        <p id="em-msg" className="mt-2 text-sm font-medium text-neutral-800">{message}</p>
        {detail && <p className="mt-2 text-sm text-neutral-600">{detail}</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-5 flex flex-col gap-2">
          {main && <button ref={first} onClick={main.onClick} disabled={main.disabled}
                    className="w-full rounded-lg bg-violet-600 py-2.5 font-semibold text-white disabled:opacity-50">{main.label}</button>}
          {secondary && <button onClick={secondary.onClick} className="w-full rounded-lg border border-neutral-300 py-2.5 font-medium">{secondary.label}</button>}
        </div>
      </div>
    </div>
  );
}
```

```ts
// lib/auth/errors.ts: turn any failed request into modal props
export type AppError = Pick<React.ComponentProps<typeof ErrorModal>, "icon" | "title" | "message" | "detail">;

export function toAppError(e: any): AppError {
  if (!e?.status)                    // fetch threw: offline / DNS / CORS
    return { icon: "offline", title: "You appear to be offline", message: "Check your internet connection and try again." };
  if (e.data?.code === "RATE_LIMITED" || e.status === 429) {
    const mins = Math.ceil((e.data?.retryAfterSeconds ?? 900) / 60);
    return { icon: "clock", title: "Too many attempts", message: `Please try again in about ${mins} minute${mins > 1 ? "s" : ""}.` };
  }
  if (e.status >= 500)
    return { icon: "warning", title: "Something went wrong", message: "We hit a problem on our side. Please try again in a moment." };
  return { icon: "warning", title: "Something went wrong", message: e.data?.message ?? "Please try again." };
}
```
The shared `api` helper must throw an error object shaped `{ status, data }` (the parsed JSON body, e.g. `{ code, message, maskedEmail, retryAfterSeconds, fields }`), and `status = 0` for network failures.

### 8.6 UX and accessibility rules for these modals
- `role="alertdialog"`, `aria-modal`, labelled title + described message; focus moves to the primary button and returns to the triggering element on close; **Tab is trapped** inside; **Esc** closes only dismissible modals.
- Error modals for *recoverable user mistakes* (duplicate email) are dismissible (Esc/backdrop = "Use a different email"). Modals that gate progress (verify, expired link) are not dismissed by the backdrop; they always offer an explicit button.
- Never show raw server text for 5xx; never show stack traces or token values.
- Messages are short, say what happened, then what to do next. Buttons are verbs ("Log in", "Send a new verification email").
- Announce asynchronous changes (sent, cooldown finished) with `aria-live="polite"`.
- Everything works on a 360 px wide phone (full-width buttons, no horizontal scroll) and in dark mode if the app supports it.

---

## 9. Edge cases and states

| Case | Handling |
|---|---|
| Token expired | `410 TOKEN_EXPIRED` with `maskedEmail` → **"Verification link expired" modal** (§8.3). The record is kept 7 days, so repeated clicks keep saying "expired"; after that it reads as "isn't valid" (§8.4) |
| Token used twice (double click, scanner POST) | First wins; second returns `invalid`; page checks `/me` and, if verified, shows "Already verified" + dashboard link |
| React strict-mode double effect | `useRef` guard (above) |
| User clicks an old link after requesting a new one | Old token deleted ("latest wins") → `invalid` + "use the newest email" hint |
| Email changed after the token was sent | Token's `email` no longer matches the user → `invalid` |
| User registers again with an email that already has an account (verified or not) | `409 EMAIL_EXISTS` → **"Email already registered" modal** (§8.2). If that account is unverified, logging in shows the verify modal with Resend |
| Email differs only by case/spaces (`Jane@X.com ` vs `jane@x.com`) | Normalised (lowercase + trim) before lookup and insert, so it is detected as a duplicate |
| Two sign-ups with the same email at the same instant | Unique index → Mongo `11000` → same `EMAIL_EXISTS` response (no 500) |
| Expired link clicked while logged out on another device | "Send a new verification email" works without login (token-based resend, §8.3) |
| Mail provider outage at register | Account still created; `emailSent:false`; toast + Resend button |
| Link opened on phone, registration on laptop | Verify endpoint issues a session on the phone; laptop modal auto-detects via polling and redirects |
| Email client rewrites/wraps the link | Token is URL-safe base64url (`A-Z a-z 0-9 - _`), so it survives wrapping |
| User on `/verify-email` without token | `invalid` state with links to login |
| Many resend clicks | Button disabled during cooldown; server enforces cooldown + hourly cap + IP limiter |
| Time zone/clock issues | All expiry is server-side UTC; the UI only says "24 hours" |
| Account never verified | Optional cleanup job: delete unverified users older than 30 days with no invitations |

Optional cleanup job (daily):
```ts
await User.deleteMany({ emailVerified: false, createdAt: { $lt: new Date(Date.now() - 30 * 86400_000) } });
```

---

## 10. Security checklist
- [ ] Token is 256-bit random; **only the SHA-256 hash is stored**.
- [ ] Single use; older tokens for the same user are deleted on re-issue; the TTL index removes expired records 7 days after expiry (expiry itself is always enforced in code).
- [ ] The explicit "email already exists" response is limited by the register rate limiter (e.g. 10 requests / 15 min / IP) and, if abuse appears, a CAPTCHA, so it cannot be used to mass-check which addresses are registered.
- [ ] `resend-verification-by-token` only ever sends to the address stored with the token, accepts no email from the caller, and is IP-rate-limited plus per-user cooldown/hourly cap.
- [ ] The expired-link response exposes only a **masked** address (`j*****e@gmail.com`).
- [ ] Verification is a **POST** from the app page, not a GET link, so mail scanners cannot burn tokens.
- [ ] Token removed from the URL immediately (`history.replaceState`); add `Referrer-Policy: no-referrer` (Helmet default is fine; set `strict-origin-when-cross-origin` at minimum) on `/verify-email` so the token never leaks to third-party requests.
- [ ] Never log tokens or email bodies; log only user id and outcome.
- [ ] Rate limits: IP limiter on verify and resend, per-user cooldown, hourly cap.
- [ ] Constant-time-ish behaviour: token lookup by hash (indexed), no early distinguishing between "never existed" and "used".
- [ ] Email normalised (lowercase, trim); reject disposable domains only if you need to (optional).
- [ ] The link host comes from `APP_BASE_URL` (env), **never from the request `Host` header** (prevents host-header poisoning of the email link).
- [ ] HTML email escapes the user's name; plain-text alternative included.
- [ ] `requireVerified` enforced server-side on every value-creating route (UI gating is not security).
- [ ] CSRF protection stays on for the POST endpoints (the `api` helper sends the CSRF header; `/verify-email` POST needs it too, so fetch the CSRF token on page load).
- [ ] Mail credentials only in env/secrets; SMTP over TLS.

---

## 11. Email deliverability (otherwise your mails go to spam)
1. Send from a **domain you own** (`no-reply@yourdomain.com`), not Gmail/Yahoo addresses.
2. Add DNS records at your domain registrar:
   - **SPF**: `v=spf1 include:amazonses.com ~all` (or your provider's include)
   - **DKIM**: the 3 CNAME records your provider gives you
   - **DMARC**: `_dmarc.yourdomain.com TXT "v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com"` (tighten to `quarantine` later)
3. Keep the message short, one clear button, plain-text part included, no URL shorteners, no attachments.
4. Use a consistent From name and a real Reply-To (support address).
5. Warm up volume gradually; monitor bounces and complaints (SES SNS notifications or provider webhooks) and stop sending to hard-bounced addresses.
6. Test with a mail-tester service and by sending to Gmail, Outlook and Yahoo accounts.

---

## 12. Testing

**Unit (Vitest)**
- `consumeVerificationToken`: valid; expired (returns `reason:"expired"` + masked email, record **not** deleted); used; invalid format; email mismatch; hash is what is stored (the raw token is not in the DB).
- `maskEmail`: `john.doe@gmail.com` → `j******e@gmail.com`, short locals (`ab@x.com`), missing `@`.
- Template: link contains the token; the name is escaped.
- `toAppError`: offline (`status` 0), 429, 5xx, 4xx with message.

**Integration (Supertest, mock `sendMail`)**
- Register → 201, user unverified, token record exists, mail called once with a link to `${APP_BASE_URL}/verify-email?token=...`.
- **Register with an existing email → `409 { code: "EMAIL_EXISTS", message: "A user with this email already exists." }`, no new user, no mail sent.** Also with different case/whitespace (`  JANE@Example.com `).
- **Race condition:** fire two registrations with the same email in parallel (`Promise.all`) → exactly one `201`, the other `409 EMAIL_EXISTS` (never `500`).
- Register with a mail failure → 201 with `emailSent:false`.
- Verify success → 200, `emailVerified=true`, cookies set, token deleted; second call → 400 `TOKEN_INVALID`.
- **Expired token (set `expiresAt` in the past) → `410 TOKEN_EXPIRED` with `maskedEmail`; calling it again still returns 410 (record kept); the user is still unverified.**
- **`resend-verification-by-token` with an expired token → 202, a new mail goes to the stored address, the old token no longer works, the new one verifies; unknown token → 400; already verified → 200 `alreadyVerified`; second call within the cooldown → 429 `COOLDOWN`.**
- A record older than 7 days past expiry is gone (TTL) → verify returns `TOKEN_INVALID` (test the code path by deleting the record).
- Resend: cooldown → 429 with `retryAfterSeconds`; after cooldown → 202 and the old token no longer works.
- Change email → new token bound to the new address; the old token invalid.
- `requireVerified` → 403 for unverified on `/api/drafts`, 200 for verified.

**E2E (Playwright + Mailpit API)**
```ts
// 1. register through the UI -> modal appears with the address
// 2. fetch the mail: GET http://localhost:8025/api/v1/messages  (find latest to=email)
//    then GET /api/v1/message/{ID} and extract the link with a regex /verify-email\?token=[\w-]+/
// 3. page.goto(link) -> expect "Email verified" -> expect URL to end with /dashboard
// 4. reload /dashboard -> still logged in; /create accessible
// 5. second context opens the same link -> sees the "This link isn't valid" modal
```

**E2E: duplicate email (Playwright)**
```ts
// 1. seed/register jane@example.com via the API
// 2. open /register, fill name + jane@example.com + password, submit
// 3. expect dialog role=alertdialog with heading "Email already registered"
//    and text "A user with this email already exists."
// 4. click "Use a different email" -> dialog closes, email input is focused
// 5. submit again, click "Log in" -> URL is /login?email=jane%40example.com and the email field is pre-filled
```

**E2E: expired link (Playwright)**
```ts
// 1. register a new user, read the verification link from Mailpit
// 2. expire it: in the test DB set that token's expiresAt to 1 minute ago
//    (or run the server with EMAIL_VERIFY_TTL_HOURS=0.0003 and wait about 2 s)
// 3. open the link -> expect alertdialog "Verification link expired" showing the masked address
// 4. click "Send a new verification email" -> expect "Check your inbox"; Mailpit has a 2nd mail
// 5. open the NEW link -> "Email verified" -> URL ends with /dashboard
// 6. open the OLD (expired) link again -> expect "This link isn't valid" (record was replaced)
```

---

## 13. Acceptance criteria
- [ ] After registering, the user sees the "Verify your email" modal showing their address, with Resend (60 s cooldown), Wrong email, and Log out.
- [ ] **Registering with an email that already exists shows an error modal "Email already registered: A user with this email already exists."** with **Log in** (pre-fills the email) and **Use a different email**; no second account is created, even for case/whitespace variants and simultaneous requests.
- [ ] **Opening an expired link shows an error modal "Verification link expired"** with the masked address and a **Send a new verification email** button that works even when logged out; the new link verifies and leads to `/dashboard`.
- [ ] An invalid/used link shows the "This link isn't valid" modal; network/5xx/rate-limit failures show a friendly generic error modal with Try again or a countdown.
- [ ] All error modals are keyboard accessible (focus moves in, Tab trapped, Esc where dismissible), readable on mobile, and never expose tokens, stack traces or full email addresses of other people.
- [ ] A verification email arrives (Mailpit locally) containing a button and a plain link to `${APP_BASE_URL}/verify-email?token=...`.
- [ ] Clicking the link opens the app, verifies the token via `POST /api/auth/verify-email`, and redirects to `/dashboard`.
- [ ] Tokens expire after the configured TTL, work once, and only the hash is stored.
- [ ] Expired/invalid/used links show clear messages with a way to get a new link.
- [ ] The original tab's modal closes and moves to `/dashboard` automatically once verified elsewhere.
- [ ] Unverified users cannot create drafts, upload images, or publish (403 on the API, gated in the UI) but can resend or change email.
- [ ] Existing users are migrated as verified; resend is rate-limited; no tokens or bodies appear in logs.
- [ ] Unit, integration and Playwright tests pass.

---

## 14. Paste-ready build prompt

```
Implement email verification on registration, exactly per EMAIL_VERIFICATION_README.md.

Backend: add emailVerified/emailVerifiedAt/pendingEmail/lastVerificationSentAt to User; new
EmailVerificationToken model storing a SHA-256 hash of a 32-byte base64url token (valid 24h,
env-configurable) with a TTL index that keeps records 7 days AFTER expiry so expired links are
reported as expired, not invalid; services issueAndSendVerification(), consumeVerificationToken()
and maskEmail(); HttpError(status, message, code, extra) + an error handler returning
{ code, message, ...extra } everywhere; register returns 409 EMAIL_EXISTS ("A user with this email
already exists.") for duplicates, including case/whitespace variants and the Mongo 11000 race;
verify returns 410 TOKEN_EXPIRED (+ maskedEmail) or 400 TOKEN_INVALID; POST
/api/auth/resend-verification-by-token (public, token-based, sends only to the stored address);
Nodemailer mailer + HTML/plain-text template; endpoints POST /api/auth/register (extend: create
unverified user, send mail, don't fail if mail fails, set unverified session), POST
/api/auth/verify-email (public, rate-limited, single-use, sets session cookies), POST
/api/auth/resend-verification (auth, 60s cooldown, hourly cap), POST /api/auth/change-email
(auth, unverified only); /api/me returns emailVerified; requireVerified middleware on drafts,
uploads and invitations routes; migration marking existing users verified. Build the link from
APP_BASE_URL, never from the Host header. Add Mailpit to docker-compose and the env variables.

Frontend: after register show a non-dismissible VerifyEmailModal (address, resend with countdown,
wrong email, log out, auto-detect verification via BroadcastChannel + 5s polling, then redirect to
/dashboard); /verify-email page that reads ?token, strips it from the URL, POSTs it once (strict
mode guard), then shows success -> /dashboard or the error MODALS described in section 8:
EmailExistsModal on registration (Log in -> /login?email=..., Use a different email -> focus the
field), LinkExpiredModal (masked address, Send a new verification email, sent/cooldown/already
verified/invalid states), LinkInvalidModal, and a reusable accessible ErrorModal + toAppError()
for offline/429/5xx; add /verify-email to the public routes in middleware.ts; unverified banner
on /dashboard and redirect of /create, /editor, /submit; global handling of 403
EMAIL_NOT_VERIFIED.

Add unit tests, Supertest integration tests and a Playwright e2e that reads the link from the
Mailpit API. Finish by listing the env variables and DNS records (SPF/DKIM/DMARC) I must set up.
```
