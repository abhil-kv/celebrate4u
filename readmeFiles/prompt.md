# Online Invitation Website Platform: Step-by-Step Build Prompts

A generalised platform where a logged-in user picks a celebration type, picks a pre-designed template, customises it visually (text, images, drag/drop, section order), submits it, and gets a public URL `commonURL/<hashedValue>` that rebuilds the invitation from saved metadata.

## How to use this document

1. Paste **Section A (Project Brief)** into your AI coding assistant first. It is the shared context for every step.
2. Then paste **one step prompt at a time** (Step 1, Step 2, ...). Finish and verify each step before starting the next.
3. Every step prompt is self-contained, so it can also be pasted alone after the brief if the conversation gets long.

---

# SECTION A: PROJECT BRIEF (PASTE FIRST)

```
You are a senior full-stack engineer. We are building a platform from scratch, step by step.
Read this brief fully. Do not write code until I give you a step prompt.

## Product idea
A generalised platform for creating online invitation websites.

A user logs in and selects a celebration type:
Wedding, Engagement, Birthday, Anniversary, Bride-to-Be, Groom-to-Be, Baby Shower,
Gender Reveal, Naming Ceremony, Housewarming, Religious Ceremony, Graduation, Retirement,
Corporate Event, Party & Get-Together.

When an event type is selected, the user is redirected to a TEMPLATE SECTION where they pick a
predesigned template. Each event type has a sample of 2 templates. Templates must be unique and
aligned with the event type. Each template has a different image positioning and text positioning
(and any other design differences that suit the event).

Once a template is selected, the user is redirected to a CUSTOMISATION PAGE where they can:
- edit text
- upload images
- resize, re-position and align images (drag and drop)
- re-arrange sections
Uploaded images are stored in an AWS S3 bucket.

Each template has METADATA that contains every detail needed to construct the website locally:
the images and text values at each position, font, font size, colour, image orientation, image size,
order of sections, and so on.

Whenever the user re-arranges or re-orders an element, uploads an image, or edits text,
the template's metadata is updated and SAVED TO LOCALSTORAGE for future use.

Then there is a SUBMIT section. On submit, the metadata is sent to the BACKEND (Node.js).
The backend saves it per user in the hierarchy:
   user -> eventType -> templateNo -> metadata
and returns a URL to the website in the form:
   commonURL/<hashedValue>
where hashedValue is created from the combination of (user -> eventType -> templateNo -> metadata).

When anyone opens that URL later, the backend uses hashedValue to find the metadata, builds the
website from it, and sends it to the browser.

## Technical requirements
- UI: Next.js (App Router) + TypeScript + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- The UI must be SERVED FROM the Node backend (Express hosts Next.js as a custom server,
  one Node process for both pages and API).
- Database: MongoDB (Mongoose)
- Storage: AWS S3 with presigned uploads (MinIO locally), optional CloudFront
- Auth: email + password (bcrypt) with JWT in HTTP-only cookies
- Shared Zod schemas and TS types in one shared package used by both frontend and backend
- Editor libs: Zustand (state), @dnd-kit (section ordering), react-rnd (free image/text
  positioning and resizing)
- Monorepo using npm workspaces: /apps/server (Express + Next in /apps/server/web), /packages/shared

## Design principles
- The metadata JSON is the single source of truth. Templates are renderers of metadata; the editor
  edits metadata; the backend stores metadata; the public page is built from metadata.
- The SAME template renderer is used in gallery, editor, preview and public page, so what the user
  edits is what guests see.
- Positions/sizes are stored in PERCENTAGES of the section box so layouts are responsive.
- Mobile-first (most guests open invitations from WhatsApp on phones).
- Hash note: if the hash were a pure content hash it would change on every edit and break shared
  links, so generate it ONCE at first submit from userId + eventType + templateNo + metadata
  snapshot + a random nonce (HMAC with a server secret), store it, and keep it stable on later edits.

## Working rules
- Work one step at a time. At the end of each step, tell me: what was built, how to run/verify it,
  and what the next step is.
- Strict TypeScript, small focused modules, no placeholder TODO logic in delivered features.
- No secrets in code; use env variables with an .env.example.
- If something is ambiguous, ask me before guessing. If you see a better approach, propose it with
  the trade-off before proceeding.

Reply "Ready" and wait for Step 1.
```

---

# SECTION B: STEP PROMPTS

---

## STEP 1: Project scaffold, Node server hosting Next.js

```
STEP 1: Foundation.

Goal: create the monorepo and prove that ONE Node/Express process serves both the Next.js UI and
the API.

Tasks:
1. Create an npm-workspaces monorepo:
   /apps/server      Express + TypeScript (entry: src/server.ts)
   /apps/server/web  Next.js 14+ App Router app (TypeScript, Tailwind)
   /packages/shared  shared TS types + Zod schemas (empty for now, build config only)
2. In src/server.ts, boot Next with `next({ dev, dir: "./web" })`, prepare it, mount API routes
   under /api on Express, and let Express pass every other request to Next's request handler.
   Do NOT run Next on a separate port.
3. Add: helmet, cors (allow-list), compression, cookie-parser, express-rate-limit, pino logger with
   request IDs, a centralised error handler, and GET /api/health.
4. Validate environment variables at boot with Zod (PORT, MONGO_URI, JWT_SECRET, HASH_SECRET,
   AWS_REGION, S3_BUCKET, S3_ENDPOINT, CDN_BASE_URL, APP_BASE_URL). Provide .env.example.
5. docker-compose.yml with: app, MongoDB, MinIO (local S3). Multi-stage Dockerfile.
6. ESLint, Prettier, Husky pre-commit, and npm scripts: dev, build, start, lint, test.
7. Create a placeholder Next home page and confirm both http://localhost:PORT/ (UI) and
   http://localhost:PORT/api/health (API) work from the same process.
8. Write the README section "Local setup".

Acceptance: `npm run dev` starts one process; the UI and /api/health both respond; lint passes.
Explain the folder layout and why Express hosts Next.
```

---

## STEP 2: Shared contracts (event types, metadata schema, template manifest)

```
STEP 2: Shared contracts in /packages/shared. This is the most important design step.

Goal: define the metadata that fully describes any invitation, plus the event-type registry and
template manifest.

Tasks:
1. EVENT TYPE REGISTRY: an enum + registry array for these 15 types, each with id, label, icon name,
   accent colour, one-line description:
   wedding, engagement, birthday, anniversary, bride-to-be, groom-to-be, baby-shower, gender-reveal,
   naming-ceremony, housewarming, religious-ceremony, graduation, retirement, corporate-event,
   party-get-together.
2. INVITATION METADATA (Zod + inferred TS types), versioned with `schemaVersion`:
   - meta: draftId, eventType, templateId (e.g. "wedding-01"), templateNo (1|2), title, language,
     direction (ltr|rtl), timestamps.
   - theme: palette (primary, secondary, accent, background, surface, text, mutedText), fonts
     (heading, body, script: family + weight), baseFontScale, radius, backgroundPattern.
   - sections[]: ARRAY ORDER = DISPLAY ORDER. Each section has id, type (hero, couple, story,
     eventDetails, countdown, schedule, gallery, venue, familyList, hostMessage, rsvp, gifts, video,
     dressCode, footer, custom), visible, locked, layoutVariant, background
     (color|image|gradient + overlay), and elements[].
   - elements[]: id, kind (text|image|button|divider|icon|map|countdown) with:
       text: value, richValue?, and style (fontFamily, fontSize, fontWeight, fontStyle, letterSpacing,
             lineHeight, color, textAlign, textTransform, opacity)
       image: assetId, s3Key, url, thumbUrl, naturalWidth, naturalHeight, fit, focalPoint {x,y},
              crop, ORIENTATION (landscape|portrait|square), shape (rect|circle|arch|rounded|heart),
              alt, filter
       layout (percent of section box): x, y, w, h, z, rotation, plus optional mobile override
       animation: type, delay, duration
       editable flags: text, move, resize, delete
   - eventData: hosts, date, time, timezone, venue {name, address, lat, lng, mapUrl},
     schedule[], rsvp settings (so a date is stored once and reused by many elements).
   - seo: ogTitle, ogDescription, ogImage. privacy: passcodeHash?, noIndex, expiresAt?
   - music?: assetId, url, loop.
3. TEMPLATE MANIFEST type: sections the template contains, which can be added, which elements are
   locked, allowed fonts, allowed layout variants, min/max element sizes.
4. Utilities: validateMetadata(), canonicalJson() (stable key order), contentHash(),
   migrate(metadata) keyed by schemaVersion, and layout math helpers (percent <-> pixel).
5. Unit tests (Vitest) for validation, canonical JSON stability and migration.

Acceptance: `npm test` passes; both apps can import the shared package; every field the user
originally specified (text values, font, font size, colour, image orientation, image size, order of
sections, position of each element) is representable in the metadata.
```

---

## STEP 3: Authentication and user model

```
STEP 3: Auth (backend + frontend).

Tasks:
BACKEND (Express, Mongoose):
1. User model: email (unique), passwordHash, name, createdAt, plan ("free" default).
2. Endpoints: POST /api/auth/register, /login, /logout, /refresh, GET /api/me.
   - bcrypt cost 12, Zod validation, rate limiting (strict), JWT access + refresh tokens in
     HTTP-only, Secure, SameSite cookies, CSRF protection for state-changing requests.
3. requireAuth middleware that attaches req.user.
4. Tests with Supertest: register, login, wrong password, protected route without cookie.

FRONTEND (Next.js):
5. Pages: /login and /register with react-hook-form + Zod, inline errors, loading states.
6. An auth provider (React Query `useMe`) and route protection (middleware.ts redirects
   unauthenticated users from /dashboard, /create, /editor to /login with a returnTo param).
7. A basic /dashboard shell with header (user menu, logout) and an empty state
   ("You have no invitations yet" + "Create invitation" button).
8. A minimal design system: Button, Input, Modal, Toast, Skeleton.

Acceptance: a user can register, log in, see the dashboard, log out, and cannot reach protected pages
while logged out.
```

---

## STEP 4: Template engine and the first template pair (Wedding)

```
STEP 4: Template renderer + Wedding templates (the reference implementation).

Goal: build the reusable rendering engine and prove it with the 2 Wedding templates.

Tasks:
1. TEMPLATE ENGINE in web/components/template:
   - <TemplateRenderer metadata mode="edit"|"view" device="desktop"|"tablet"|"mobile" />
   - <SectionRenderer /> that lays out a section box and positions child elements using their
     percent-based layout (absolute within the section box, with the mobile override applied
     when device=mobile).
   - Element components: TextElement, ImageElement (shape masks, focal point, fit), ButtonElement,
     DividerElement, IconElement, MapElement, CountdownElement.
   - Theme provider that applies palette/fonts as CSS variables; lazy-load Google Fonts by the fonts
     named in metadata.
   - Scroll-reveal animations (Framer Motion or CSS) honouring prefers-reduced-motion.
   - In mode="view" there is no editor code; in mode="edit" elements expose hooks for selection.
2. TEMPLATE REGISTRY: templates/index.ts mapping templateId -> { manifest, createDefaultMetadata }.
3. Build WEDDING TEMPLATE 1, "Royal Mandap": deep maroon and gold, ornate border frames, a centred
   arch-shaped couple photo, a Ganesh/Om motif slot, serif + script type, a vertical timeline for
   multi-day functions.
4. Build WEDDING TEMPLATE 2, "Minimal Botanical": ivory with sage line-art, split hero (photo left,
   names right), polaroid-style story gallery, modern sans heading with a script accent.
   The two templates must differ in section order, image positions and typography, not just colours.
5. Each template has 6 to 9 sections (hero, couple, story, event details, schedule, gallery, venue,
   RSVP, footer), realistic sample text, and bundled royalty-free sample images in /public/samples.
6. A dev-only route /dev/templates that renders any template with its default metadata in
   desktop/mobile for visual checking.
7. Snapshot/unit tests that createDefaultMetadata() passes validateMetadata().

Acceptance: both Wedding templates render responsively from pure metadata JSON; changing a value in
the JSON (text, colour, element x/y/w/h, section order) visibly changes the output.
```

---

## STEP 5: Remaining 14 events × 2 templates

```
STEP 5: Build the remaining templates using the engine from Step 4. Each template must have its own
manifest, createDefaultMetadata(), sample content, a unique section order, and a different image/text
placement from its sibling. Reuse primitives; do not copy-paste the engine.

ENGAGEMENT: 1) "Ring Glow": blush and rose-gold gradient, overlapping circular couple photo, ring
sparkle animation. 2) "Editorial Duo": black/white with gold accent, magazine-style asymmetric
two-photo grid, large numeric date.

BIRTHDAY: 1) "Confetti Pop": bright multicolour, animated confetti, bold age number as hero element,
stacked photo-sticker collage. 2) "Elegant Milestone": navy and gold, single large portrait with
vignette, refined serif.

ANNIVERSARY: 1) "Years Together": warm sepia memory timeline with a "25 years" counter, heart-framed
photo. 2) "Golden Jubilee": metallic gold and cream, diamond-frame photo, vows/message section.

BRIDE-TO-BE: 1) "Blush Bachelorette": pink and champagne, "Bride Tribe" photo strip, playful script.
2) "Spa & Sip": pastel boho, rounded card layout, dress-code + activities grid.

GROOM-TO-BE: 1) "Whiskey Lounge": dark wood and amber, bold condensed type, cigar/whiskey icons.
2) "Adventure Boys": olive and rust topographic pattern, trip itinerary layout.

BABY SHOWER: 1) "Cloud Nine": soft pastel clouds/stars, floating balloon animation, rounded font.
2) "Safari Cub": animal illustration borders, warm earth palette, registry and wishes section.

GENDER REVEAL: 1) "Pink or Blue": split-colour diagonal hero, question-mark reveal animation,
"team boy / team girl" poll block. 2) "Mystery Box": neutral gold, confetti-cannon animation,
countdown to the reveal.

NAMING CEREMONY: 1) "Little Lotus": peach and mint, lotus motif, circular baby photo, traditional
blessings text. 2) "Tiny Moon": night-sky navy, crescent moon and stars, gentle serif, name-reveal
animation.

HOUSEWARMING: 1) "Griha Pravesh": marigold and red, kalash and rangoli border, traditional pooja
schedule. 2) "Modern Home": clean architectural lines, large house/key photo, map-first layout.

RELIGIOUS CEREMONY: 1) "Sacred Light": saffron and gold diya-glow theme, deity image slot, mantra
text block. 2) "Serene Prayer": white and soft blue, calm minimal layout, faith-neutral ornament set
(cross, crescent, om, khanda as selectable icons).

GRADUATION: 1) "Cap & Gown": navy and gold academic theme, diploma-scroll divider, large graduate
portrait. 2) "Future Bright": vibrant gradient, bold sans, "Class of 20XX" hero, achievements strip.

RETIREMENT: 1) "Next Chapter": calm teal and sand, career-timeline gallery, thank-you message.
2) "Sunset Celebration": warm sunset gradient, large portrait with overlay quote, guest-wishes
section.

CORPORATE EVENT: 1) "Executive Summit": dark blue and white, logo slot, speakers grid, agenda table,
sponsor strip. 2) "Launch Party": neon on dark, diagonal hero, countdown and registration CTA.

PARTY & GET-TOGETHER: 1) "Neon Night": dark background with neon glow, DJ/music vibe, lineup block.
2) "Backyard Brunch": light casual hand-drawn style, food and drink icons, bring-a-dish list.

For every template: mobile-first responsive, scroll-reveal animations, a valid manifest
(editable flags, min/max sizes, allowed fonts), and a unit test that its default metadata validates.
Register all 30 templates and show them all in /dev/templates.

Do the work in batches of 3 events, then pause and summarise so I can review visually.

Acceptance: 15 events × 2 templates = 30 registered, visually distinct, event-appropriate templates.
```

---

## STEP 6: Event selection and template gallery

```
STEP 6: Create flow, part 1 (event type -> template gallery -> draft).

Backend:
1. Draft model: userId, eventType, templateId, templateNo, metadata, updatedAt (index on userId).
2. Endpoints (auth required):
   GET  /api/event-types
   GET  /api/templates?eventType=wedding   (manifest + default metadata)
   POST /api/drafts   body { eventType, templateId } -> creates a draft from the template's
                      default metadata, returns { draftId }
   GET  /api/drafts/:id, PUT /api/drafts/:id (autosave), DELETE /api/drafts/:id
   All with Zod validation and ownership checks.

Frontend:
3. /create: a visual grid of the 15 event cards (icon, accent colour, description), responsive and
   animated on hover.
4. /create/[eventType]: shows that event's 2 templates as LIVE-RENDERED previews using the real
   TemplateRenderer with sample data (not screenshots), with a Desktop/Mobile toggle, template name
   and a short description, and a "Use this template" button.
5. Clicking "Use this template" calls POST /api/drafts, then redirects to /editor/[draftId].
6. Breadcrumb navigation back to event selection. Loading skeletons and error states.

Acceptance: logged-in user selects an event type, sees its 2 live previews, picks one, and lands on
/editor/<draftId> with the draft saved in the database.
```

---

## STEP 7: Editor shell, state management, text editing, theme

```
STEP 7: Customisation page, part 1.

Build /editor/[draftId] with a Canva-lite layout:
- LEFT panel: sections list.
- CENTRE: the live canvas using <TemplateRenderer mode="edit" />, with a Desktop/Tablet/Mobile
  switch and zoom.
- RIGHT panel: contextual properties for the selected element or section.
- TOP bar: Undo, Redo, device toggle, Preview, save status ("Saved locally" / "Saved to cloud"),
  "Reset to template defaults", Submit button.

Tasks:
1. Zustand editor store holding the metadata, selection, device, and a COMMAND HISTORY for
   undo/redo (at least 50 steps, Ctrl/Cmd+Z and Shift+Z). Every mutation is a command that
   updates the metadata immutably.
2. Selection model: click an element or section to select; show an outline and a floating toolbar.
3. TEXT EDITING: inline click-to-edit on the canvas, plus properties: font family (curated Google
   Fonts, lazy-loaded), size, weight, italic, colour (palette swatches and custom picker), alignment,
   letter spacing, line height, uppercase. All changes write into the element's text/style in the
   metadata.
4. THEME panel: palette presets, custom colours, heading/body/script fonts, background pattern.
5. EVENT DATA panel: structured form (hosts, date, time, venue, schedule items, RSVP settings).
   Elements bound to event data update everywhere from one entry.
6. Respect the manifest: honour `editable` flags and min/max sizes, with friendly messages instead
   of silent blocking.
7. First-time onboarding tooltips.
8. Accessibility: keyboard operable, ARIA labels.

Acceptance: opening a draft shows its template in the editor; editing text/colours/fonts updates the
canvas instantly; undo/redo works; metadata in the store always validates.
```

---

## STEP 8: Section re-ordering and element drag/resize/position

```
STEP 8: Customisation page, part 2: layout manipulation.

Tasks:
1. SECTION RE-ARRANGING: in the left panel, drag-and-drop reordering with @dnd-kit, plus up/down
   buttons for accessibility. Support show/hide, duplicate, delete, and "add section" (from the
   manifest's allowed section types). Locked sections show a lock icon and cannot be deleted. The
   change reorders `sections[]` in the metadata and the canvas updates instantly.
2. ELEMENT DRAG AND DROP: use react-rnd so any element with `editable.move` can be dragged within its
   section; with `editable.resize` it shows resize handles. Write the result back to the element's
   layout as PERCENTAGES of the section box (convert from pixels using the section's measured size).
3. Image-specific controls: aspect-ratio lock on corner handles (Shift to unlock), rotation handle,
   z-order (bring forward / send back), orientation auto-detect and display, align tools (left,
   centre, right, top, middle, bottom), distribute.
4. SNAPPING AND GUIDES: snap to section edges, centre lines and other elements with visual guide
   lines. Keyboard nudge: arrows = 1%, Shift+arrows = 5%.
5. MOBILE LAYOUT: when the device switch is Mobile, edits go into `layout.breakpoints.mobile`.
   Add a "Copy desktop layout to mobile" helper.
6. Respect the manifest min/max sizes and locked flags.
7. Every move/resize/reorder is an undoable command.

Acceptance: a user can reorder sections, drag/resize/rotate/align elements on desktop and separately
on mobile; the metadata reflects the exact positions, sizes and section order; undo/redo works.
```

---

## STEP 9: Image upload to S3 and image editing

```
STEP 9: Images. Uploads go to S3 via presigned URLs; image bytes never pass through the Node server.

Backend:
1. Asset model: userId, draftId?, invitationId?, s3Key, url, thumbUrl, mime, size, width, height,
   status (pending|ready|published).
2. POST /api/uploads/presign  body { fileName, mimeType, size, draftId }
   - validate auth, mime (jpg, png, webp, heic), max 10 MB, per-user quota
   - generate key users/<userId>/drafts/<draftId>/<assetId>.<ext>
   - return { uploadUrl, s3Key, assetId } using @aws-sdk/s3-request-presigner (5-minute expiry,
     content-length limit)
3. POST /api/uploads/confirm body { assetId }
   - HeadObject to verify, then process with `sharp`: strip EXIF, auto-rotate, convert to WebP,
     create a thumbnail, read dimensions; save the Asset and return the CDN `url` and `thumbUrl`.
4. DELETE /api/uploads/:assetId (ownership check).
5. S3/MinIO setup: private bucket, CORS for the app domain, CloudFront origin access in production
   notes, lifecycle rule deleting orphaned draft assets after 30 days.

Frontend:
6. Upload component: drag-and-drop or file picker, client-side validation and compression, progress
   bar, retry on failure. Show an instant local preview with URL.createObjectURL, then swap to the
   CDN URL when confirmed.
7. Image elements in the editor: "Replace image", "Delete image", focal-point picker (so cover
   cropping keeps faces), crop tool, shape mask (rect, circle, arch, rounded, heart), alt-text field,
   and brightness/contrast/grayscale filters. Orientation (landscape/portrait/square) is detected and
   stored.
8. Write assetId, s3Key, url, thumbUrl, naturalWidth, naturalHeight, orientation, focalPoint, crop,
   shape and alt into the element's `image` metadata.
9. Gallery sections: multi-image upload, reorder images by drag and drop.
10. Optional background music upload with a size limit.

Acceptance: uploading an image shows immediately, ends up in S3/MinIO, is served via the CDN URL,
and all its properties are in the metadata. Failed uploads are recoverable.
```

---

## STEP 10: LocalStorage persistence, autosave and sync

```
STEP 10: Persistence. Every change to the template must update the metadata and save it to
localStorage; the server draft syncs in the background.

Tasks:
1. LOCALSTORAGE: key `inv:draft:<userId>:<draftId>` storing { metadata, savedAt, baseVersion }.
   On EVERY change (re-order, image upload, text edit, move/resize) write the updated metadata,
   debounced ~300 ms. Wrap reads/writes in try/catch and handle quota errors. NEVER store base64
   images, only S3 URLs/keys and temporary ids for uploads in progress.
2. SERVER DRAFT SYNC: debounced (~3 s) PUT /api/drafts/:id. On failure keep working offline and retry
   with exponential backoff. Show a status indicator: "Saving...", "Saved locally", "Saved to cloud",
   "Offline, will sync".
3. LOAD LOGIC: when the editor opens, compare local savedAt with server updatedAt. If they differ,
   prompt the user to choose the newer version (or restore local), without data loss.
4. MULTI-TAB SAFETY: use the `storage` event to detect another tab editing the same draft and warn.
5. "Unsaved changes" guard on navigation/close (beforeunload).
6. "Reset to template defaults" with confirmation (clears local copy, re-seeds from the template).
7. Reload test: refreshing the browser restores the exact editor state (text, images, positions,
   section order, theme).
8. Unit tests for the storage module (quota error, corrupted JSON, conflict resolution).

Acceptance: edit, refresh, and everything is restored; going offline then online syncs; two tabs
do not silently overwrite each other.
```

---

## STEP 11: Preview, submit, and hash URL generation

```
STEP 11: Preview and Submit.

Frontend:
1. /preview/[draftId]: full-screen preview with desktop/tablet/mobile device frames, rendered with
   mode="view" (exactly what guests will see). A "Back to editing" button.
2. /submit/[draftId]: a pre-submit checklist that validates metadata with the shared Zod schema and
   shows clear, clickable errors that jump to the offending element:
   - every image has alt text
   - required event data is filled (names, date, venue where applicable)
   - no placeholder sample text left (e.g. "Your Name Here")
   - text/background contrast warnings
   Submit button disabled until blocking errors are resolved.
3. Success page: the generated URL with a copy button, QR code, WhatsApp/Email/Instagram share
   buttons, an "Edit again" button (the URL stays the same), and "Go to dashboard".

Backend:
4. Invitation model: userId, eventType, templateNo, hash (unique indexed), metadata, contentHash,
   status (published|unpublished), version, views, passcodeHash?, expiresAt?, timestamps.
   Store in the required hierarchy: user -> eventType -> templateNo -> metadata, with an index on
   { userId, eventType, templateNo }.
5. POST /api/invitations body { draftId }:
   - server-side re-validation of metadata (reject unknown keys, size cap 1 MB), ownership check
   - sanitise all text/rich text (strict allow-list) and verify image URLs belong to our CDN
   - generate the hash ONCE: base62(HMAC_SHA256(HASH_SECRET, userId|eventType|templateNo|
     canonicalJson(metadata)|randomNonce|createdAtMs)).slice(0, 12), with a unique index and
     retry on collision
   - mark assets as `published` so lifecycle rules do not delete them
   - respond { id, hash, url: `${APP_BASE_URL}/i/${hash}` }
6. PUT /api/invitations/:id (update, same hash, increment version, store the previous version for
   history, last 10), PATCH /api/invitations/:id/status, DELETE, POST /:id/duplicate,
   GET /api/invitations (mine).
7. Tests: hash uniqueness and stability across edits, validation failures, ownership.

Acceptance: submitting a valid draft returns commonURL/<hash>; the invitation is stored under
user -> eventType -> templateNo -> metadata; editing and re-submitting keeps the same URL.
```

---

## STEP 12: Public invitation page (hash -> metadata -> website)

```
STEP 12: Public rendering. Opening commonURL/<hash> must find the metadata and build the website.

Tasks:
1. Route: Express resolves /i/:hash and delegates to Next. Create web/app/i/[hash]/page.tsx as a
   SERVER COMPONENT that loads the invitation by hash from the DB service layer (no auth) and renders
   <TemplateRenderer metadata mode="view" /> server-side. The public page must not bundle any editor
   code.
2. generateMetadata(): OG title, description, and image (the hero image or a generated OG image),
   Twitter card, canonical URL, and `robots: noindex` when privacy.noIndex is set.
3. Caching: ETag from contentHash, `Cache-Control: public, s-maxage=60, stale-while-revalidate`;
   call revalidateTag(`inv:${hash}`) on update/unpublish.
4. States: not found (friendly 404), unpublished or expired ("This invitation is no longer
   available"), passcode-protected (passcode form, cookie on success).
5. Increment view count asynchronously and record a lightweight View (referrer, device) without
   blocking render.
6. Public experience: optional envelope/curtain opening animation (skippable), live countdown, Add to
   Calendar (.ics + Google Calendar link), Google/Apple Maps deep links, background music with a
   play/pause button (never autoplay), share/copy-link, lazy-loaded images with WebP and `srcset`,
   preload hero image.
7. GET /api/public/invitations/:hash (public metadata only, no private fields).
8. Lighthouse targets: Performance 90+, Accessibility 95+, SEO 100 on a mid-range mobile profile.

Acceptance: open the URL in a fresh incognito browser with no login; the correct invitation renders
from stored metadata, matches the editor preview exactly, and WhatsApp/OG previews show the right
title and image.
```

---

## STEP 13: Dashboard, RSVP, analytics and polish

```
STEP 13: Dashboard and guest features.

Tasks:
1. DASHBOARD: list the user's drafts and published invitations with event type, template name,
   thumbnail, status, views, and actions: Edit, Preview, Copy link, QR, Duplicate, Unpublish/
   Republish, Delete (with confirmation), Version history (restore previous versions).
2. RSVP: Rsvp model; POST /api/public/invitations/:hash/rsvp (rate-limited, validated, spam-protected
   with a honeypot); an RSVP form section on the public page (attending yes/no/maybe, guest count,
   dietary notes, message); the host dashboard shows the guest list and counts with CSV export, and
   gets an email notification on new RSVPs.
3. ANALYTICS: views over time, unique visitors, device split, top referrers per invitation.
4. PRIVACY SETTINGS: passcode, noIndex, expiry date (auto-unpublish after the event plus N days).
5. ONBOARDING WIZARD before the editor: ask names, date, venue; pre-fill event data so the template
   is already personalised when the editor opens.
6. Extras: auto-extract a colour palette from the hero image and suggest theme colours; export
   metadata JSON; PDF/PNG export for printing (Puppeteer); abuse-report link on public pages.
7. Marketing home page: hero, event-type showcase, 3-step "how it works", template carousel, CTA.
8. Multi-language support (including Indic fonts like Noto Sans Devanagari, Tamil, Kannada) and RTL
   direction support in the renderer.

Acceptance: a host can manage invitations, receive and export RSVPs, view analytics, and control
privacy and expiry.
```

---

## STEP 14: Security hardening, testing, and release

```
STEP 14: Hardening, tests and deployment.

Tasks:
1. SECURITY REVIEW and fixes: XSS (sanitise all user text, strict rich-text allow-list, verify image
   URLs belong to our CDN), ownership checks on every route, rate limits (auth, presign, RSVP, public
   page), CSRF, helmet CSP tuned for Next and CloudFront, body-size limits, metadata size cap, secret
   handling, dependency audit, password reset and email verification.
2. TESTS:
   - Unit: metadata schema, migrations, hash generator, layout math (percent <-> px), sanitiser,
     localStorage module.
   - Integration (Supertest): auth, drafts, uploads, invitations, public, RSVP.
   - E2E (Playwright), the full flow: register -> pick Wedding -> pick template 1 -> edit text ->
     upload image -> drag and resize -> reorder sections -> refresh (state restored from localStorage)
     -> submit -> open the public URL in a new context -> verify content and layout -> edit and
     re-publish -> same URL shows the update.
3. PERFORMANCE: code-split the editor, keep the public page lean, next/image with CDN domains,
   Lighthouse checks in CI.
4. ACCESSIBILITY pass: keyboard operation of the editor, focus management, WCAG AA contrast on the
   platform UI.
5. DEVOPS: production Docker image, docker-compose for local, GitHub Actions CI (lint, test, build),
   deployment guide, structured logging, health checks, backup notes.
6. DOCS: finish the README with architecture diagram, env variables, how to run locally, and a
   "How to add a new template" guide (manifest, createDefaultMetadata, registry).

Acceptance: CI is green; the Playwright e2e passes; the Definition of Done below is satisfied.
```

---

# SECTION C: DEFINITION OF DONE

- [ ] A user can register, log in and log out securely.
- [ ] All 15 event types are listed, each with exactly 2 visually distinct, event-appropriate templates.
- [ ] Selecting an event type redirects to a template gallery with live previews; selecting a template redirects to the customisation page.
- [ ] In the editor a user can edit text, upload images, resize/reposition/align images via drag and drop, re-arrange sections, and change fonts and colours.
- [ ] Each template's metadata (text values, fonts, sizes, colours, image orientation/size/position, section order) is complete enough to rebuild the site locally.
- [ ] Every change updates the metadata and saves to localStorage; reloading restores the exact state.
- [ ] Images are uploaded to S3 and served via CDN URLs.
- [ ] Submit sends the metadata to the Node backend, stored as user -> eventType -> templateNo -> metadata, and returns `commonURL/<hash>`.
- [ ] Opening `commonURL/<hash>` in a fresh browser looks up the metadata and serves the built website.
- [ ] Editing a published invitation keeps the same URL.
- [ ] The Next.js UI is served from the Node backend in one process.
- [ ] Security checks and the full e2e test pass.
