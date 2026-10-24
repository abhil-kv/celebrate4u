// apps/server/web/lib/upload/config.ts

export const ACCEPT_IMAGES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/heic': ['.heic'],
  'image/heif': ['.heif'],
};

export const ACCEPT_AUDIO = {
  'audio/mpeg': ['.mp3'],
  'audio/mp4': ['.m4a'],
  'audio/x-m4a': ['.m4a'],
};

export const MAX_IMAGE_MB = 10;
export const MAX_AUDIO_MB = 10;
export const MIN_SIDE_PX = 400;
export const MAX_CONCURRENT_UPLOADS = 3;
