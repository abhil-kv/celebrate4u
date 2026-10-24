// apps/server/src/api/uploads.ts

import { Router, type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { isValidObjectId, Types } from 'mongoose';
import {
  PutObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
  DeleteObjectsCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { httpError } from '../lib/httpError.js';
import { env } from '../lib/env.js';
import { s3, s3Signer, Bucket, cdnUrl } from '../lib/s3.js';
import { Asset } from '../models/Asset.js';
import { Draft } from '../models/Draft.js';
import {
  IMAGE_MIME,
  AUDIO_MIME,
  MAX_IMAGE_BYTES,
  MAX_AUDIO_BYTES,
  QUOTA_BYTES,
  extFromMime,
} from '../lib/uploadConfig.js';
import { processImage } from '../services/imageProcessor.js';
import { rawKeyFor, finalKeyFor, thumbKeyFor, toDto } from '../services/assets.js';

export const PresignBodySchema = z.object({
  fileName: z.string().min(1).max(200),
  mimeType: z.string().min(3).max(100),
  size: z.number().int().positive(),
  draftId: z
    .string()
    .refine((id) => isValidObjectId(id), { message: 'Invalid draft ID' }),
  kind: z.enum(['image', 'audio']).default('image'),
});

export const ConfirmBodySchema = z.object({
  assetId: z.string().uuid(),
});

async function bodyToBuffer(key: string): Promise<Buffer> {
  const out = await s3.send(new GetObjectCommand({ Bucket, Key: key }));
  if (!out.Body) throw httpError(500, 'Empty response from storage');
  const bytes = await out.Body.transformToByteArray();
  return Buffer.from(bytes);
}

export function createUploadsRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  const presignLimiter = rateLimit({
    windowMs: 60_000,
    max: 60,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => req.user?._id?.toString() || req.ip || 'anonymous',
  });

  /* ---------- 1. PRESIGN ---------- */
  router.post(
    '/presign',
    presignLimiter,
    validateBody(PresignBodySchema),
    asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!._id;
      const { fileName, mimeType, size, draftId, kind } = req.body as z.infer<
        typeof PresignBodySchema
      >;

      const draft = await Draft.findOne({ _id: draftId, userId }).select('_id');
      if (!draft) throw httpError(404, 'Draft not found');

      const allowed =
        kind === 'image'
          ? (IMAGE_MIME as readonly string[])
          : (AUDIO_MIME as readonly string[]);
      if (!allowed.includes(mimeType)) {
        throw httpError(415, `File type ${mimeType} is not allowed`);
      }

      const maxBytes = kind === 'image' ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;
      if (size > maxBytes) {
        throw httpError(
          413,
          `File too large (max ${Math.round(maxBytes / (1024 * 1024))} MB)`,
        );
      }

      // Storage quota check
      const [usage] = await Asset.aggregate<{ _id: null; total: number }>([
        {
          $match: {
            userId: new Types.ObjectId(userId.toString()),
            status: { $in: ['ready', 'published'] },
          },
        },
        { $group: { _id: null, total: { $sum: '$bytes' } } },
      ]);
      if ((usage?.total ?? 0) + size > QUOTA_BYTES) {
        throw httpError(403, 'Storage quota exceeded');
      }

      // Per-draft asset count check
      const countInDraft = await Asset.countDocuments({
        userId,
        draftId,
        status: { $in: ['pending', 'ready'] },
      });
      if (countInDraft >= env.MAX_ASSETS_PER_DRAFT) {
        throw httpError(403, 'Too many files in this invitation');
      }

      const assetId = crypto.randomUUID();
      const rawKey = rawKeyFor(userId.toString(), assetId);

      await Asset.create({
        assetId,
        userId,
        draftId,
        kind,
        status: 'pending',
        originalName: fileName.slice(0, 200),
        mime: mimeType,
        declaredSize: size,
        rawKey,
      });

      const uploadUrl = await getSignedUrl(
        s3Signer,
        new PutObjectCommand({
          Bucket,
          Key: rawKey,
          ContentType: mimeType,
          ContentLength: size,
        }),
        {
          expiresIn: env.PRESIGN_TTL_SECONDS,
          signableHeaders: new Set(['content-type', 'content-length']),
        },
      );

      res.json({
        assetId,
        uploadUrl,
        method: 'PUT',
        headers: { 'Content-Type': mimeType },
        expiresIn: env.PRESIGN_TTL_SECONDS,
      });
    }),
  );

  /* ---------- 2. CONFIRM ---------- */
  router.post(
    '/confirm',
    validateBody(ConfirmBodySchema),
    asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!._id;
      const { assetId } = req.body as z.infer<typeof ConfirmBodySchema>;

      const asset = await Asset.findOne({ assetId, userId });
      if (!asset) throw httpError(404, 'Asset not found');

      if (asset.status === 'ready' || asset.status === 'published') {
        res.json(toDto(asset)); // idempotent
        return;
      }
      if (asset.status !== 'pending') {
        throw httpError(409, 'Upload can no longer be confirmed');
      }

      try {
        let head;
        try {
          head = await s3.send(new HeadObjectCommand({ Bucket, Key: asset.rawKey! }));
        } catch (err: unknown) {
          const e = err as { name?: string; $metadata?: { httpStatusCode?: number } };
          if (e.name === 'NotFound' || e.$metadata?.httpStatusCode === 404) {
            throw httpError(409, 'Upload not found in storage');
          }
          throw err;
        }

        const limit = asset.kind === 'image' ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;
        const actual = head.ContentLength ?? 0;
        if (actual === 0 || actual > limit || actual !== asset.declaredSize) {
          throw httpError(422, 'Uploaded file size mismatch');
        }

        const raw = await bodyToBuffer(asset.rawKey!);
        const draftId = asset.draftId?.toString() ?? 'global';
        const cache = 'public, max-age=31536000, immutable';

        if (asset.kind === 'image') {
          const p = await processImage(raw);
          const key = finalKeyFor(userId.toString(), draftId, assetId);
          const thumbKey = thumbKeyFor(userId.toString(), draftId, assetId);

          await Promise.all([
            s3.send(
              new PutObjectCommand({
                Bucket,
                Key: key,
                Body: p.full,
                ContentType: 'image/webp',
                CacheControl: cache,
              }),
            ),
            s3.send(
              new PutObjectCommand({
                Bucket,
                Key: thumbKey,
                Body: p.thumb,
                ContentType: 'image/webp',
                CacheControl: cache,
              }),
            ),
          ]);

          asset.key = key;
          asset.thumbKey = thumbKey;
          asset.url = cdnUrl(key);
          asset.thumbUrl = cdnUrl(thumbKey);
          asset.width = p.width;
          asset.height = p.height;
          asset.orientation = p.orientation;
          asset.dominantColor = p.dominantColor;
          asset.bytes = p.full.length + p.thumb.length;
          asset.mime = 'image/webp';
        } else {
          const { fileTypeFromBuffer } = await import('file-type');
          const ft = await fileTypeFromBuffer(raw);
          const isAudio =
            ft &&
            ((AUDIO_MIME as readonly string[]).includes(ft.mime) ||
              ft.mime === 'audio/mpeg');
          if (!isAudio) {
            throw httpError(415, 'Unsupported audio file');
          }
          const key = finalKeyFor(
            userId.toString(),
            draftId,
            assetId,
            extFromMime(asset.mime || 'audio/mpeg'),
          );
          await s3.send(
            new PutObjectCommand({
              Bucket,
              Key: key,
              Body: raw,
              ContentType: asset.mime || 'audio/mpeg',
              CacheControl: cache,
            }),
          );
          asset.key = key;
          asset.url = cdnUrl(key);
          asset.bytes = raw.length;
        }

        asset.status = 'ready';
        await asset.save();

        // Delete raw tmp object
        if (asset.rawKey) {
          await s3
            .send(
              new DeleteObjectsCommand({
                Bucket,
                Delete: { Objects: [{ Key: asset.rawKey }] },
              }),
            )
            .catch(() => {});
        }

        res.json(toDto(asset));
      } catch (err) {
        if (asset && asset.status === 'pending') {
          asset.status = 'failed';
          await asset.save().catch(() => {});
          if (asset.rawKey) {
            await s3
              .send(
                new DeleteObjectsCommand({
                  Bucket,
                  Delete: { Objects: [{ Key: asset.rawKey }] },
                }),
              )
              .catch(() => {});
          }
        }
        next(err);
      }
    }),
  );

  /* ---------- 3. LIST (media library for draft) ---------- */
  router.get(
    '/',
    asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!._id;
      const draftId = String(req.query.draftId ?? '');
      if (!isValidObjectId(draftId)) {
        throw httpError(400, 'Valid draftId query parameter is required');
      }

      const items = await Asset.find({
        userId,
        draftId,
        status: { $in: ['ready', 'published'] },
      })
        .sort({ createdAt: -1 })
        .limit(200);

      res.json(items.map(toDto));
    }),
  );

  /* ---------- 4. DELETE ---------- */
  router.delete(
    '/:assetId',
    asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!._id;
      const { assetId } = req.params;

      const asset = await Asset.findOne({ assetId, userId });
      if (!asset) throw httpError(404, 'Asset not found');

      if (asset.status === 'published') {
        throw httpError(409, 'This file is used by a published invitation');
      }

      const keys = [asset.rawKey, asset.key, asset.thumbKey].filter(Boolean) as string[];
      if (keys.length > 0) {
        await s3
          .send(
            new DeleteObjectsCommand({
              Bucket,
              Delete: { Objects: keys.map((Key) => ({ Key })) },
            }),
          )
          .catch(() => {});
      }

      await asset.deleteOne();
      res.status(204).end();
    }),
  );

  return router;
}
