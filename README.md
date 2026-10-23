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
├── docker-compose.yml      app + MongoDB + MinIO
├── Dockerfile              multi-stage (dev / builder / production)
└── .env.example
```

---

## Local setup

### Prerequisites

- **Node.js ≥ 20** and **npm ≥ 10**
- **Docker + Docker Compose** (for MongoDB and MinIO)

### 1. Clone and install

```bash
git clone https://github.com/your-org/lets-celebrate.git
cd lets-celebrate
npm install
```

### 2. Environment variables

```bash
cp .env.example apps/server/.env
# Edit apps/server/.env — at minimum update JWT_SECRET and HASH_SECRET
# with long random strings (see comments in .env.example)
```

> **Security note:** `JWT_SECRET` and `HASH_SECRET` must each be at least 32
> characters of random entropy. Generate them with:
>
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

### 3. Start backing services

```bash
docker-compose up -d mongo minio minio-init
```

MinIO admin console → http://localhost:9001 (user: `minioadmin` / `minioadmin`)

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

| URL / endpoint                                          | Purpose                                   |
| ------------------------------------------------------- | ----------------------------------------- |
| `/register`, `/login`                                   | Sign up / log in pages                    |
| `/dashboard`, `/create`, `/editor/*`                    | Protected; redirect to `/login?returnTo=` |
| `POST /api/auth/register \| login \| refresh \| logout` | Auth API                                  |
| `GET /api/me`                                           | Current user                              |

- Access (15 min) and refresh (7 d) JWTs live in HTTP-only, SameSite=Lax cookies (`Secure` in production).
- Refresh tokens are rotated on every use and stored in MongoDB; reusing an old one revokes the session family.
- State-changing `/api` requests need the `x-csrf-token` header to match the `csrf_token` cookie (double-submit).
- Auth routes are rate limited (20 attempts / 15 min / IP). Passwords: bcrypt cost 12.
- Google OAuth is not part of this step (the Step 3 prompt covers email + password only).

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
| **Step 3** ✅ | Auth (register/login/logout/refresh, JWT cookies, CSRF)    |
| Step 4        | Template engine, Wedding templates × 2                     |
| Step 5        | Remaining 14 event × 2 templates                           |
| Step 6        | Event selection page, template gallery with live previews  |
| Step 7        | Editor shell (Zustand, dnd-kit, text editing, theme panel) |
| Step 8        | Section reorder, element drag/resize, snapping             |
| Step 9        | S3/MinIO presigned upload, sharp processing                |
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

| Layer            | Choice                                                 |
| ---------------- | ------------------------------------------------------ |
| UI               | Next.js 14 (App Router) + TypeScript + Tailwind CSS    |
| Server           | Node.js + Express + TypeScript                         |
| Database         | MongoDB (Mongoose)                                     |
| Storage          | AWS S3 / MinIO + CloudFront                            |
| Auth             | Email + bcrypt, Google OAuth, JWT in HTTP-only cookies |
| Editor state     | Zustand                                                |
| Server state     | React Query                                            |
| Drag & drop      | @dnd-kit (sections), react-rnd (elements)              |
| Validation       | Zod (shared between frontend and backend)              |
| Image processing | sharp (server-side)                                    |
| Tests            | Vitest, React Testing Library, Supertest, Playwright   |
