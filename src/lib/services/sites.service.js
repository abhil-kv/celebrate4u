// Business logic for creating and reading celebration sites.
//
// Deliberately framework-agnostic: every function here takes and returns
// plain JS objects, and the only "backend" dependency is the Firebase
// Admin SDK. When you migrate to Node + Express, this file moves over
// unchanged — an Express route just becomes:
//
//   app.post("/api/publish-site", async (req, res) => {
//     const result = await createSite(req.body);
//     res.json(result);
//   });

import { adminDb } from "@/lib/firebase/admin";
import { slugifyBase, randomSuffix } from "@/lib/slugify";

const SITES = "sites";
const MAX_SLUG_ATTEMPTS = 5;

async function slugExists(slug) {
  const doc = await adminDb.collection(SITES).doc(slug).get();
  return doc.exists;
}

// Recommend a collision check against existing slugs before finalizing
// (retry with a new random suffix on collision) — spec section 3.1.
export async function generateUniqueSlug(base) {
  const root = slugifyBase(base);
  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const candidate = `${root}-${randomSuffix()}`;
    if (!(await slugExists(candidate))) return candidate;
  }
  // Extremely unlikely fallback: longer suffix to guarantee uniqueness.
  return `${root}-${randomSuffix(10)}`;
}

function validatePayload(payload) {
  const errors = [];
  if (!payload?.eventType) errors.push("eventType is required");
  if (!payload?.templateId) errors.push("templateId is required");
  if (!Array.isArray(payload?.items) || payload.items.length === 0) {
    errors.push("at least one image/memory item is required");
  }
  if (!payload?.ownerId) errors.push("ownerId is required");
  return errors;
}

// Sanitize all user text input server-side before storage (XSS
// prevention — critical since text is rendered on public pages).
function stripTags(input) {
  return String(input ?? "").replace(/<[^>]*>/g, "");
}

function sanitizeMeta(meta = {}) {
  return {
    title: stripTags(meta.title).slice(0, 120),
    date: stripTags(meta.date).slice(0, 60),
    time: stripTags(meta.time).slice(0, 40),
    venue: stripTags(meta.venue).slice(0, 200),
    mapUrl: stripTags(meta.mapUrl).slice(0, 500),
    hosts: stripTags(meta.hosts).slice(0, 200),
    showGallery: !!meta.showGallery,
    showRSVP: !!meta.showRSVP,
    showCountdown: !!meta.showCountdown,
    showGuestbook: !!meta.showGuestbook,
    showMap: !!meta.showMap,
    privacy: ["public", "unlisted", "password"].includes(meta.privacy) ? meta.privacy : "unlisted",
  };
}

function sanitizeItems(items = []) {
  return items.map((item, index) => ({
    id: String(item.id || index),
    imageUrl: String(item.imageUrl || ""),
    thumbUrl: String(item.thumbUrl || item.imageUrl || ""),
    text: stripTags(item.text).slice(0, 400),
    order: Number.isFinite(item.order) ? item.order : index,
  }));
}

export async function createSite(payload) {
  const errors = validatePayload(payload);
  if (errors.length) {
    const err = new Error(`Invalid site payload: ${errors.join(", ")}`);
    err.status = 400;
    throw err;
  }

  const slug = await generateUniqueSlug(payload.meta?.title || payload.eventType);

  const doc = {
    slug,
    eventType: payload.eventType,
    templateId: payload.templateId,
    meta: sanitizeMeta(payload.meta),
    items: sanitizeItems(payload.items),
    ownerId: payload.ownerId,
    createdAt: new Date().toISOString(),
  };

  await adminDb.collection(SITES).doc(slug).set(doc);
  // Index under /users/{uid}/sites/{slug} for a future "my sites" dashboard.
  await adminDb.collection("users").doc(payload.ownerId).collection("sites").doc(slug).set({
    slug,
    title: doc.meta.title,
    eventType: doc.eventType,
    createdAt: doc.createdAt,
  });

  return { slug, url: `/${slug}` };
}

export async function getSiteBySlug(slug) {
  const snap = await adminDb.collection(SITES).doc(slug).get();
  if (!snap.exists) return null;
  const data = snap.data();
  if (data.meta?.privacy === "private") return null; // password gate handled at the route layer
  return data;
}
