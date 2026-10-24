// apps/server/src/services/imageProcessor.ts

import sharp from 'sharp';
import { IMAGE_MIME, MAX_INPUT_PIXELS, MIN_IMAGE_SIDE } from '../lib/uploadConfig.js';
import { httpError } from '../lib/httpError.js';

export interface ProcessedImage {
  full: Buffer;
  thumb: Buffer;
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait' | 'square';
  dominantColor: string;
}

export async function assertRealImage(raw: Buffer): Promise<void> {
  const { fileTypeFromBuffer } = await import('file-type');
  const ft = await fileTypeFromBuffer(raw);
  if (!ft || !(IMAGE_MIME as readonly string[]).includes(ft.mime)) {
    throw httpError(415, 'Unsupported or corrupted image');
  }
}

const toHex = (r: number, g: number, b: number): string =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

export async function processImage(raw: Buffer): Promise<ProcessedImage> {
  await assertRealImage(raw);

  // .rotate() with no args applies EXIF orientation; sharp strips all metadata (incl. GPS) on output by default.
  const base = sharp(raw, {
    failOn: 'error',
    limitInputPixels: MAX_INPUT_PIXELS,
  }).rotate();

  const [fullRes, thumb, stats] = await Promise.all([
    base
      .clone()
      .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true }),
    base
      .clone()
      .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer(),
    base.clone().stats(),
  ]);

  const { width, height } = fullRes.info;
  if (Math.min(width, height) < MIN_IMAGE_SIDE) {
    throw httpError(
      422,
      `Image is too small (minimum ${MIN_IMAGE_SIDE}px on the shortest side)`,
    );
  }

  const ratio = width / height;
  const orientation = ratio > 1.05 ? 'landscape' : ratio < 0.95 ? 'portrait' : 'square';
  const d = stats.dominant;

  return {
    full: fullRes.data,
    thumb,
    width,
    height,
    orientation,
    dominantColor: toHex(d.r, d.g, d.b),
  };
}
