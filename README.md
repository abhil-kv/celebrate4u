# 🎉 Let's Celebrate

> A production-quality **multi-event online invitation website platform**.
> Pick a celebration, choose a template, customise it, and share a URL that rebuilds
> the invitation from JSON metadata — on any device, in seconds.

---

## Architecture at a glance

```
┌─────────────────────────────────────────────────────────────────┐
│  ONE Node.js process (apps/server/src/server.ts)                │
│                                                                 │
│  Express  ──► /api/*        REST API (auth, drafts, uploads…)  │
│            └► everything    Next.js request handler (SSR/ISR)  │
└─────────────────────────────────────────────────────────────────┘
```

**Why Express hosts Next.js?**
A single process means one Dockerfile, one port, one health check, and zero
cross-origin friction between the UI and the API. Next's custom-server API
(`next({ dev })` + `app.getRequestHandler()`) is the officially supported way
to do this.

### Monorepo layout

```
/
├── apps/
│   └── server/
│       ├── src/            Express server (TypeScript)
│       │   ├── server.ts   ← entry point
│       │   ├── api/        route handlers
│       │   ├── middleware/
│       │   └── lib/        env, logger, db, s3, hash…
│       └── web/            Next.js 14 App Router (TypeScript + Tailwind)
│           └── app/
├── packages/
│   └── shared/             Zod schemas, TS types, constants
│                           used by both server and web
├── docker-compose.yml      app + MongoDB
├── Dockerfile              multi-stage (dev / builder / production)
└── .env.example
```

---

## Local setup

### Prerequisites

- **Node.js ≥ 20** and **npm ≥ 10**
- **Docker + Docker Compose** (for MongoDB)

### 1. Clone and install

```bash
git clone https://github.com/your-org/lets-celebrate.git
cd lets-celebrate
npm install
```

### 2. Environment variables

```bash
cp .env.example apps/server/.env
# Edit apps/server/.env — set HASH_SECRET, the Brevo values (BREVO_API_KEY, BREVO_SENDER_EMAIL),
# and the AWS S3 values (S3_BUCKET, AWS_REGION, keys, CDN_BASE_URL)
# with long random strings (see comments in .env.example)
```

> **Security note:** `HASH_SECRET` must be at least 32 characters of random entropy.
> Generate it with:
>
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

### 3. Start backing services

```bash
docker-compose up -d mongo
```

### 4. Start the dev server

```bash
npm run dev
```

Both are served by the **same process** on port 3000:

| URL                              | What you see         |
| -------------------------------- | -------------------- |
| http://localhost:3000/           | Next.js home page    |
| http://localhost:3000/api/health | JSON health response |

### 5. Authentication

Email-verified registration with database-backed sessions (design: `readmeFiles/mail_validation.md`).

| Page                                                    | Purpose                                     |
| ------------------------------------------------------- | ------------------------------------------- |
| `/register`, `/registration-email-sent`                 | Enter email → "check your inbox" (+ resend) |
| `/auth/verify#token=…`, `/set-password`                 | Verify the emailed link → choose a password |
| `/login`, `/forgot-password`, `/reset-password#token=…` | Log in / password recovery                  |
| `/dashboard`, `/create`, `/editor/*`                    | Protected; redirect to `/login?returnTo=`   |

| Endpoint (`/api/v1/auth/…`)                | Auth    | Purpose                                |
| ------------------------------------------ | ------- | -------------------------------------- |
| `POST /register`                           | Public  | Start registration, email the link     |
| `POST /verify-email`                       | Public  | Consume link token → completion token  |
| `POST /complete-registration`              | Public  | Set password, create account + session |
| `POST /resend-verification`                | Public  | Re-send the verification email         |
| `POST /login`                              | Public  | Log in                                 |
| `POST /logout`                             | Cookie  | Delete the session                     |
| `GET /me`                                  | Session | Current user (401 when signed out)     |
| `POST /forgot-password`, `/reset-password` | Public  | Password recovery                      |

- No account exists until the email is verified **and** a password is set. Emails go out through the Brevo REST API (`apps/server/src/services/email`).
- Verification / completion / reset tokens are 256-bit random, stored only as SHA-256 hashes, single-use (atomic consume), and expire after 10 minutes.
- Passwords: Argon2id, 12–128 characters. Login errors are generic; register / resend / forgot-password responses never reveal whether an email is registered.
- The session cookie (`lc_session`, 7 days, HttpOnly, SameSite=Lax, `Secure` in production) holds a random token; MongoDB stores only its hash, so logout and password reset revoke sessions server-side.
- State-changing `/api` requests need the `x-csrf-token` header to match the `csrf_token` cookie (double-submit).
- Rate limits per 15 minutes: register 5/IP, login 5 failed/IP and 5 failed/account, verify 10/IP, resend 3/email, forgot-password 3/email, reset 5/IP. Counters are process-local; use a shared store (e.g. Redis) when running several instances.
- Before going live, verify the Brevo sending domain (SPF, DKIM, DMARC). `APP_BASE_URL` must be the public HTTPS origin, because it is used to build the emailed links.
- Google OAuth is not part of this step.

### 6. Lint

```bash
npm run lint
```

---

## Available npm scripts (root)

| Script           | Description                                      |
| ---------------- | ------------------------------------------------ |
| `npm run dev`    | Start the dev server (Express + Next hot-reload) |
| `npm run build`  | Build shared package → TypeScript → Next.js      |
| `npm run start`  | Run the production build                         |
| `npm run lint`   | ESLint across all workspaces                     |
| `npm run format` | Prettier format                                  |
| `npm run test`   | Vitest unit tests                                |

---

## Step-by-step build plan

| Step          | What gets built                                            |
| ------------- | ---------------------------------------------------------- |
| **Step 1** ✅ | Monorepo scaffold, Express + Next custom server            |
| Step 2        | Shared Zod schemas, event-type registry, metadata schema   |
| **Step 3** ✅ | Auth (email verification, Argon2id, DB sessions, CSRF)     |
| Step 4        | Template engine, Wedding templates × 2                     |
| Step 5        | Remaining 14 event × 2 templates                           |
| Step 6        | Event selection page, template gallery with live previews  |
| Step 7        | Editor shell (Zustand, dnd-kit, text editing, theme panel) |
| Step 8        | Section reorder, element drag/resize, snapping             |
| Step 9        | S3 presigned upload, sharp processing                      |
| Step 10       | localStorage autosave, server debounced sync               |
| Step 11       | Preview, submit, hash URL generation                       |
| Step 12       | Public invitation page (SSR from hash)                     |
| Step 13       | Dashboard, RSVP, analytics                                 |
| Step 14       | Security hardening, tests, CI, release                     |

---

## How to add a new template

1. Create `/apps/server/web/templates/<eventType>/<templateId>/` with:
   - `TemplateRenderer.tsx` — React component accepting `metadata` prop
   - `manifest.ts` — which sections/elements are locked, allowed fonts, variants
   - `defaultMetadata.ts` — factory returning sample metadata
2. Register the template in `/packages/shared/src/templates.ts`
3. Drop sample images under `/apps/server/web/public/samples/<eventType>/`

---

## Tech stack

| Layer            | Choice                                                                        |
| ---------------- | ----------------------------------------------------------------------------- |
| UI               | Next.js 14 (App Router) + TypeScript + Tailwind CSS                           |
| Server           | Node.js + Express + TypeScript                                                |
| Database         | MongoDB (Mongoose)                                                            |
| Storage          | AWS S3 + CloudFront                                                           |
| Auth             | Email verification (Brevo), Argon2id, DB-backed sessions in HTTP-only cookies |
| Editor state     | Zustand                                                                       |
| Server state     | React Query                                                                   |
| Drag & drop      | @dnd-kit (sections), react-rnd (elements)                                     |
| Validation       | Zod (shared between frontend and backend)                                     |
| Image processing | sharp (server-side)                                                           |
| Tests            | Vitest, React Testing Library, Supertest, Playwright                          |
