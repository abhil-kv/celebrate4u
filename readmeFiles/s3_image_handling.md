# STEP 9: Image Upload to S3 (Presigned URLs) + Image Editing

Complete implementation guide: what you configure (AWS/MinIO), backend (Express + TS + Mongoose + sharp), frontend (Next.js + Zustand), editor integration, cleanup, tests and troubleshooting.

> Assumes Steps 1 to 8 are done: Express hosts Next, `requireAuth` sets `req.user.id`, a `Draft` model exists, the Zustand editor store has a command/undo system, and a frontend `api` helper (fetch with cookies + CSRF) exists from Step 3. Adapt names if yours differ.

---

## 0. How the flow works

```
Browser                         Node/Express                       S3 (private bucket)
  | 1. pick/drop file               |                                   |
  | 2. validate + HEIC->JPG + compress (client)                         |
  | 3. POST /api/uploads/presign -->| auth, draft owner, quota, mime    |
  |                                 | create Asset(pending)             |
  |<-- {assetId, uploadUrl} --------| presigned PUT -> tmp/<user>/<id>  |
  | 4. PUT file (XHR, progress) ------------------------------------->  |  (bytes never touch Node)
  | 5. POST /api/uploads/confirm -->| HeadObject (size check)           |
  |                                 | GetObject -> verify magic bytes   |
  |                                 | sharp: rotate, strip EXIF, WebP   |
  |                                 | PutObject assets/.../<id>.webp    |
  |                                 | PutObject assets/.../<id>_thumb   |
  |                                 | delete tmp object, Asset=ready    |
  |<-- {url, thumbUrl, w, h, ...} --|                                   |
  | 6. write into element.image metadata (undoable command)             |
  | 7. render from CDN url  <---------------- CloudFront ---------------|
```

Key decisions:
- **Raw upload goes to `tmp/`** (auto-expires in 1 day), **processed output goes to `assets/`**. Only `assets/*` is ever publicly served.
- **Server re-verifies everything at confirm** (size, real file type by magic bytes, pixel limit). Never trust the client.
- **Removing an image from an element does NOT delete it from S3** (that would break undo). Orphans are cleaned by a daily job.
- **HEIC is converted in the browser** (sharp's prebuilt binaries don't decode HEIC).

---

## 1. WHAT YOU NEED TO SET UP (your side)

### 1.1 Local development with MinIO (recommended first)

Add to `docker-compose.yml`:

```yaml
services:
  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    ports: ["9000:9000", "9001:9001"]
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
      # allow browser PUT from the app origin
      MINIO_API_CORS_ALLOW_ORIGIN: "http://localhost:3000"
    volumes: [minio_data:/data]

  minio-init:
    image: minio/mc:latest
    depends_on: [minio]
    entrypoint: >
      /bin/sh -c "
      until mc alias set local http://minio:9000 minioadmin minioadmin; do sleep 1; done;
      mc mb -p local/invitations-dev;
      mc anonymous set download local/invitations-dev/assets;
      mc ilm rule add --expire-days 1 --prefix tmp/ local/invitations-dev;
      exit 0;
      "
volumes:
  minio_data:
```

Local `.env`:
```
AWS_REGION=us-east-1
S3_BUCKET=invitations-dev
S3_ENDPOINT=http://minio:9000            # used by Node inside docker (use http://localhost:9000 if Node runs on host)
S3_PUBLIC_ENDPOINT=http://localhost:9000 # what the BROWSER can reach (embedded in presigned URLs)
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
CDN_BASE_URL=http://localhost:9000/invitations-dev
```
`mc anonymous set download .../assets` makes only `assets/*` publicly readable (so `tmp/` stays private).

### 1.2 AWS setup (staging/production)

Pick the region closest to your guests (e.g. `ap-south-1` Mumbai for India). Replace names below.

**A. Create the bucket (private)**
```bash
BUCKET=invitations-prod-<your-unique-suffix>
REGION=ap-south-1

aws s3api create-bucket --bucket $BUCKET --region $REGION \
  --create-bucket-configuration LocationConstraint=$REGION

# keep everything private; CloudFront will read it via OAC
aws s3api put-public-access-block --bucket $BUCKET --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

# default encryption
aws s3api put-bucket-encryption --bucket $BUCKET --server-side-encryption-configuration \
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'
```
(Leave versioning off and ACLs disabled, "Bucket owner enforced", the default.)

**B. CORS** (required, the browser PUTs directly to S3). Save as `cors.json`:
```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://yourdomain.com", "https://www.yourdomain.com", "http://localhost:3000"],
      "AllowedMethods": ["PUT", "GET", "HEAD"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```
```bash
aws s3api put-bucket-cors --bucket $BUCKET --cors-configuration file://cors.json
```
Remove `http://localhost:3000` from the production bucket once you go live.

**C. Lifecycle rule** for raw uploads. Save as `lifecycle.json`:
```json
{
  "Rules": [
    {
      "ID": "expire-tmp-uploads",
      "Status": "Enabled",
      "Filter": { "Prefix": "tmp/" },
      "Expiration": { "Days": 1 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 1 }
    }
  ]
}
```
```bash
aws s3api put-bucket-lifecycle-configuration --bucket $BUCKET --lifecycle-configuration file://lifecycle.json
```

**D. IAM permissions for the app.**
- Local/dev: create an IAM user (programmatic access) and attach the policy below. Put the keys in `.env`.
- Production (EC2/ECS/EKS/Lambda): attach the policy to the **instance/task role** and leave `AWS_ACCESS_KEY_ID/SECRET` unset; the SDK uses the role automatically (preferred, no long-lived keys).

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ObjectAccess",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject", "s3:PutObjectTagging"],
      "Resource": "arn:aws:s3:::invitations-prod-<suffix>/*"
    },
    {
      "Sid": "ListForHeadAndCleanup",
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::invitations-prod-<suffix>"
    }
  ]
}
```
The presigned URL inherits these permissions, so the signer needs `PutObject` on `tmp/*`.

**E. CloudFront in front of `assets/*` (production)**
1. CloudFront > Create distribution > Origin = your S3 bucket (REST endpoint, not the website endpoint).
2. Origin access = **Origin access control (OAC)**, create a new OAC (sign requests: always). CloudFront shows a bucket policy; copy it.
3. Behavior: path pattern `assets/*`, viewer protocol "Redirect HTTP to HTTPS", cache policy **CachingOptimized**, compress on. (Do **not** create a behavior for `tmp/*`, so raw uploads can never be served.)
4. Add the bucket policy (replace placeholders):
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "AllowCloudFrontRead",
    "Effect": "Allow",
    "Principal": { "Service": "cloudfront.amazonaws.com" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::invitations-prod-<suffix>/assets/*",
    "Condition": { "StringEquals": { "AWS:SourceArn": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<DIST_ID>" } }
  }]
}
```
5. Optional custom domain `cdn.yourdomain.com`: request an ACM certificate **in us-east-1**, add it to the distribution, create a CNAME/alias DNS record.
6. Set `CDN_BASE_URL=https://cdn.yourdomain.com` (or `https://dxxxx.cloudfront.net`). Objects are served at `${CDN_BASE_URL}/assets/<userId>/<draftId>/<assetId>.webp`.

**F. Quick AWS test without CloudFront (staging only, not for production):** turn off "Block public policy" and add a public-read policy for `assets/*` only; set `CDN_BASE_URL=https://<bucket>.s3.<region>.amazonaws.com`.

**G. Housekeeping:** set an AWS Budget alert; enable S3 server access logs or CloudTrail data events if you need auditing.

### 1.3 Environment variables (add to Zod env schema + `.env.example`)

| Variable | Example | Notes |
|---|---|---|
| `AWS_REGION` | `ap-south-1` | |
| `S3_BUCKET` | `invitations-prod-xxxx` | |
| `S3_ENDPOINT` | *(empty on AWS)* | MinIO internal URL in dev |
| `S3_PUBLIC_ENDPOINT` | *(empty on AWS)* | MinIO browser-reachable URL in dev |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | | empty in prod if using an IAM role |
| `CDN_BASE_URL` | `https://cdn.yourdomain.com` | no trailing slash |
| `UPLOAD_MAX_IMAGE_MB` | `10` | |
| `UPLOAD_MAX_AUDIO_MB` | `10` | |
| `USER_STORAGE_QUOTA_MB` | `500` | per user |
| `MAX_ASSETS_PER_DRAFT` | `60` | |
| `PRESIGN_TTL_SECONDS` | `300` | |

### 1.4 Other config you must touch

**Helmet CSP** (otherwise the browser blocks the PUT and the image display):
```ts
// server.ts
const s3Origin = new URL(env.S3_PUBLIC_ENDPOINT || `https://${env.S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com`).origin;
const cdnOrigin = new URL(env.CDN_BASE_URL).origin;

helmet.contentSecurityPolicy({
  directives: {
    // keep your existing Next.js directives and ADD:
    "img-src": ["'self'", "data:", "blob:", cdnOrigin],
    "connect-src": ["'self'", s3Origin],
    "media-src": ["'self'", "blob:", cdnOrigin],
  },
});
```
`blob:` is needed for the instant local preview (`URL.createObjectURL`).

**Next.js** `next.config.js`, only if you use `next/image` for CDN images:
```js
images: { remotePatterns: [{ protocol: 'https', hostname: 'cdn.yourdomain.com' }] }
```
(The editor and templates use plain `<img>` with percent layouts, so this is optional.)

---

## 2. BACKEND IMPLEMENTATION

### 2.1 Install
```bash
npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner sharp file-type zod node-cron -w apps/server
npm i -D @types/node-cron -w apps/server
```
`file-type` v19+ is ESM-only, so it's loaded with a dynamic `import()` below (works in a CommonJS TS build).

### 2.2 File layout
```
apps/server/src/
  lib/s3.ts
  lib/uploadConfig.ts
  models/Asset.ts
  services/imageProcessor.ts
  services/assets.ts          (dto, key builders, promote, collect ids)
  api/uploads.routes.ts
  jobs/cleanupAssets.ts
```

### 2.3 `lib/uploadConfig.ts`
```ts
import { env } from "../env";

export const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp"] as const;
export const AUDIO_MIME = ["audio/mpeg", "audio/mp4", "audio/x-m4a"] as const;

export const MAX_IMAGE_BYTES = env.UPLOAD_MAX_IMAGE_MB * 1024 * 1024;
export const MAX_AUDIO_BYTES = env.UPLOAD_MAX_AUDIO_MB * 1024 * 1024;
export const QUOTA_BYTES = env.USER_STORAGE_QUOTA_MB * 1024 * 1024;

export const MIN_IMAGE_SIDE = 400;          // px, reject tiny images
export const MAX_INPUT_PIXELS = 40_000_000; // decompression-bomb guard

export const extFromMime = (m: string) =>
  ({ "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a" } as Record<string, string>)[m] ?? "bin";
```

### 2.4 `lib/s3.ts` (two clients, see note)
```ts
import { S3Client } from "@aws-sdk/client-s3";
import { env } from "../env";

const credentials =
  env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
    ? { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY }
    : undefined; // falls back to the default chain (IAM role) in production

const common = {
  region: env.AWS_REGION,
  credentials,
  forcePathStyle: !!env.S3_ENDPOINT, // MinIO needs path-style
  // Newer SDK versions add CRC32 checksum params to presigned URLs, which breaks
  // browser PUTs and MinIO. Only compute checksums when an operation requires it.
  requestChecksumCalculation: "WHEN_REQUIRED" as const,
  responseChecksumValidation: "WHEN_REQUIRED" as const,
};

// Server-side operations (Head/Get/Put/Delete): can use the internal docker hostname.
export const s3 = new S3Client({ ...common, endpoint: env.S3_ENDPOINT || undefined });

// Used ONLY to sign URLs the browser will call: the host must be reachable from the browser.
export const s3Signer = new S3Client({
  ...common,
  endpoint: env.S3_PUBLIC_ENDPOINT || env.S3_ENDPOINT || undefined,
});

export const Bucket = env.S3_BUCKET;
export const cdnUrl = (key: string) => `${env.CDN_BASE_URL}/${key}`;
```
> Why two clients: in Docker, Node reaches MinIO at `http://minio:9000` but the browser must use `http://localhost:9000`. The signed host must match the host the browser calls. On AWS both are the same (leave both endpoint vars empty).

### 2.5 `models/Asset.ts`
```ts
import { Schema, model, Types } from "mongoose";

const AssetSchema = new Schema(
  {
    assetId: { type: String, required: true, unique: true, index: true }, // uuid, used in S3 keys
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    draftId: { type: Types.ObjectId, ref: "Draft", index: true },
    invitationId: { type: Types.ObjectId, ref: "Invitation", index: true },
    kind: { type: String, enum: ["image", "audio"], default: "image" },
    status: { type: String, enum: ["pending", "ready", "published", "failed"], default: "pending", index: true },
    originalName: String,
    mime: String,
    declaredSize: Number, // what the client announced at presign
    bytes: { type: Number, default: 0 }, // final stored size (full + thumb), for quota
    rawKey: String,
    key: String,
    thumbKey: String,
    url: String,
    thumbUrl: String,
    width: Number,
    height: Number,
    orientation: { type: String, enum: ["landscape", "portrait", "square"] },
    dominantColor: String, // hex, used later for palette suggestions
  },
  { timestamps: true }
);

export const Asset = model("Asset", AssetSchema);
```

### 2.6 `services/imageProcessor.ts`
```ts
import sharp from "sharp";
import { IMAGE_MIME, MAX_INPUT_PIXELS, MIN_IMAGE_SIDE } from "../lib/uploadConfig";
import { HttpError } from "../lib/errors";

export type ProcessedImage = {
  full: Buffer; thumb: Buffer;
  width: number; height: number;
  orientation: "landscape" | "portrait" | "square";
  dominantColor: string;
};

export async function assertRealImage(raw: Buffer) {
  const { fileTypeFromBuffer } = await import("file-type");
  const ft = await fileTypeFromBuffer(raw);
  if (!ft || !(IMAGE_MIME as readonly string[]).includes(ft.mime)) {
    throw new HttpError(415, "Unsupported or corrupted image");
  }
}

const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");

export async function processImage(raw: Buffer): Promise<ProcessedImage> {
  await assertRealImage(raw);

  // .rotate() with no args applies EXIF orientation; sharp strips all metadata (incl. GPS) on output by default.
  const base = sharp(raw, { failOn: "error", limitInputPixels: MAX_INPUT_PIXELS }).rotate();

  const [fullRes, thumb, stats] = await Promise.all([
    base.clone().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 }).toBuffer({ resolveWithObject: true }),
    base.clone().resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 75 }).toBuffer(),
    base.clone().stats(),
  ]);

  const { width, height } = fullRes.info;
  if (Math.min(width, height) < MIN_IMAGE_SIDE) {
    throw new HttpError(422, `Image is too small (minimum ${MIN_IMAGE_SIDE}px on the shortest side)`);
  }

  const ratio = width / height;
  const orientation = ratio > 1.05 ? "landscape" : ratio < 0.95 ? "portrait" : "square";
  const d = stats.dominant;

  return { full: fullRes.data, thumb, width, height, orientation, dominantColor: toHex(d.r, d.g, d.b) };
}
```

### 2.7 `services/assets.ts`
```ts
import { Asset } from "../models/Asset";
import { cdnUrl } from "../lib/s3";

export const rawKeyFor = (userId: string, assetId: string) => `tmp/${userId}/${assetId}`;
export const finalKeyFor = (userId: string, draftId: string, assetId: string, ext = "webp") =>
  `assets/${userId}/${draftId}/${assetId}.${ext}`;
export const thumbKeyFor = (userId: string, draftId: string, assetId: string) =>
  `assets/${userId}/${draftId}/${assetId}_thumb.webp`;

export function toDto(a: any) {
  return {
    assetId: a.assetId, kind: a.kind, status: a.status,
    key: a.key, url: a.url, thumbUrl: a.thumbUrl,
    width: a.width, height: a.height, orientation: a.orientation,
    dominantColor: a.dominantColor, bytes: a.bytes, mime: a.mime, originalName: a.originalName,
  };
}

/** Every asset id referenced anywhere in an invitation's metadata. */
export function collectAssetIds(meta: any): string[] {
  const ids = new Set<string>();
  for (const s of meta?.sections ?? []) {
    for (const e of s.elements ?? []) if (e.image?.assetId) ids.add(e.image.assetId);
  }
  if (meta?.music?.assetId) ids.add(meta.music.assetId);
  if (meta?.seo?.ogImageAssetId) ids.add(meta.seo.ogImageAssetId);
  return [...ids];
}

/** Called from Step 11 (submit/update): marks used assets as published so cleanup never deletes them. */
export async function promoteAssets(userId: string, invitationId: string, assetIds: string[]) {
  if (!assetIds.length) return;
  await Asset.updateMany(
    { userId, assetId: { $in: assetIds }, status: { $in: ["ready", "published"] } },
    { $set: { status: "published", invitationId } }
  );
}
```

### 2.8 `api/uploads.routes.ts`
```ts
import { Router } from "express";
import { randomUUID } from "crypto";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { PutObjectCommand, HeadObjectCommand, GetObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { HttpError } from "../lib/errors";
import { env } from "../env";
import { s3, s3Signer, Bucket, cdnUrl } from "../lib/s3";
import { Asset } from "../models/Asset";
import { Draft } from "../models/Draft";
import {
  IMAGE_MIME, AUDIO_MIME, MAX_IMAGE_BYTES, MAX_AUDIO_BYTES, QUOTA_BYTES, extFromMime,
} from "../lib/uploadConfig";
import { processImage } from "../services/imageProcessor";
import { rawKeyFor, finalKeyFor, thumbKeyFor, toDto } from "../services/assets";

const router = Router();
router.use(requireAuth);

const presignLimiter = rateLimit({
  windowMs: 60_000, limit: 60, standardHeaders: true,
  keyGenerator: (req) => (req as any).user.id, // per user, not per IP
});

const PresignBody = z.object({
  fileName: z.string().min(1).max(200),
  mimeType: z.string().min(3).max(100),
  size: z.number().int().positive(),
  draftId: z.string().regex(/^[a-f\d]{24}$/i),
  kind: z.enum(["image", "audio"]).default("image"),
});
const ConfirmBody = z.object({ assetId: z.string().uuid() });

async function bodyToBuffer(key: string) {
  const out = await s3.send(new GetObjectCommand({ Bucket, Key: key }));
  return Buffer.from(await out.Body!.transformToByteArray());
}

/* ---------- 1. PRESIGN ---------- */
router.post("/presign", presignLimiter, validate(PresignBody), async (req, res, next) => {
  try {
    const userId: string = (req as any).user.id;
    const { fileName, mimeType, size, draftId, kind } = req.body as z.infer<typeof PresignBody>;

    const draft = await Draft.findOne({ _id: draftId, userId }).select("_id");
    if (!draft) throw new HttpError(404, "Draft not found");

    const allowed = kind === "image" ? (IMAGE_MIME as readonly string[]) : (AUDIO_MIME as readonly string[]);
    if (!allowed.includes(mimeType)) throw new HttpError(415, `File type ${mimeType} is not allowed`);

    const maxBytes = kind === "image" ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;
    if (size > maxBytes) throw new HttpError(413, `File too large (max ${maxBytes / 1024 / 1024} MB)`);

    // quota + per-draft count
    const [usage] = await Asset.aggregate([
      { $match: { userId: new (require("mongoose").Types.ObjectId)(userId), status: { $in: ["ready", "published"] } } },
      { $group: { _id: null, total: { $sum: "$bytes" } } },
    ]);
    if ((usage?.total ?? 0) + size > QUOTA_BYTES) throw new HttpError(403, "Storage quota exceeded");

    const countInDraft = await Asset.countDocuments({ userId, draftId, status: { $in: ["pending", "ready"] } });
    if (countInDraft >= env.MAX_ASSETS_PER_DRAFT) throw new HttpError(403, "Too many files in this invitation");

    const assetId = randomUUID();
    const rawKey = rawKeyFor(userId, assetId);

    await Asset.create({
      assetId, userId, draftId, kind, status: "pending",
      originalName: fileName.slice(0, 200), mime: mimeType, declaredSize: size, rawKey,
    });

    const uploadUrl = await getSignedUrl(
      s3Signer,
      new PutObjectCommand({ Bucket, Key: rawKey, ContentType: mimeType, ContentLength: size }),
      { expiresIn: env.PRESIGN_TTL_SECONDS, signableHeaders: new Set(["content-type", "content-length"]) }
    );

    res.json({
      assetId, uploadUrl, method: "PUT",
      headers: { "Content-Type": mimeType }, // the client MUST send exactly this
      expiresIn: env.PRESIGN_TTL_SECONDS,
    });
  } catch (e) { next(e); }
});

/* ---------- 2. CONFIRM + PROCESS ---------- */
router.post("/confirm", validate(ConfirmBody), async (req, res, next) => {
  const userId: string = (req as any).user.id;
  const { assetId } = req.body as z.infer<typeof ConfirmBody>;
  const asset = await Asset.findOne({ assetId, userId });
  try {
    if (!asset) throw new HttpError(404, "Asset not found");
    if (asset.status === "ready" || asset.status === "published") return res.json(toDto(asset)); // idempotent
    if (asset.status !== "pending") throw new HttpError(409, "Upload can no longer be confirmed");

    // verify the object really exists and matches what was announced
    let head;
    try { head = await s3.send(new HeadObjectCommand({ Bucket, Key: asset.rawKey! })); }
    catch (e: any) {
      if (e.name === "NotFound" || e.$metadata?.httpStatusCode === 404) throw new HttpError(409, "Upload not found in storage");
      throw e;
    }
    const limit = asset.kind === "image" ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;
    const actual = head.ContentLength ?? 0;
    if (actual === 0 || actual > limit || actual !== asset.declaredSize) throw new HttpError(422, "Uploaded file size mismatch");

    const raw = await bodyToBuffer(asset.rawKey!);
    const draftId = String(asset.draftId);
    const cache = "public, max-age=31536000, immutable";

    if (asset.kind === "image") {
      const p = await processImage(raw);
      const key = finalKeyFor(userId, draftId, assetId);
      const thumbKey = thumbKeyFor(userId, draftId, assetId);
      await Promise.all([
        s3.send(new PutObjectCommand({ Bucket, Key: key, Body: p.full, ContentType: "image/webp", CacheControl: cache })),
        s3.send(new PutObjectCommand({ Bucket, Key: thumbKey, Body: p.thumb, ContentType: "image/webp", CacheControl: cache })),
      ]);
      Object.assign(asset, {
        key, thumbKey, url: cdnUrl(key), thumbUrl: cdnUrl(thumbKey),
        width: p.width, height: p.height, orientation: p.orientation, dominantColor: p.dominantColor,
        bytes: p.full.length + p.thumb.length, mime: "image/webp",
      });
    } else {
      const { fileTypeFromBuffer } = await import("file-type");
      const ft = await fileTypeFromBuffer(raw);
      if (!ft || !(AUDIO_MIME as readonly string[]).includes(ft.mime) && ft.mime !== "audio/mpeg") {
        throw new HttpError(415, "Unsupported audio file");
      }
      const key = finalKeyFor(userId, draftId, assetId, extFromMime(asset.mime!));
      await s3.send(new PutObjectCommand({ Bucket, Key: key, Body: raw, ContentType: asset.mime!, CacheControl: cache }));
      Object.assign(asset, { key, url: cdnUrl(key), bytes: raw.length });
    }

    asset.status = "ready";
    await asset.save();

    // raw object is no longer needed (lifecycle would also remove it within a day)
    await s3.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects: [{ Key: asset.rawKey! }] } })).catch(() => {});
    res.json(toDto(asset));
  } catch (e) {
    if (asset && asset.status === "pending") {
      asset.status = "failed"; await asset.save().catch(() => {});
      await s3.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects: [{ Key: asset.rawKey! }] } })).catch(() => {});
    }
    next(e);
  }
});

/* ---------- 3. LIST (media library for a draft) ---------- */
router.get("/", async (req, res, next) => {
  try {
    const userId = (req as any).user.id;
    const draftId = String(req.query.draftId ?? "");
    if (!/^[a-f\d]{24}$/i.test(draftId)) throw new HttpError(400, "draftId required");
    const items = await Asset.find({ userId, draftId, status: { $in: ["ready", "published"] } }).sort({ createdAt: -1 }).limit(200);
    res.json(items.map(toDto));
  } catch (e) { next(e); }
});

/* ---------- 4. DELETE ---------- */
router.delete("/:assetId", async (req, res, next) => {
  try {
    const userId = (req as any).user.id;
    const asset = await Asset.findOne({ assetId: req.params.assetId, userId });
    if (!asset) throw new HttpError(404, "Asset not found");
    if (asset.status === "published") throw new HttpError(409, "This file is used by a published invitation");

    const keys = [asset.rawKey, asset.key, asset.thumbKey].filter(Boolean) as string[];
    if (keys.length) await s3.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects: keys.map((Key) => ({ Key })) } }));
    await asset.deleteOne();
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;
```
Mount it: `app.use("/api/uploads", uploadsRouter);`

> Hard size enforcement alternative: use `createPresignedPost` from `@aws-sdk/s3-presigned-post` with a `content-length-range` condition. The signed `ContentLength` above plus the `HeadObject` re-check at confirm gives equivalent protection and keeps a simple PUT flow.

### 2.9 `jobs/cleanupAssets.ts` (orphan cleanup)
```ts
import cron from "node-cron";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { Asset } from "../models/Asset";
import { Draft } from "../models/Draft";
import { Invitation } from "../models/Invitation";
import { s3, Bucket } from "../lib/s3";
import { logger } from "../lib/logger";

const DAY = 86_400_000;

async function isReferenced(assetId: string) {
  const q = (field: string) => ({ [field]: assetId });
  const [d, i] = await Promise.all([
    Draft.exists({ $or: [q("metadata.sections.elements.image.assetId"), q("metadata.music.assetId"), q("metadata.seo.ogImageAssetId")] }),
    Invitation.exists({ $or: [q("metadata.sections.elements.image.assetId"), q("metadata.music.assetId"), q("metadata.seo.ogImageAssetId")] }),
  ]);
  return !!(d || i);
}

async function removeFromS3(keys: string[]) {
  if (keys.length) await s3.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects: keys.map((Key) => ({ Key })) } }));
}

export async function cleanupAssets() {
  // 1. stale pending/failed (never confirmed)
  const stale = await Asset.find({ status: { $in: ["pending", "failed"] }, createdAt: { $lt: new Date(Date.now() - DAY) } }).limit(500);
  for (const a of stale) {
    await removeFromS3([a.rawKey, a.key, a.thumbKey].filter(Boolean) as string[]).catch(() => {});
    await a.deleteOne();
  }
  // 2. ready but unreferenced for 7+ days (replaced/removed images; kept this long to allow undo)
  const idle = await Asset.find({ status: "ready", updatedAt: { $lt: new Date(Date.now() - 7 * DAY) } }).limit(500);
  let removed = 0;
  for (const a of idle) {
    if (await isReferenced(a.assetId)) { a.updatedAt = new Date(); await a.save(); continue; } // touch so it isn't rechecked daily
    await removeFromS3([a.key, a.thumbKey].filter(Boolean) as string[]).catch(() => {});
    await a.deleteOne(); removed++;
  }
  logger.info({ stale: stale.length, orphans: removed }, "asset cleanup done");
}

export const scheduleAssetCleanup = () => cron.schedule("30 3 * * *", () => cleanupAssets().catch((e) => logger.error(e)));
```
Call `scheduleAssetCleanup()` once after DB connect in `server.ts`. If you run multiple server instances, run this from one instance or a separate worker/cron.

---

## 3. FRONTEND IMPLEMENTATION

### 3.1 Install
```bash
npm i browser-image-compression heic2any react-dropzone react-easy-crop @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities -w apps/server/web
```

### 3.2 File layout
```
web/lib/upload/
  config.ts  prepare.ts  uploadAsset.ts  uploadStore.ts  useAssetUpload.ts  assetToImage.ts
web/editor/components/
  ImageDropZone.tsx  FocalPointPicker.tsx  CropDialog.tsx  ImageProperties.tsx
  GalleryUploader.tsx  MediaLibrary.tsx
web/components/template/elements/ImageElement.tsx   (update)
```

### 3.3 `lib/upload/config.ts`
```ts
export const ACCEPT_IMAGES = {
  "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"],
  "image/heic": [".heic"], "image/heif": [".heif"],
};
export const MAX_IMAGE_MB = 10;           // must match UPLOAD_MAX_IMAGE_MB
export const MIN_SIDE_PX = 400;           // must match MIN_IMAGE_SIDE
export const MAX_CONCURRENT_UPLOADS = 3;
```

### 3.4 `lib/upload/prepare.ts` (validate, HEIC, compress)
```ts
import { MAX_IMAGE_MB, MIN_SIDE_PX } from "./config";

export class UploadError extends Error {}

const isHeic = (f: File) => /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

export function readDimensions(file: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new UploadError("This file is not a readable image")); };
    img.src = url;
  });
}

export async function prepareImage(input: File): Promise<File> {
  let file = input;

  if (isHeic(file)) {
    const heic2any = (await import("heic2any")).default; // lazy: heavy
    const out = (await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 })) as Blob;
    file = new File([Array.isArray(out) ? out[0] : out], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
  }

  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new UploadError("Please choose a JPG, PNG, WebP or HEIC image");

  const { width, height } = await readDimensions(file);
  if (Math.min(width, height) < MIN_SIDE_PX) throw new UploadError(`Image is too small (minimum ${MIN_SIDE_PX}px on the shortest side)`);

  if (file.size > 1.5 * 1024 * 1024 || Math.max(width, height) > 3000) {
    const imageCompression = (await import("browser-image-compression")).default;
    file = await imageCompression(file, { maxSizeMB: 4, maxWidthOrHeight: 3000, useWebWorker: true, initialQuality: 0.85 });
  }

  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new UploadError(`File is larger than ${MAX_IMAGE_MB} MB`);
  return file;
}
```

### 3.5 `lib/upload/uploadAsset.ts`
```ts
import { api } from "@/lib/api"; // your fetch wrapper from Step 3 (credentials: include, CSRF header)

export type AssetDto = {
  assetId: string; kind: "image" | "audio"; key: string; url: string; thumbUrl?: string;
  width?: number; height?: number; orientation?: "landscape" | "portrait" | "square";
  dominantColor?: string; bytes: number; mime: string;
};

type Presign = { assetId: string; uploadUrl: string; headers: Record<string, string> };

function putWithProgress(url: string, file: Blob, headers: Record<string, string>,
  onProgress?: (pct: number) => void, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();            // fetch() cannot report upload progress
    xhr.open("PUT", url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`S3 upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort());
    xhr.send(file);
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let attempt = 0;
  for (;;) {
    try { return await fn(); }
    catch (e: any) {
      if (e?.name === "AbortError" || attempt >= retries) throw e;
      await new Promise((r) => setTimeout(r, 800 * 2 ** attempt++)); // 0.8s, 1.6s
    }
  }
}

export async function uploadAsset(opts: {
  file: File; draftId: string; kind?: "image" | "audio";
  onProgress?: (pct: number) => void; onPhase?: (p: "uploading" | "processing") => void; signal?: AbortSignal;
}): Promise<AssetDto> {
  const { file, draftId, kind = "image", onProgress, onPhase, signal } = opts;

  // presign + PUT retried together: a fresh URL each attempt avoids expiry problems
  const assetId = await withRetry(async () => {
    onPhase?.("uploading");
    const p = await api.post<Presign>("/uploads/presign",
      { fileName: file.name, mimeType: file.type, size: file.size, draftId, kind }, { signal });
    await putWithProgress(p.uploadUrl, file, p.headers, onProgress, signal);
    return p.assetId;
  });

  onPhase?.("processing");
  return withRetry(() => api.post<AssetDto>("/uploads/confirm", { assetId }, { signal }));
}
```
Note: `api.post` must throw on non-2xx and surface the server's `message`, and must not retry 4xx automatically. Adjust `withRetry` to skip retries when `e.status` is 400 to 499 if your `api` exposes it.

### 3.6 `lib/upload/uploadStore.ts` (transient, NOT persisted)
```ts
import { create } from "zustand";

export type UploadItem = {
  id: string; name: string; previewUrl: string; progress: number;
  status: "preparing" | "uploading" | "processing" | "done" | "error"; error?: string;
  controller?: AbortController;
};

type S = {
  items: Record<string, UploadItem>;
  byElement: Record<string, string>;       // elementId -> upload id (for showing preview on the canvas)
  add: (i: UploadItem, elementId?: string) => void;
  patch: (id: string, p: Partial<UploadItem>) => void;
  remove: (id: string) => void;
  hasActive: () => boolean;
};

export const useUploadStore = create<S>((set, get) => ({
  items: {}, byElement: {},
  add: (i, elementId) => set((s) => ({ items: { ...s.items, [i.id]: i }, byElement: elementId ? { ...s.byElement, [elementId]: i.id } : s.byElement })),
  patch: (id, p) => set((s) => (s.items[id] ? { items: { ...s.items, [id]: { ...s.items[id], ...p } } } : s)),
  remove: (id) => set((s) => {
    const { [id]: gone, ...items } = s.items;
    if (gone?.previewUrl) URL.revokeObjectURL(gone.previewUrl);
    const byElement = Object.fromEntries(Object.entries(s.byElement).filter(([, v]) => v !== id));
    return { items, byElement };
  }),
  hasActive: () => Object.values(get().items).some((i) => ["preparing", "uploading", "processing"].includes(i.status)),
}));
```
Keep this out of localStorage on purpose: blob URLs die on reload. If the tab reloads mid-upload the slot simply stays empty, which is safe. The Submit checklist (Step 11) must call `hasActive()` and block while true; also add a `beforeunload` guard.

### 3.7 `lib/upload/assetToImage.ts`
```ts
import type { AssetDto } from "./uploadAsset";

/** Maps an uploaded asset into the metadata `image` object, keeping the user's existing styling on replace. */
export function assetToImage(a: AssetDto, prev?: any) {
  return {
    assetId: a.assetId, s3Key: a.key, url: a.url, thumbUrl: a.thumbUrl,
    naturalWidth: a.width, naturalHeight: a.height, orientation: a.orientation,
    fit: prev?.fit ?? "cover",
    focalPoint: prev?.focalPoint ?? { x: 0.5, y: 0.5 },
    crop: undefined,                         // new picture, old crop no longer applies
    shape: prev?.shape ?? "rect",
    alt: prev?.alt ?? "",
    filter: prev?.filter,
  };
}
```

### 3.8 `lib/upload/useAssetUpload.ts`
```ts
"use client";
import { useCallback } from "react";
import { toast } from "@/components/ui/toast";
import { prepareImage, UploadError } from "./prepare";
import { uploadAsset, AssetDto } from "./uploadAsset";
import { useUploadStore } from "./uploadStore";

export function useAssetUpload(draftId: string) {
  const { add, patch, remove } = useUploadStore.getState();

  const upload = useCallback(async (file: File, opts?: { elementId?: string; kind?: "image" | "audio" }): Promise<AssetDto | null> => {
    const id = crypto.randomUUID();
    const controller = new AbortController();
    const preview = opts?.kind === "audio" ? "" : URL.createObjectURL(file); // instant local preview
    add({ id, name: file.name, previewUrl: preview, progress: 0, status: "preparing", controller }, opts?.elementId);
    try {
      const prepared = opts?.kind === "audio" ? file : await prepareImage(file);
      const asset = await uploadAsset({
        file: prepared, draftId, kind: opts?.kind, signal: controller.signal,
        onProgress: (p) => patch(id, { progress: p, status: "uploading" }),
        onPhase: (ph) => patch(id, { status: ph }),
      });
      patch(id, { status: "done", progress: 100 });
      return asset;                                  // caller commits it to metadata, then calls finish(id)
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        const msg = e instanceof UploadError ? e.message : e?.message ?? "Upload failed";
        patch(id, { status: "error", error: msg });
        toast.error(msg);
      }
      remove(id);
      return null;
    }
  }, [draftId]);

  const finish = useCallback((uploadId: string) => remove(uploadId), []);
  return { upload, finish };
}
```
> Simplest pattern: after `upload()` resolves, the caller commits `assetToImage(asset)` to the store and the upload item is removed in a `finally`. The element switches from the blob preview to the CDN URL in the same render; preload the CDN image first to avoid a flash (see `ImageElement`).

### 3.9 Editor store action (add to your Zustand editor store)
```ts
// editorStore.ts: use YOUR existing command/history helper. Pseudocode shape:
setElementImage: (elementId: string, patch: Partial<ImageData> | null, label = "Update image") =>
  get().execute({                       // command pushes undo entry
    label,
    apply: (meta) => updateElement(meta, elementId, (el) =>
      patch === null ? { ...el, image: { ...el.image, assetId: undefined, url: undefined, thumbUrl: undefined, s3Key: undefined } }
                     : { ...el, image: { ...el.image, ...patch } }),
  }),
```
Rules:
- **Delete image** = clear the element's image fields (slot becomes empty/placeholder). It does **not** call `DELETE /api/uploads/:id` (so Undo works).
- Property changes (alt, focal point, shape, filters) should be **coalesced** into one undo step per drag/slider gesture (commit on pointer-up).

### 3.10 `ImageDropZone.tsx` (generic: placeholder slot, replace button, drag-drop)
```tsx
"use client";
import { useDropzone } from "react-dropzone";
import { ACCEPT_IMAGES, MAX_IMAGE_MB } from "@/lib/upload/config";
import { useAssetUpload } from "@/lib/upload/useAssetUpload";
import { assetToImage } from "@/lib/upload/assetToImage";
import { useEditorStore } from "@/editor/store";
import { useUploadStore } from "@/lib/upload/uploadStore";

export function ImageDropZone({ draftId, elementId, current, children, className }:
  { draftId: string; elementId: string; current?: any; children?: React.ReactNode; className?: string }) {
  const setImage = useEditorStore((s) => s.setElementImage);
  const { upload } = useAssetUpload(draftId);
  const pending = useUploadStore((s) => { const id = s.byElement[elementId]; return id ? s.items[id] : undefined; });

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPT_IMAGES, maxFiles: 1, maxSize: 50 * 1024 * 1024, // raw limit; real limit enforced after compression
    noClick: !!current?.url, noKeyboard: false,
    onDropAccepted: async ([file]) => {
      const asset = await upload(file, { elementId });
      if (asset) setImage(elementId, assetToImage(asset, current), current?.url ? "Replace image" : "Add image");
      const id = useUploadStore.getState().byElement[elementId];
      if (id) useUploadStore.getState().remove(id);
    },
    onDropRejected: () => import("@/components/ui/toast").then(({ toast }) =>
      toast.error(`Use a JPG, PNG, WebP or HEIC image under ${MAX_IMAGE_MB} MB`)),
  });

  return (
    <div {...getRootProps({ className })} data-drag-active={isDragActive}>
      <input {...getInputProps()} aria-label="Upload image" />
      {children}
      {pending && (
        <div className="absolute inset-0 grid place-items-center bg-black/40 text-white text-xs" aria-live="polite">
          {pending.status === "processing" ? "Processing..." : pending.status === "error" ? pending.error : `${pending.progress}%`}
          <div className="absolute bottom-0 left-0 h-1 bg-white/90" style={{ width: `${pending.progress}%` }} />
        </div>
      )}
      {!current?.url && !pending && (
        <button type="button" onClick={open} className="absolute inset-0 grid place-items-center text-sm opacity-80">
          Drop an image or click to upload
        </button>
      )}
    </div>
  );
}
```

### 3.11 `ImageElement.tsx` (render shape, fit, focal point, crop, filters, live preview)
```tsx
"use client";
import { useUploadStore } from "@/lib/upload/uploadStore";
import { ImageDropZone } from "@/editor/components/ImageDropZone";

const shapeStyle = (shape?: string): React.CSSProperties => ({
  rect: {}, rounded: { borderRadius: 16 }, circle: { borderRadius: "50%" },
  arch: { borderRadius: "999px 999px 0 0" },
  diamond: { clipPath: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)" },
  heart: { clipPath: "url(#clip-heart)" },
} as any)[shape ?? "rect"] ?? {};

const filterCss = (f?: { brightness?: number; contrast?: number; grayscale?: number }) =>
  f ? `brightness(${f.brightness ?? 1}) contrast(${f.contrast ?? 1}) grayscale(${f.grayscale ?? 0})` : undefined;

/** crop = {x,y,w,h} in % of the natural image. Shows only that region, filling the box. */
const cropStyle = (c: { x: number; y: number; w: number; h: number }): React.CSSProperties => ({
  position: "absolute", maxWidth: "none",
  width: `${10000 / c.w}%`, height: `${10000 / c.h}%`,
  left: `${(-100 * c.x) / c.w}%`, top: `${(-100 * c.y) / c.h}%`,
});

export function ImageElement({ el, mode, draftId }: { el: any; mode: "edit" | "view"; draftId: string }) {
  const img = el.image ?? {};
  const pending = useUploadStore((s) => { const id = s.byElement[el.id]; return id ? s.items[id] : undefined; });
  const src = pending?.previewUrl || img.url;

  const inner = src ? (
    <img
      src={src} alt={img.alt ?? ""} draggable={false} loading={mode === "view" ? "lazy" : "eager"} decoding="async"
      style={{
        ...(img.crop ? cropStyle(img.crop) : { width: "100%", height: "100%", objectFit: img.fit ?? "cover",
          objectPosition: `${(img.focalPoint?.x ?? 0.5) * 100}% ${(img.focalPoint?.y ?? 0.5) * 100}%` }),
        filter: filterCss(img.filter),
      }}
    />
  ) : null;

  const box = (
    <div className="relative h-full w-full overflow-hidden bg-neutral-200/60" style={shapeStyle(img.shape)}>
      {inner}
    </div>
  );

  if (mode === "view") return box;
  return <ImageDropZone draftId={draftId} elementId={el.id} current={img} className="relative h-full w-full">{box}</ImageDropZone>;
}

/** Render ONCE in the template root: shared SVG clip for the heart shape. */
export const ImageClipDefs = () => (
  <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
    <clipPath id="clip-heart" clipPathUnits="objectBoundingBox">
      <path d="M0.5,0.95 C0.1,0.65 0,0.4 0,0.28 C0,0.12 0.12,0 0.27,0 C0.37,0 0.46,0.06 0.5,0.15 C0.54,0.06 0.63,0 0.73,0 C0.88,0 1,0.12 1,0.28 C1,0.4 0.9,0.65 0.5,0.95 Z" />
    </clipPath>
  </svg>
);
```
Also remember to add `diamond` to the shared `shape` enum (Step 2) since Anniversary template 2 uses it. For `circle`/`heart`/`diamond`, offer a "Lock 1:1" toggle on resize so shapes don't distort.

### 3.12 `FocalPointPicker.tsx`
```tsx
"use client";
export function FocalPointPicker({ url, value, onChange }:
  { url: string; value: { x: number; y: number }; onChange: (v: { x: number; y: number }) => void }) {
  const set = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onChange({
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    });
  };
  return (
    <div className="relative cursor-crosshair select-none" role="slider" aria-label="Focal point"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e); }}
      onPointerMove={(e) => e.buttons === 1 && set(e)}>
      <img src={url} alt="" className="block w-full rounded" draggable={false} />
      <span className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ring-2 ring-black/40"
        style={{ left: `${value.x * 100}%`, top: `${value.y * 100}%` }} />
    </div>
  );
}
```
Commit one undo entry on pointer-up (not per move).

### 3.13 `CropDialog.tsx` (react-easy-crop, saves % crop)
```tsx
"use client";
import Cropper, { Area } from "react-easy-crop";
import { useState } from "react";

export function CropDialog({ url, aspect, initial, onSave, onClose }:
  { url: string; aspect: number; initial?: { x: number; y: number; w: number; h: number };
    onSave: (c: { x: number; y: number; w: number; h: number } | undefined) => void; onClose: () => void }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);   // percentages of the natural image

  return (
    <div role="dialog" aria-modal className="fixed inset-0 z-50 grid place-items-center bg-black/60">
      <div className="w-[min(92vw,720px)] rounded-xl bg-white p-4">
        <div className="relative h-[60vh] bg-neutral-900">
          <Cropper image={url} crop={crop} zoom={zoom} aspect={aspect}
            onCropChange={setCrop} onZoomChange={setZoom}
            onCropComplete={(areaPct) => setArea(areaPct)} />
        </div>
        <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="my-3 w-full" aria-label="Zoom" />
        <div className="flex justify-between">
          <button onClick={() => { onSave(undefined); onClose(); }}>Reset crop</button>
          <div className="flex gap-2">
            <button onClick={onClose}>Cancel</button>
            <button onClick={() => { area && onSave({ x: area.x, y: area.y, w: area.width, h: area.height }); onClose(); }}>Apply</button>
          </div>
        </div>
      </div>
    </div>
  );
}
```
Pass `aspect = elementWidthPx / elementHeightPx` of the selected element (measure from the DOM) so the cropped region exactly fills the box. Because the original is stored on S3, cropping is non-destructive (metadata only).

### 3.14 `ImageProperties.tsx` (right panel for a selected image)
Controls to include (all call `setElementImage(elementId, patch)`):
- **Replace** (opens file picker), **Remove** (clears the slot), **Pick from library** (opens `MediaLibrary`).
- **Alt text** input (required before submit), with a counter and hint.
- **Shape**: segmented control: rect, rounded, circle, arch, diamond, heart (restrict to the manifest's allowed shapes).
- **Fit**: cover / contain.
- **Focal point**: `FocalPointPicker` (hidden when a crop is set).
- **Crop**: opens `CropDialog`.
- **Filters**: brightness (0.5 to 1.5), contrast (0.5 to 1.5), grayscale (0 to 1) sliders, with Reset. (Respect template manifests that restrict filters, e.g. Groom-to-Be.)
- **Info row**: orientation badge (from `orientation`), `naturalWidth x naturalHeight`, and a low-resolution warning if the rendered size at 2x DPR exceeds natural width.
- Layer order buttons and rotation are already handled in Step 8.

### 3.15 `GalleryUploader.tsx` (multi-upload + sortable)
```tsx
"use client";
import { useDropzone } from "react-dropzone";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ACCEPT_IMAGES, MAX_CONCURRENT_UPLOADS } from "@/lib/upload/config";
import { useAssetUpload } from "@/lib/upload/useAssetUpload";
import { assetToImage } from "@/lib/upload/assetToImage";
import { useEditorStore } from "@/editor/store";

export function GalleryUploader({ draftId, sectionId }: { draftId: string; sectionId: string }) {
  const section = useEditorStore((s) => s.metadata.sections.find((x) => x.id === sectionId)!);
  const { fillGallery, reorderGalleryImages } = useEditorStore.getState();
  const { upload } = useAssetUpload(draftId);
  const images = section.elements.filter((e: any) => e.kind === "image");

  const { getRootProps, getInputProps } = useDropzone({
    accept: ACCEPT_IMAGES, multiple: true,
    onDropAccepted: async (files) => {
      const results: any[] = [];
      for (let i = 0; i < files.length; i += MAX_CONCURRENT_UPLOADS) {          // simple concurrency limit
        const batch = await Promise.all(files.slice(i, i + MAX_CONCURRENT_UPLOADS).map((f) => upload(f)));
        results.push(...batch.filter(Boolean));
      }
      // fills empty slots first, then appends new image elements using the section's layoutVariant grid
      fillGallery(sectionId, results.map((a) => assetToImage(a)));
    },
  });

  return (
    <div>
      <div {...getRootProps({ className: "rounded border-2 border-dashed p-4 text-center" })}>
        <input {...getInputProps()} />Drop photos here or click to add (multiple allowed)
      </div>
      <DndContext collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id) return;
          const ids = images.map((i: any) => i.id);
          reorderGalleryImages(sectionId, arrayMove(ids, ids.indexOf(active.id as string), ids.indexOf(over.id as string)));
        }}>
        <SortableContext items={images.map((i: any) => i.id)} strategy={rectSortingStrategy}>
          <ul className="mt-3 grid grid-cols-3 gap-2">{images.map((el: any) => <Thumb key={el.id} el={el} />)}</ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function Thumb({ el }: { el: any }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: el.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} {...attributes} {...listeners}
      className="aspect-square overflow-hidden rounded bg-neutral-100">
      {el.image?.thumbUrl && <img src={el.image.thumbUrl} alt="" className="h-full w-full object-cover" draggable={false} />}
    </li>
  );
}
```
Store actions to add (undoable): `fillGallery(sectionId, images[])` and `reorderGalleryImages(sectionId, orderedElementIds[])` (reorders the `elements` array and swaps layout slots so the visual grid follows the new order). Also add keyboard-accessible "Move earlier / later" buttons per thumbnail. Use `thumbUrl` (480 px) for editor thumbnails to keep the panel fast.

### 3.16 `MediaLibrary.tsx` (reuse uploads)
`GET /api/uploads?draftId=...` via React Query, grid of `thumbUrl`s; clicking one calls `setElementImage(elementId, assetToImage(asset, current))`. Add a "Delete permanently" action (calls `DELETE /api/uploads/:assetId`, 409 means used by a published invitation) and a confirm dialog warning that any element still using the image will break.

### 3.17 Background music (optional)
In the Theme panel add a file input accepting `audio/mpeg, audio/mp4`; call `upload(file, { kind: "audio" })`; write `{ assetId, url, loop: true, title }` to `metadata.music`. The server skips sharp for audio (it only verifies the file type). Max 10 MB; show a small player to preview. Never autoplay on the public page.

---

## 4. HOOKING INTO LATER STEPS

- **Step 10 (localStorage):** metadata only ever contains CDN URLs/keys, never `blob:` or base64. Strip any `previewUrl` before writing (it is never put in metadata in this design).
- **Step 11 (submit):** (1) block while `useUploadStore.getState().hasActive()`; (2) require non-empty `alt` for every image element; (3) server calls `promoteAssets(userId, invitationId, collectAssetIds(metadata))`; (4) validate that every `image.url` starts with `CDN_BASE_URL` and every `assetId` belongs to the user (query `Asset` with `{ assetId: {$in}, userId }` and compare counts) so a user can't reference someone else's files.
- **Step 12 (public page):** `<link rel="preload" as="image">` for the hero URL; use `thumbUrl` for gallery blur-up placeholders if desired.
- **Step 13:** `dominantColor` feeds the "suggest theme colours from hero image" feature.

---

## 5. TESTS & VERIFICATION

**Backend (Vitest + Supertest, mock `s3`/`getSignedUrl`):**
- presign rejects: unauthenticated, other user's draft, bad mime, oversize, over quota, too many files.
- presign returns a URL containing the `tmp/<userId>/<assetId>` key and creates a `pending` Asset.
- confirm: success path (use a real small PNG fixture; assert `ready`, WebP output, thumb created, dimensions, orientation); size mismatch → 422; non-image bytes renamed `.jpg` → 415; tiny image → 422; double confirm is idempotent; other user's assetId → 404.
- delete: published asset → 409; owner deletes and S3 keys are requested for deletion.
- `collectAssetIds` and `processImage` orientation logic unit tests (landscape/portrait/square).

**Frontend:** unit tests for `prepareImage` (rejects tiny, converts HEIC mock), `cropStyle` math, `assetToImage` keeps alt/shape on replace.

**Playwright e2e:** log in, open a draft, upload `fixtures/photo.jpg` to the hero slot → progress shows → image renders from the CDN/MinIO URL → refresh (still there) → replace → undo restores the previous image → set alt text → crop → reorder gallery.

**Manual check of S3 wiring (before building the UI):**
```bash
# 1. get a presigned URL from your API (logged-in cookie), then:
curl -i -X PUT "<uploadUrl>" -H "Content-Type: image/jpeg" --data-binary @photo.jpg   # expect 200
# 2. wrong Content-Type should FAIL with 403 SignatureDoesNotMatch (proves the type is signed)
# 3. confirm via API; then open the returned url in a browser (expect the WebP)
# 4. try opening https://<cdn>/tmp/... (expect 403/404, raw uploads are never public)
```

---

## 6. SECURITY CHECKLIST
- [ ] Bucket private; only `assets/*` readable (OAC/CloudFront, or MinIO anonymous download for dev); `tmp/*` never public.
- [ ] Presigned URL: 5-minute expiry, signed `Content-Type` and `Content-Length`, unguessable UUID key, scoped to the user's `tmp/` prefix.
- [ ] Server re-checks size and **magic bytes** at confirm; SVG and animated formats are not accepted (XSS risk); pixel-count limit prevents decompression bombs.
- [ ] EXIF (including GPS location) stripped by the sharp re-encode.
- [ ] Every route checks ownership (draft and asset); per-user rate limit, storage quota, and per-draft file cap.
- [ ] Client never trusted for mime/dimensions; CDN-domain check on submit (Step 11).
- [ ] CSP `connect-src`/`img-src` limited to your S3/CDN origins; CORS limited to your app origins.
- [ ] No AWS keys in the frontend or in Git; production uses an IAM role.

## 7. TROUBLESHOOTING

| Symptom | Cause / fix |
|---|---|
| Browser console: CORS error on PUT | Bucket CORS missing your exact origin (scheme + host + port) or `PUT` not allowed; for MinIO set `MINIO_API_CORS_ALLOW_ORIGIN`. |
| `403 SignatureDoesNotMatch` | `Content-Type` sent differs from the one signed (compression changed the type? presign using the **prepared** file's type/size); proxy modifying headers; clock skew on the server. |
| Upload works on AWS but fails on MinIO (or URL has `x-amz-checksum-crc32`) | Missing `requestChecksumCalculation: "WHEN_REQUIRED"` on the S3 client (see 2.4). |
| Presigned URL host is `minio:9000` and the browser can't reach it | Set `S3_PUBLIC_ENDPOINT=http://localhost:9000` (signer client) while keeping `S3_ENDPOINT` internal. |
| `AccessDenied` on confirm | IAM policy missing `GetObject`/`PutObject`/`DeleteObject` on the bucket, or wrong bucket name/region. |
| Uploaded fine, but image 403 on CDN | OAC bucket policy `Resource` must be `.../assets/*` and the distribution ARN must match; check CloudFront behavior path `assets/*`. |
| Image blocked, console says CSP | Add CDN to `img-src` and S3 to `connect-src`; add `blob:` for local preview. |
| Phone photos upload sideways | Ensure `.rotate()` runs in sharp (it does) and the HEIC conversion output isn't re-saved without orientation. |
| `ERR_REQUIRE_ESM` for `file-type` | Use `await import("file-type")` as shown or pin `file-type@16`. |
| Large files stall on mobile | Lower `maxWidthOrHeight` to 2400 and `maxSizeMB` to 3 in `prepareImage`. |

## 8. ACCEPTANCE CRITERIA
- [ ] Dropping or picking an image shows a local preview instantly with a progress bar, then swaps to the CDN image.
- [ ] The file lands in S3/MinIO under `assets/<user>/<draft>/<assetId>.webp` plus `_thumb.webp`; the `tmp/` raw object is removed.
- [ ] Element `image` metadata contains assetId, s3Key, url, thumbUrl, naturalWidth/Height, orientation, focalPoint, crop, shape, alt, filter.
- [ ] HEIC, large (10 MB) and portrait phone photos work; invalid, oversize, tiny or fake-extension files give clear errors.
- [ ] Replace, remove, undo/redo, focal point, crop, shape masks, filters and alt text all work and are undoable.
- [ ] Gallery accepts multiple files (max 3 in parallel), and thumbnails can be reordered by drag and by keyboard.
- [ ] Failed uploads can be retried; aborting cancels cleanly; nothing is left `pending` after 24 h.
- [ ] A reload never leaves a `blob:` URL in metadata or localStorage.
- [ ] Backend tests and the Playwright upload test pass.

---

## 9. PASTE-READY STEP 9 PROMPT (updated)

```
STEP 9: Images via S3 presigned URLs. Implement exactly the design in STEP9_S3_IMAGE_UPLOAD.md.

Backend: Asset model; POST /api/uploads/presign (auth, draft ownership, mime/size allow-list,
per-user quota and per-draft cap, presigned PUT to tmp/<userId>/<assetId> with signed
Content-Type and Content-Length, 5 min TTL); POST /api/uploads/confirm (HeadObject size check,
magic-byte verification with file-type, sharp: auto-rotate, strip EXIF, WebP full <=2400px + 480px
thumb, orientation, dominant colour, write to assets/<userId>/<draftId>/, delete raw, idempotent);
GET /api/uploads?draftId=; DELETE /api/uploads/:assetId (409 if published). S3 client with
checksum WHEN_REQUIRED and a separate public-endpoint signer for MinIO. Daily cleanup job for
pending/failed and unreferenced assets. Helpers collectAssetIds() and promoteAssets() for Step 11.
Helmet CSP updates. MinIO docker-compose with bucket init, CORS and lifecycle rule.

Frontend: client validation, HEIC->JPEG, compression, instant blob preview, XHR upload with
progress, retry with backoff, abort; transient upload store (never persisted); ImageDropZone,
ImageElement (shape, fit, focal point, crop, filters), FocalPointPicker, CropDialog,
ImageProperties panel, GalleryUploader (multi-upload + sortable), MediaLibrary, optional music
upload; undoable store actions; never put blob/base64 in metadata.

Add tests (Supertest, unit, Playwright) and verify the acceptance criteria in section 8.
List what I must configure in AWS/MinIO at the end.
```
