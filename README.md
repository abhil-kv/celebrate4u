# Let's Celebrate

Memory-based invitation site builder — Next.js (App Router) + Firebase.

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 15 (App Router), plain CSS (no Tailwind/Framer Motion added yet) |
| Backend (now) | Firebase — Firestore, Storage, Auth — called from Next.js Route Handlers |
| Backend (later) | Node.js + Express, see "Migrating to Express" below |
| AI captions | Anthropic API, called server-side only |

## Project structure

```
src/
  app/
    page.jsx                 landing page
    create/page.jsx           the builder wizard (client component)
    [slug]/page.jsx           public, SSR/ISR'd celebration site
    api/
      generate-caption/       POST -> Anthropic caption draft
      upload-image/           POST -> stores an image in Firebase Storage
      publish-site/           POST -> writes the Firestore site doc
      sites/[slug]/           GET  -> JSON read of a site (parity/external use)
  components/
    landing/                  marketing page sections
    wizard/                   4-step builder UI (event type, upload, template, preview)
    templates/                the 3 renderable site templates
  lib/
    constants.js               event types, templates, tone options, copy per event type
    slugify.js                 pure slug helpers
    resizeImage.js              client-side <canvas> compression before upload
    firebase/
      client.js                 Firebase client SDK (browser) — auth only for now
      admin.js                   Firebase Admin SDK (server-only)
    services/
      sites.service.js           createSite / getSiteBySlug — validation + Firestore writes
      images.service.js          uploadImage — Storage writes
      captions.service.js        generateCaption — Anthropic call
  hooks/
    useAnonymousAuth.js          MVP auth so every publish/upload has an ownerId
firestore.rules
storage.rules
```

## Why the `lib/services/*` split

Every Route Handler in `src/app/api/**` is a thin wrapper: parse the request,
call a function in `lib/services/`, return the result. The service functions
themselves take and return plain JS objects and only depend on the Firebase
Admin SDK — nothing Next.js-specific.

That's deliberate, since you mentioned Node + Express is next. When you get
there:

1. Copy `src/lib/` (minus `firebase/client.js`, which is browser-only) into
   the Express project as-is.
2. Turn each route handler into an Express route that calls the same
   service function, e.g.:

   ```js
   // Next.js today:
   export async function POST(request) {
     const body = await request.json();
     const result = await createSite(body);
     return NextResponse.json(result);
   }

   // Express tomorrow:
   app.post("/api/publish-site", async (req, res) => {
     const result = await createSite(req.body);
     res.json(result);
   });
   ```

3. Point `NEXT_PUBLIC_*` fetch calls in the wizard (`WizardShell.jsx`,
   `CaptionModal.jsx`) at the new Express host, or keep them same-origin
   behind a reverse proxy.

No business logic needs to be rewritten — only the request/response glue.

## Setup

1. **Create a Firebase project** (console.firebase.google.com) and enable:
   - Firestore (production mode)
   - Storage
   - Authentication → Anonymous sign-in (used for MVP `ownerId`; swap for
     Google/email later — see `hooks/useAnonymousAuth.js`)

2. **Copy env vars**
   ```bash
   cp .env.local.example .env.local
   ```
   - Fill `NEXT_PUBLIC_FIREBASE_*` from Project settings → General → your web app.
   - Fill `FIREBASE_SERVICE_ACCOUNT_KEY` with the full JSON from Project
     settings → Service accounts → Generate new private key (paste as one line).
   - Fill `ANTHROPIC_API_KEY` from console.anthropic.com.

3. **Deploy the security rules**
   ```bash
   firebase deploy --only firestore:rules,storage:rules
   ```

4. **Install and run**
   ```bash
   npm install
   npm run dev
   ```
   Visit `http://localhost:3000`.

## Build order (matches the spec's MVP plan)

1. Firebase project setup — done via steps above
2. Landing page — `src/app/page.jsx` ✅
3. Config flow (event type → upload → caption modal → thumbnails) — `src/components/wizard/*` ✅
4. AI caption route — `src/app/api/generate-caption` ✅
5. Template selection + live preview (2 templates minimum; this scaffold ships 3) ✅
6. Full-site preview/edit (reorder, edit text, section toggles, device preview) ✅
7. Publish flow → slug generation → Firestore write ✅
8. Public site renderer at `/[slug]` with ISR ✅
9. RSVP + Guestbook — Firestore rules already model `rsvps` and `wishes`
   subcollections (see `firestore.rules`); UI/forms are the next increment
10. QR code + OG image + analytics — OG metadata is wired in `[slug]/page.jsx`;
    QR code generation and view/RSVP counters are the next increment

## Known simplifications in this scaffold

- Drag-and-drop reordering uses up/down buttons instead of a DnD library —
  swap in `dnd-kit` when you're ready.
- Thumbnails reuse the full-size image URL — add a resize step (Cloud
  Function on Storage trigger, or an image CDN) for real thumbnails.
- Password-protected privacy is stored but not enforced yet — add a
  password field + check in `getSiteBySlug`/the `[slug]` page.
- No "my sites" dashboard UI yet, though `/users/{uid}/sites/{slug}` is
  already being written on publish for exactly that purpose.
