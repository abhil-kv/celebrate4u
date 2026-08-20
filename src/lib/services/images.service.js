// Handles image persistence. Accepts an already-resized data URL from the
// client (see lib/resizeImage.js) and stores it in Firebase Storage via
// the Admin SDK, so the client never needs direct write access to the
// bucket (see storage.rules).
import { randomUUID } from "crypto";
import { adminBucket } from "@/lib/firebase/admin";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024; // 10MB pre-compression ceiling from the spec

function parseDataUrl(dataUrl) {
  const match = /^data:(image\/[a-zA-Z+]+);base64,(.+)$/.exec(dataUrl || "");
  if (!match) return null;
  return { mimeType: match[1], buffer: Buffer.from(match[2], "base64") };
}

export async function uploadImage({ dataUrl, ownerId }) {
  const parsed = parseDataUrl(dataUrl);
  if (!parsed) {
    const err = new Error("dataUrl must be a base64-encoded image/* data URL");
    err.status = 400;
    throw err;
  }
  if (!ALLOWED_TYPES.includes(parsed.mimeType)) {
    const err = new Error(`Unsupported image type: ${parsed.mimeType}`);
    err.status = 400;
    throw err;
  }
  if (parsed.buffer.byteLength > MAX_BYTES) {
    const err = new Error("Image exceeds the 10MB limit");
    err.status = 400;
    throw err;
  }
  if (!ownerId) {
    const err = new Error("ownerId is required");
    err.status = 400;
    throw err;
  }

  const ext = parsed.mimeType.split("/")[1].replace("jpeg", "jpg");
  const id = randomUUID();
  const path = `sites/${ownerId}/${id}.${ext}`;
  const file = adminBucket.file(path);

  await file.save(parsed.buffer, { metadata: { contentType: parsed.mimeType } });
  await file.makePublic();

  const imageUrl = `https://storage.googleapis.com/${adminBucket.name}/${path}`;
  // MVP: reuse the same URL as the thumbnail. A production build should
  // generate a resized thumbnail (e.g. via a Storage-triggered Cloud
  // Function or an image CDN) and store that URL separately.
  return { id, imageUrl, thumbUrl: imageUrl };
}
