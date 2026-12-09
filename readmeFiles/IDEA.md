# MASTER BUILD PROMPT: Online Invitation Website Platform

> Paste this whole document into your AI coding assistant. Ask it to work phase by phase (Section 14) and to finish and verify one phase before starting the next.

---

## 1. ROLE & GOAL

You are a senior full-stack engineer. Build, from scratch, a production-quality **multi-event online invitation website platform**.

A logged-in user picks a celebration type, picks a pre-designed template, customises it in a visual drag-and-drop editor (text, images, section order, fonts, colours), submits it, and receives a **public shareable URL** (`https://<domain>/i/<hash>`). Anyone opening that URL sees the finished invitation, rebuilt on the server from the saved metadata.

The central idea: **every invitation is fully described by a JSON "metadata" document.** Templates are renderers of that metadata. The editor edits that metadata. The backend stores that metadata. The public page is built from that metadata.

---

## 2. TECH STACK (MANDATORY)

| Layer                | Choice                                                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend             | **Next.js 14+ (App Router) + TypeScript**, Tailwind CSS                                                                                                                                                    |
| Server               | **Node.js + Express + TypeScript**. Express is the single entry point and **hosts Next.js as a custom server** (`next({ dev })`, `app.getRequestHandler()`), so UI and API are served by one Node process. |
| Database             | MongoDB (Mongoose) or PostgreSQL (Prisma). Pick one and justify it. Default to **MongoDB**, since metadata is JSON.                                                                                        |
| Storage              | **AWS S3** (via presigned URLs) + optional CloudFront CDN                                                                                                                                                  |
| Auth                 | Email + password (bcrypt) and Google OAuth. Sessions via HTTP-only secure cookie JWT (access plus refresh).                                                                                                |
| State                | Zustand for editor state; React Query for server state                                                                                                                                                     |
| Drag & drop / resize | `@dnd-kit` for section ordering, `react-rnd` (or `react-moveable`) for free image and text positioning/resizing                                                                                            |
| Validation           | Zod, with **one shared schema package used by both frontend and backend**                                                                                                                                  |
| Image processing     | `sharp` on the server (thumbnails, WebP conversion, EXIF stripping)                                                                                                                                        |
| Testing              | Vitest/Jest, React Testing Library, Supertest, Playwright for e2e                                                                                                                                          |
| Tooling              | npm workspaces monorepo, ESLint, Prettier, Husky, Docker + docker-compose                                                                                                                                  |

### Monorepo layout

```
/apps
  /server            Express + Next custom server
    /src
      /api           routes, controllers, services
      /models
      /middleware
      /lib           s3, hash, auth, rateLimit
      server.ts
    /web             Next.js app (App Router)
      /app
        /(auth)/login, /register
        /dashboard
        /create                  -> event type selection
        /create/[eventType]      -> template gallery
        /editor/[draftId]        -> customisation page
        /preview/[draftId]
        /submit/[draftId]
        /i/[hash]                -> PUBLIC invitation (SSR)
      /components
      /templates                 -> one folder per event, 2 templates each
      /editor
/packages
  /shared            zod schemas, TS types, event-type registry, constants
```

---

## 3. CORE USER FLOW

1. **Register / Login**
2. **Dashboard**: the user's invitations (draft, published), "Create new" button, and copy-link, edit, duplicate, delete, and analytics shortcuts.
3. **Select event type**: a visual grid of 15 event cards, each with an icon, a mood-colour, and a one-line description.
   Wedding, Engagement, Birthday, Anniversary, Bride-to-Be, Groom-to-Be, Baby Shower, Gender Reveal, Naming Ceremony, Housewarming, Religious Ceremony, Graduation, Retirement, Corporate Event, Party & Get-Together.
4. **Template gallery** (`/create/[eventType]`): shows the 2 templates for that event as live-rendered previews with sample data (not static screenshots), with Desktop/Mobile preview toggle and a "Use this template" button.
5. **Editor** (`/editor/[draftId]`): customise text, images, layout, section order and theme. Changes autosave to **localStorage** instantly and to the server as a draft (debounced).
6. **Preview**: full-screen, device frames, exactly what guests will see.
7. **Submit**: validation checklist, then the metadata goes to the backend.
8. **Success page**: the generated URL, a copy button, a QR code, WhatsApp/Email/Instagram share buttons, and "Edit again" (URL stays the same).
9. **Public URL** `/i/<hash>`: the backend looks up the metadata and server-renders the invitation.

---

## 4. THE METADATA SCHEMA (HEART OF THE SYSTEM)

Design this first. Put it in `/packages/shared` as Zod schemas and infer the TS types. Version it with `schemaVersion` so old invitations never break after template upgrades.

```ts
InvitationMetadata {
  schemaVersion: 1,
  meta: {
    draftId: string,
    eventType: EventType,            // enum of the 15 types
    templateId: string,              // e.g. "wedding-01"
    templateNo: 1 | 2,
    title: string,                   // used for SEO <title>/OG
    language: string,                // "en", "hi", "ta", "kn"...
    direction: "ltr" | "rtl",
    createdAt, updatedAt, lastSavedLocalAt
  },
  theme: {
    palette: { primary, secondary, accent, background, surface, text, mutedText },
    fonts: { heading: {family, weight}, body: {family, weight}, script?: {family, weight} },
    baseFontScale: number,
    radius: number,
    backgroundPattern?: { type: "none"|"floral"|"confetti"|"paisley"|"geometric", opacity }
  },
  music?: { assetId, url, autoplay: false, loop: true, title },
  sections: [                        // ORDER IN ARRAY = DISPLAY ORDER
    {
      id: string,                    // uuid, stable
      type: "hero"|"couple"|"story"|"eventDetails"|"countdown"|"schedule"|"gallery"|
            "venue"|"familyList"|"hostMessage"|"rsvp"|"gifts"|"video"|"dressCode"|
            "footer"|"custom",
      visible: boolean,
      locked?: boolean,              // e.g. hero cannot be deleted
      layoutVariant: string,         // template-defined variant of this section
      background: { type: "color"|"image"|"gradient", value, overlayOpacity },
      elements: [
        {
          id: string,
          kind: "text"|"image"|"button"|"divider"|"icon"|"map"|"countdown",
          // text
          text?: { value: string, richValue?: string, key?: string },
          style?: {
            fontFamily, fontSize, fontWeight, fontStyle, letterSpacing, lineHeight,
            color, textAlign, textTransform, opacity
          },
          // image
          image?: {
            assetId, s3Key, url, thumbUrl, naturalWidth, naturalHeight,
            fit: "cover"|"contain", focalPoint: {x, y},      // 0..1
            crop?: {x, y, w, h}, orientation: "landscape"|"portrait"|"square",
            shape: "rect"|"circle"|"arch"|"rounded"|"heart", alt: string,
            filter?: { brightness, contrast, grayscale }
          },
          // position — percentage based so it stays responsive
          layout: {
            x: number, y: number, w: number, h: number,       // % of the section box
            z: number, rotation: number,
            breakpoints?: { mobile?: Partial<layout> }        // separate mobile placement
          },
          animation?: { type: "none"|"fadeUp"|"zoomIn"|"slideLeft"..., delay, duration },
          editable: { text: boolean, move: boolean, resize: boolean, delete: boolean }
        }
      ]
    }
  ],
  eventData: {                       // structured data reused across sections
    hosts: [...], date, time, timezone, venue: { name, address, lat, lng, mapUrl },
    schedule: [{ title, time, location, description }],
    rsvp: { enabled, deadline, fields: [...] }
  },
  seo: { ogTitle, ogDescription, ogImageAssetId },
  privacy: { passcode?: string (hashed), noIndex: boolean, expiresAt?: Date }
}
```

**Rules**

- Positions and sizes are stored in **percentages** of the section box, not pixels, so layouts survive any screen. Provide a separate `breakpoints.mobile` layout override.
- Each template ships a **default metadata factory**, `createDefaultMetadata(templateId)`, with realistic sample text and sample images.
- Each template also ships a **template manifest**: which sections exist, which can be added, which elements are locked, allowed fonts, allowed layout variants, and min/max sizes. The editor reads this manifest to know what the user may do.
- Provide `migrate(metadata)` functions keyed by `schemaVersion`.
- Provide a `validateMetadata()` (Zod) used on the client before submit **and** on the server on every write.

---

## 5. TEMPLATES: 2 PER EVENT, UNIQUE & EVENT-ALIGNED

Each template is a React component tree `<TemplateRenderer metadata={...} mode="edit"|"view" />`. The **same renderer** is used in the gallery, the editor, the preview and the public page, so what you edit is what guests see. Each template has a different **section order, image placement and typography**, not just a colour swap.

Implement these 30 templates:

| Event                    | Template 1                                                                                                                                                                                  | Template 2                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Wedding**              | _Royal Mandap_: deep maroon and gold, ornate border frames, a centred arch-shaped couple photo, a Ganesh/Om motif slot, serif and script type, a vertical timeline for multi-day functions. | _Minimal Botanical_: ivory with sage line-art, a split hero (photo left, names right), a polaroid-style story gallery, a modern sans heading with a script accent. |
| **Engagement**           | _Ring Glow_: blush and rose-gold gradient, an overlapping circular couple photo, a ring-sparkle animation.                                                                                  | _Editorial Duo_: black and white with a gold accent, a magazine-style asymmetric two-photo grid, large numeric date.                                               |
| **Birthday**             | _Confetti Pop_: bright multicolour, animated confetti, a bold age number as a hero element, a stacked photo-sticker collage.                                                                | _Elegant Milestone_: a dark navy and gold "classy adult" theme, a single large portrait with a vignette, a refined serif.                                          |
| **Anniversary**          | _Years Together_: a warm sepia timeline of memories with a "25 years" counter, a heart-framed photo.                                                                                        | _Golden Jubilee_: metallic gold and cream, a diamond-frame photo, a vows or message section.                                                                       |
| **Bride-to-Be**          | _Blush Bachelorette_: pink and champagne, a "Bride Tribe" photo strip, a playful script.                                                                                                    | _Spa & Sip_: a pastel boho theme, a rounded card layout, a dress-code and activities grid.                                                                         |
| **Groom-to-Be**          | _Whiskey Lounge_: dark wood and amber, a bold condensed type, a cigar/whiskey icon set.                                                                                                     | _Adventure Boys_: an outdoor, topographic pattern in olive and rust, a trip itinerary layout.                                                                      |
| **Baby Shower**          | _Cloud Nine_: soft pastel clouds and stars, a floating-balloon animation, a rounded font.                                                                                                   | _Safari Cub_: animal illustration borders, a warm earth palette, a "registry and wishes" section.                                                                  |
| **Gender Reveal**        | _Pink or Blue_: a split-colour diagonal hero, a question-mark reveal animation, a "team boy / team girl" poll block.                                                                        | _Mystery Box_: neutral gold with a confetti-cannon animation and a countdown to the reveal.                                                                        |
| **Naming Ceremony**      | _Little Lotus_: a soft peach and mint, a lotus motif, a centred baby photo in a circle, traditional blessings text.                                                                         | _Tiny Moon_: a night-sky navy, a crescent moon and stars, a gentle serif, a name-reveal animation.                                                                 |
| **Housewarming**         | _Griha Pravesh_: a warm marigold and red, a kalash and rangoli border, a traditional pooja schedule.                                                                                        | _Modern Home_: clean architectural lines, a large house or key photo, a map-first layout.                                                                          |
| **Religious Ceremony**   | _Sacred Light_: a saffron and gold diya-glow theme, a deity-image slot, a mantra text block.                                                                                                | _Serene Prayer_: a white and soft blue, a calm minimal layout, a multi-faith-neutral ornament set (cross, crescent, om, khanda, as selectable icons).              |
| **Graduation**           | _Cap & Gown_: a navy and gold academic theme, a diploma-scroll divider, a large graduate portrait.                                                                                          | _Future Bright_: a vibrant gradient, a bold sans type, a "class of 20XX" hero and an achievements strip.                                                           |
| **Retirement**           | _Next Chapter_: a calm teal and sand, a career-timeline gallery, a "thank you" message section.                                                                                             | _Sunset Celebration_: a warm sunset gradient, a large portrait with an overlay quote, a guest-wishes section.                                                      |
| **Corporate Event**      | _Executive Summit_: a dark blue and white, a logo slot, a speakers grid, an agenda table, a sponsor strip.                                                                                  | _Launch Party_: a bold neon-on-dark, a diagonal hero, a countdown and a registration CTA.                                                                          |
| **Party & Get-Together** | _Neon Night_: a dark background with neon glow, a DJ/music vibe, a lineup block.                                                                                                            | _Backyard Brunch_: a light, casual hand-drawn style, a food and drink icon set, a bring-a-dish list.                                                               |

Every template must include:

- A **hero** with the key text elements plus image slot(s) in a unique arrangement.
- 6 to 9 **sections** appropriate to the event (details, schedule, gallery, venue/map, RSVP, footer, etc.).
- A mobile-first responsive layout (most guests open invitations on phones, via WhatsApp).
- Scroll-reveal animations (CSS or Framer Motion) that respect `prefers-reduced-motion`.
- Sample placeholder images (royalty-free and bundled under `/public/samples`).
- A template manifest and a `createDefaultMetadata()` function.

---

## 6. CUSTOMISATION EDITOR (DETAILED REQUIREMENTS)

### Layout

- **Left panel**: Sections list (draggable to reorder; toggle visibility; add and delete sections, duplicate; locked sections show a lock icon).
- **Centre canvas**: the live template with a device switch (Desktop / Tablet / Mobile) and zoom.
- **Right panel**: contextual properties for the selected element or section.
- **Top bar**: Undo / Redo, device toggle, Preview, Save status ("Saved locally", "Saved to cloud"), Reset to template defaults, Submit.

### Capabilities

1. **Text editing**: inline click-to-edit on the canvas. Properties: font family (curated Google Fonts list, lazy-loaded), size, weight, italic, colour (with palette swatches), alignment, letter-spacing, line-height, uppercase.
2. **Image upload**: drag-and-drop or file picker, client-side validation (jpg, png, webp, heic; max 10 MB; min resolution), client-side compression before upload, a progress bar, retry on failure. Show the local preview immediately via `URL.createObjectURL`, then swap in the CDN URL.
3. **Image manipulation**: drag to move, corner handles to resize with aspect-ratio lock (Shift to unlock), rotate, **focal-point picker** (so `cover` cropping keeps faces), crop tool, shape mask (circle, arch, heart, rounded), orientation auto-detect, layer order (bring forward / send back), replace image, delete.
4. **Snapping and guides**: snap to section edges, centre lines and other elements, with visual guide lines and a keyboard nudge (arrows = 1%, Shift+arrows = 5%).
5. **Section re-ordering**: drag handles in the sections panel **and** up/down buttons for accessibility. The change updates `sections[]` order instantly.
6. **Theme panel**: pick palette presets or custom colours, pick heading/body fonts, background pattern, and background music upload (with autoplay disabled by default; show a play control on the public page).
7. **Event data panel**: a structured form (hosts, date and time, venue, schedule items, RSVP settings). Changes flow into every element bound to that data, so a date is not retyped in five places.
8. **Undo/Redo** via a command history stack (at least 50 steps) with Ctrl/Cmd+Z / Shift+Z.
9. **Mobile layout editing**: a separate mobile override, with a "Copy desktop layout to mobile" helper.
10. **Constraints from the manifest**: respect `editable` flags and min/max sizes. Show friendly messages instead of silently blocking.
11. **Accessibility**: keyboard operable, ARIA labels, alt-text field for every image (required before submit).
12. **Autosave status** and a "unsaved changes" guard on navigation.

### Persistence in the editor (localStorage + server draft)

- Key format: `inv:draft:<userId>:<draftId>` storing `{ metadata, savedAt, baseVersion }`.
- On **every change** (debounced about 300 ms) write the metadata to localStorage.
- Debounced sync (about 3 s) to `PUT /api/drafts/:draftId`. On failure, keep working offline and retry with backoff.
- On editor load, compare local `savedAt` against server `updatedAt` and prompt the user to pick the newer version on conflict.
- Handle localStorage quota errors gracefully. **Never store base64 images in localStorage**, only S3 URLs and keys. For images still uploading, store a temporary id.
- Use a `storage` event listener so a second open tab does not silently overwrite the first.

---

## 7. IMAGE UPLOAD → S3 (FLOW)

Use **presigned uploads** so image bytes never pass through the Node server.

1. Client calls `POST /api/uploads/presign` with `{ fileName, mimeType, size, draftId }`.
2. Server validates (auth, type, size, per-user quota), then returns `{ uploadUrl, s3Key, assetId }` using `@aws-sdk/s3-request-presigner`. The key format is `users/<userId>/drafts/<draftId>/<assetId>.<ext>`. The URL expires in 5 minutes with a content-length limit.
3. Client `PUT`s the file to S3 directly, with a progress bar.
4. Client calls `POST /api/uploads/confirm` with `{ assetId }`. The server verifies the object exists (`HeadObject`), triggers `sharp` processing (strip EXIF, create WebP plus a thumbnail, record dimensions), saves an `Asset` document, and returns the final CDN `url` and `thumbUrl`.
5. The editor writes that data into the element's `image` field.

**S3 setup**: a private bucket with CloudFront in front (Origin Access Control), CORS configured for the app domain, a lifecycle rule to delete orphaned draft assets after 30 days, and **on submit, copy or tag assets as `published`** so they are not garbage-collected.

---

## 8. BACKEND DESIGN (NODE / EXPRESS)

### Models

```
User        { _id, email, passwordHash, name, provider, createdAt, plan }
Draft       { _id, userId, eventType, templateId, templateNo, metadata, updatedAt }
Invitation  { _id, userId, eventType, templateNo, hash (unique, indexed), metadata,
              status: "published"|"unpublished", version, views, createdAt, updatedAt,
              passcodeHash?, expiresAt? }
Asset       { _id, userId, draftId?, invitationId?, s3Key, url, thumbUrl, mime, size,
              width, height, status }
Rsvp        { _id, invitationId, name, email?, phone?, attending, guests, message, createdAt }
View        { invitationId, ts, referrer, device, country }   // lightweight analytics
```

Required hierarchy: **user → eventType → templateNo → metadata**. Index `{ userId, eventType, templateNo }` for dashboard queries.

### REST API

```
POST   /api/auth/register | login | logout | refresh | google
GET    /api/me

GET    /api/event-types
GET    /api/templates?eventType=wedding           (manifest + default metadata)

POST   /api/drafts                                 create from { eventType, templateId }
GET    /api/drafts/:id
PUT    /api/drafts/:id                             autosave
DELETE /api/drafts/:id

POST   /api/uploads/presign
POST   /api/uploads/confirm
DELETE /api/uploads/:assetId

POST   /api/invitations                            SUBMIT { draftId } -> { url, hash }
GET    /api/invitations                            my invitations
PUT    /api/invitations/:id                        update published (same hash)
PATCH  /api/invitations/:id/status                 unpublish / republish
DELETE /api/invitations/:id
POST   /api/invitations/:id/duplicate

GET    /api/public/invitations/:hash               public metadata (no auth)
POST   /api/public/invitations/:hash/rsvp
GET    /api/invitations/:id/rsvps | analytics
```

### Hash generation: **important design decision**

Your spec says the hash is derived from `user → eventType → templateNo → metadata`. A pure content hash has two problems: (1) it **changes every time the user edits**, which breaks links already shared; (2) hashes are **guessable or enumerable** if derived only from predictable inputs.

**Implement this instead:**

```
hash = base62( HMAC_SHA256(SERVER_SECRET,
          userId + "|" + eventType + "|" + templateNo + "|" + randomNonce + "|" + createdAtMs) ).slice(0, 10–12)
```

- Generated **once at first submit** and stored in `Invitation.hash` (unique index, retry on collision).
- It uses all the ingredients you named, plus a random nonce, so it is unguessable.
- Editing a published invitation **keeps the same hash**, so shared links keep working.
- Optionally let users choose a vanity slug (e.g. `/i/priya-and-rahul`) on a paid plan, validated and checked for uniqueness.
- Also store `contentHash = sha256(canonicalJSON(metadata))` to detect "no changes" and to power ETag caching.

### Public rendering

`GET /i/:hash` is handled by Express, which resolves the invitation, then delegates to Next.js:

- Next `app/i/[hash]/page.tsx` is a **Server Component** that fetches the metadata (directly from the DB service layer or an internal API), then renders `<TemplateRenderer metadata mode="view" />` **server-side (SSR/ISR)** with `generateMetadata()` for OG title, description and image, so WhatsApp and Facebook previews look great.
- Use ETag and `Cache-Control: public, s-maxage=60, stale-while-revalidate`, and **purge or revalidate on update** (`revalidateTag("inv:<hash>")`).
- Handle: not found → a friendly 404; unpublished or expired → a "This invitation is no longer available" page; passcode-protected → a passcode form (cookie after success).
- Increment views asynchronously (never block the render).

### Security & robustness

- Validate **every** request body with Zod. Reject unknown keys. Cap the metadata size (e.g. 1 MB).
- **Sanitise all rich text** (DOMPurify / `sanitize-html` with a strict allow-list) and render with React escaping, because users' text is shown publicly (XSS risk). Validate that all image URLs belong to your CDN domain.
- Helmet, CORS allow-list, CSRF protection for cookie auth, rate limiting (strict on auth, presign, RSVP), a body-size limit.
- Ownership checks on every draft, invitation and asset route.
- Passwords: bcrypt (cost 12). Email verification and password reset.
- Structured logging (pino), request IDs, centralised error handler, health endpoint.
- Environment config validated at boot (Zod), `.env.example` provided.

---

## 9. PUBLIC INVITATION PAGE: EXTRA EXPERIENCE

- **Envelope / curtain opening animation** (skippable) before the invitation reveals.
- **Live countdown** to the event date.
- **Add to Calendar** (.ics download, Google Calendar link).
- **Map**: "Open in Google Maps / Apple Maps" deep links (and optional embedded map).
- **RSVP form**: yes, no or maybe, guest count, dietary notes, message. Stored in the DB, with the host notified by email.
- **Background music** with an unobtrusive play/pause button (never autoplay).
- **Share** buttons plus a copy-link button.
- Fast on 3G: lazy-load images, serve WebP with `srcset`, preload the hero image, keep the JS bundle small.
- Optional **guest wishes / guestbook** wall.

---

## 10. ENHANCEMENTS TO BUILD (BEYOND YOUR SPEC)

1. **Preview before submit** with device frames and a shareable _temporary_ preview link.
2. **Edit after publish**: same URL, with a version history (last 10 versions, restore).
3. **Duplicate invitation** (e.g. reuse a wedding design for the reception).
4. **QR code** generator for printed cards.
5. **RSVP dashboard**: guest list, counts, CSV export.
6. **Analytics**: views, unique visitors, device split, referrers.
7. **Privacy**: an optional passcode, `noindex`, and an expiry date (auto-unpublish after the event plus N days).
8. **Multi-language and RTL**, including Indic fonts (Noto Sans/Serif Devanagari, Tamil, Kannada, etc.).
9. **Template pickers' smart defaults**: pre-fill the event data panel through a short onboarding wizard (names, date, venue), so the template is already personalised when the editor opens.
10. **Auto-colour-from-photo**: extract a palette from the hero image and suggest matching theme colours.
11. **Onboarding tooltips** in the editor on first use.
12. **Import/Export**: download metadata JSON; a PDF/PNG export of the invitation for printing (Puppeteer).
13. **SEO and social**: dynamic OG images (`@vercel/og` or Puppeteer) showing names and date.
14. **Admin panel (later phase)**: add or disable templates, moderate reported invitations.
15. **Abuse reporting** link on public pages.
16. **Plans**: Free (watermark "Made with <Brand>", 1 active invitation) versus Premium (vanity URL, no watermark, RSVP export, custom domain). Wire up Razorpay/Stripe only as a stub in v1.
17. **Dark/light UI mode**, and PWA-friendly manifest for the editor.

---

## 11. UX / DESIGN SYSTEM

- Build a small design system (buttons, inputs, modals, toasts, skeleton loaders, empty states).
- The marketing home page has a hero, an event-type showcase, a "how it works" 3-step strip, a template carousel and a CTA.
- The editor must feel like Canva-lite: smooth, no layout jumps, clear selection outlines, a contextual floating toolbar for the selected element.
- All loading, empty and error states are designed, with no blank screens.
- WCAG AA contrast on the platform UI, and warn the user when their chosen text colour on the chosen background fails contrast.

---

## 12. PERFORMANCE, QUALITY & DEVOPS

- Lighthouse targets for the public invitation page: Performance 90+, Accessibility 95+, SEO 100.
- Code-split the editor (it is heavy); keep the public page lightweight (no editor code).
- Use `next/image` (or CDN transforms) with the S3 and CloudFront domains whitelisted.
- Unit tests: metadata schema, migrations, hash generator, layout math (percent ↔ px), sanitiser. Integration tests: the API with Supertest. E2E (Playwright): register → pick Wedding → pick template → edit text → upload image → reorder → submit → open the public URL → verify content.
- Docker multi-stage build, `docker-compose` for local (app + Mongo + MinIO as a local S3 stand-in), a GitHub Actions CI pipeline (lint, test, build).
- A `README` with setup, env variables, architecture diagram and a "how to add a new template" guide.

---

## 13. DEFINITION OF DONE (ACCEPTANCE CRITERIA)

- [ ] A user can register, log in, and log out securely.
- [ ] All 15 event types are listed, each with exactly 2 visually distinct, event-appropriate templates.
- [ ] The template gallery shows live previews and routes to the editor.
- [ ] In the editor a user can edit text, upload, move, resize and rotate images, reorder sections, and change fonts and colours, with undo/redo.
- [ ] Every change updates the metadata and persists to **localStorage**, and syncs to the server draft; reloading the page restores the state.
- [ ] Images are uploaded to S3 via presigned URLs and served via CDN.
- [ ] Submit validates the metadata, saves `user → eventType → templateNo → metadata`, and returns `/i/<hash>`.
- [ ] Opening `/i/<hash>` in a fresh browser (no login) server-renders the correct invitation from the stored metadata, with correct OG tags.
- [ ] Editing a published invitation keeps the same URL and updates the page.
- [ ] Security checks (sanitisation, ownership, rate limits) are in place and tested.
- [ ] The e2e test for the full flow passes.

---

## 14. STEP-BY-STEP BUILD PLAN (EXECUTE IN ORDER)

**Phase 0: Foundation**

1. Scaffold the monorepo (`apps/server`, `packages/shared`), TypeScript, ESLint, Prettier, Docker Compose (Mongo + MinIO).
2. Set up the Express server with the Next.js custom-server integration; verify one Node process serves both the API and the pages.
3. Environment config, logging, error handling, health route.

**Phase 1: Shared contracts** 4. Define the event-type registry, the metadata Zod schemas, the template manifest types, `migrate()` and `validateMetadata()`.

**Phase 2: Auth & user** 5. User model, register/login/logout/refresh, Google OAuth, auth middleware, protected Next routes, login/register pages, dashboard shell.

**Phase 3: Templates & gallery** 6. Build the shared section/element primitives and the `TemplateRenderer`. 7. Build template #1 of Wedding end-to-end (manifest, default metadata, responsive layout, animations), then template #2. 8. Event-type selection page and template gallery with live previews. 9. Build the remaining 14 events × 2 templates, reusing primitives.

**Phase 4: Drafts & editor core** 10. Draft CRUD API; create a draft from the gallery selection. 11. Editor shell (panels, canvas, device switch), Zustand store, command history (undo/redo). 12. Inline text editing and the text properties panel. 13. Section panel: reorder (dnd-kit), show/hide, add/delete/duplicate. 14. Theme panel and event-data panel with bound fields.

**Phase 5: Images** 15. S3/MinIO setup, the presign, confirm and delete endpoints, and `sharp` processing. 16. Client upload component (compression, progress, retry), image element behaviours (move, resize, rotate, focal point, crop, masks, layers), snapping guides.

**Phase 6: Persistence** 17. LocalStorage autosave with versioning, the server debounced sync, conflict resolution, the offline indicator, multi-tab safety.

**Phase 7: Submit & publish** 18. Preview page, the submit checklist (alt text, required fields, contrast), the `POST /api/invitations` endpoint, hash generation, asset promotion to `published`, the success page with QR and share.

**Phase 8: Public page** 19. `/i/[hash]` SSR with `generateMetadata`, caching and revalidation, 404/unpublished/passcode states, the envelope animation, countdown, calendar, maps, music. 20. RSVP API and form; the RSVP dashboard; view analytics.

**Phase 9: Dashboard & polish** 21. The invitations list (edit, duplicate, unpublish, delete, copy link), version history, onboarding wizard and tooltips, the marketing home page.

**Phase 10: Hardening & release** 22. Security review, rate limits, accessibility pass, performance pass, the full test suites, CI, deployment guide.

---

## 15. WORKING INSTRUCTIONS FOR THE AI ASSISTANT

- Before coding, restate the architecture in a short summary, list assumptions, and flag any ambiguity as a question rather than guessing.
- Work **one phase at a time**. At the end of each phase give: what was built, how to run and verify it, and what comes next.
- Write production-quality TypeScript (strict mode), small focused modules, meaningful names, and no placeholder `TODO` logic in delivered features.
- Prefer shared types from `/packages/shared` over duplicated interfaces.
- Whenever a decision has trade-offs (database choice, hash strategy, editor library), explain the choice in two or three lines.
- Never put secrets in code; always use env variables.
- If something in this spec is unsafe or impractical, propose a better alternative and explain why before proceeding.

**Begin with Phase 0 now.**
