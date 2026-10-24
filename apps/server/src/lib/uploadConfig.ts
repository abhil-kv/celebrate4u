// apps/server/src/lib/uploadConfig.ts

import { env } from './env.js';

export const IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const AUDIO_MIME = ['audio/mpeg', 'audio/mp4', 'audio/x-m4a'] as const;

export const MAX_IMAGE_BYTES = env.UPLOAD_MAX_IMAGE_MB * 1024 * 1024;
export const MAX_AUDIO_BYTES = env.UPLOAD_MAX_AUDIO_MB * 1024 * 1024;
export const QUOTA_BYTES = env.USER_STORAGE_QUOTA_MB * 1024 * 1024;

export const MIN_IMAGE_SIDE = 400; // px, reject tiny images
export const MAX_INPUT_PIXELS = 40_000_000; // decompression-bomb guard

export const extFromMime = (m: string): string =>
  ({
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
  })[m] ?? 'bin';
