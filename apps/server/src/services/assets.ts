// apps/server/src/services/assets.ts

import { Asset, type AssetDoc } from '../models/Asset.js';
import type { InvitationMetadata } from '@lets-celebrate/shared';

export const rawKeyFor = (userId: string, assetId: string): string =>
  `tmp/${userId}/${assetId}`;

export const finalKeyFor = (
  userId: string,
  draftId: string,
  assetId: string,
  ext = 'webp',
): string => `assets/${userId}/${draftId}/${assetId}.${ext}`;

export const thumbKeyFor = (userId: string, draftId: string, assetId: string): string =>
  `assets/${userId}/${draftId}/${assetId}_thumb.webp`;

export interface AssetDto {
  assetId: string;
  kind: string;
  status: string;
  key?: string;
  url?: string;
  thumbUrl?: string;
  width?: number;
  height?: number;
  orientation?: string;
  dominantColor?: string;
  bytes: number;
  mime?: string;
  originalName?: string;
  createdAt?: string;
}

export function toDto(a: AssetDoc): AssetDto {
  return {
    assetId: a.assetId,
    kind: a.kind,
    status: a.status,
    key: a.key,
    url: a.url,
    thumbUrl: a.thumbUrl,
    width: a.width,
    height: a.height,
    orientation: a.orientation,
    dominantColor: a.dominantColor,
    bytes: a.bytes,
    mime: a.mime,
    originalName: a.originalName,
    createdAt: a.createdAt?.toISOString(),
  };
}

/** Every asset id referenced anywhere in an invitation's metadata. */
export function collectAssetIds(
  meta: InvitationMetadata | Record<string, unknown>,
): string[] {
  const ids = new Set<string>();
  const sections = (meta as InvitationMetadata)?.sections ?? [];
  for (const s of sections) {
    for (const e of s.elements ?? []) {
      if (e.image?.assetId) ids.add(e.image.assetId);
    }
  }
  const musicAssetId = (meta as InvitationMetadata)?.music?.assetId;
  if (musicAssetId) ids.add(musicAssetId);
  const ogImageAssetId = (meta as InvitationMetadata)?.seo?.ogImage?.assetId;
  if (ogImageAssetId) ids.add(ogImageAssetId);
  return [...ids];
}

/** Called from Step 11 (submit/update): marks used assets as published so cleanup never deletes them. */
export async function promoteAssets(
  userId: string,
  invitationId: string,
  assetIds: string[],
): Promise<void> {
  if (!assetIds.length) return;
  await Asset.updateMany(
    { userId, assetId: { $in: assetIds }, status: { $in: ['ready', 'published'] } },
    { $set: { status: 'published', invitationId } },
  );
}
