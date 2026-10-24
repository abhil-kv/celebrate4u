// apps/server/web/lib/upload/prepare.ts

import { MAX_IMAGE_MB, MIN_SIDE_PX } from './config';

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UploadError';
  }
}

const isHeic = (f: File): boolean =>
  /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

export function readDimensions(file: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new UploadError('This file is not a readable image'));
    };
    img.src = url;
  });
}

export async function prepareImage(input: File): Promise<File> {
  let file = input;

  if (isHeic(file)) {
    try {
      const heic2any = (await import('heic2any')).default;
      const out = (await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.9,
      })) as Blob | Blob[];
      const convertedBlob = Array.isArray(out) ? out[0] : out;
      file = new File([convertedBlob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
        type: 'image/jpeg',
      });
    } catch {
      throw new UploadError('Could not decode HEIC image. Please upload a JPG or PNG.');
    }
  }

  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new UploadError('Please choose a JPG, PNG, WebP or HEIC image');
  }

  const { width, height } = await readDimensions(file);
  if (Math.min(width, height) < MIN_SIDE_PX) {
    throw new UploadError(
      `Image is too small (minimum ${MIN_SIDE_PX}px on the shortest side)`,
    );
  }

  if (file.size > 1.5 * 1024 * 1024 || Math.max(width, height) > 3000) {
    try {
      const imageCompression = (await import('browser-image-compression')).default;
      file = await imageCompression(file, {
        maxSizeMB: 4,
        maxWidthOrHeight: 3000,
        useWebWorker: true,
        initialQuality: 0.85,
      });
    } catch {
      // If client compression fails, continue with original file if within limits
    }
  }

  if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
    throw new UploadError(`File is larger than ${MAX_IMAGE_MB} MB`);
  }

  return file;
}
