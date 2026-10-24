// apps/server/src/jobs/cleanupAssets.ts

import cron, { type ScheduledTask } from 'node-cron';
import mongoose from 'mongoose';
import { DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { Asset } from '../models/Asset.js';
import { Draft } from '../models/Draft.js';
import { s3, Bucket } from '../lib/s3.js';
import { logger } from '../lib/logger.js';

const DAY_MS = 86_400_000;

export async function isAssetReferenced(assetId: string): Promise<boolean> {
  const query = {
    $or: [
      { 'metadata.sections.elements.image.assetId': assetId },
      { 'metadata.music.assetId': assetId },
      { 'metadata.seo.ogImage.assetId': assetId },
    ],
  };

  const draftExists = await Draft.exists(query);
  if (draftExists) return true;

  if (mongoose.models.Invitation) {
    const invitationExists = await mongoose.models.Invitation.exists(query);
    if (invitationExists) return true;
  }

  return false;
}

async function removeFromS3(keys: string[]): Promise<void> {
  const cleanKeys = keys.filter(Boolean);
  if (!cleanKeys.length) return;
  await s3
    .send(
      new DeleteObjectsCommand({
        Bucket,
        Delete: { Objects: cleanKeys.map((Key) => ({ Key })) },
      }),
    )
    .catch((err) => {
      logger.warn(
        { err, keys: cleanKeys },
        'Failed to delete some S3 objects during cleanup',
      );
    });
}

export async function cleanupAssets(): Promise<{
  staleRemoved: number;
  orphansRemoved: number;
}> {
  // 1. Stale pending/failed (never confirmed, > 24 hours old)
  const stale = await Asset.find({
    status: { $in: ['pending', 'failed'] },
    createdAt: { $lt: new Date(Date.now() - DAY_MS) },
  }).limit(500);

  for (const a of stale) {
    await removeFromS3([a.rawKey, a.key, a.thumbKey].filter(Boolean) as string[]);
    await a.deleteOne();
  }

  // 2. Ready but unreferenced for 7+ days (allows undo for recent edits)
  const idle = await Asset.find({
    status: 'ready',
    updatedAt: { $lt: new Date(Date.now() - 7 * DAY_MS) },
  }).limit(500);

  let orphansRemoved = 0;
  for (const a of idle) {
    const referenced = await isAssetReferenced(a.assetId);
    if (referenced) {
      a.updatedAt = new Date();
      await a.save();
      continue;
    }
    await removeFromS3([a.key, a.thumbKey].filter(Boolean) as string[]);
    await a.deleteOne();
    orphansRemoved++;
  }

  logger.info(
    { stale: stale.length, orphans: orphansRemoved },
    'Asset cleanup completed',
  );
  return { staleRemoved: stale.length, orphansRemoved };
}

export function scheduleAssetCleanup(): ScheduledTask {
  return cron.schedule('30 3 * * *', () => {
    cleanupAssets().catch((err) =>
      logger.error({ err }, 'Error running scheduled asset cleanup'),
    );
  });
}
