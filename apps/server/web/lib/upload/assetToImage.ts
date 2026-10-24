// apps/server/web/lib/upload/assetToImage.ts

import type { ImageContent } from '@lets-celebrate/shared';
import type { AssetDto } from './uploadAsset';

/** Maps an uploaded asset into the metadata `image` object, keeping the user's existing styling on replace. */
export function assetToImage(
  asset: AssetDto,
  prev?: Partial<ImageContent> | null,
): ImageContent {
  return {
    assetId: asset.assetId,
    s3Key: asset.key ?? '',
    url: asset.url,
    thumbUrl: asset.thumbUrl,
    naturalWidth: asset.width ?? 800,
    naturalHeight: asset.height ?? 800,
    orientation: asset.orientation ?? 'landscape',
    fit: prev?.fit ?? 'cover',
    focalPoint: prev?.focalPoint ?? { x: 0.5, y: 0.5 },
    crop: undefined, // new picture, old crop no longer applies
    shape: prev?.shape ?? 'rect',
    alt: prev?.alt ?? '',
    filter: prev?.filter,
  };
}
