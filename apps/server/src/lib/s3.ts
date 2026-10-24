// apps/server/src/lib/s3.ts

import { S3Client } from '@aws-sdk/client-s3';
import { env } from './env.js';

const credentials =
  env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
    ? { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY }
    : undefined;

const common = {
  region: env.AWS_REGION,
  credentials,
  forcePathStyle: !!env.S3_ENDPOINT, // MinIO needs path-style
  // Newer SDK versions add CRC32 checksum params to presigned URLs, which breaks
  // browser PUTs and MinIO. Only compute checksums when an operation requires it.
  requestChecksumCalculation: 'WHEN_REQUIRED' as const,
  responseChecksumValidation: 'WHEN_REQUIRED' as const,
};

// Server-side operations (Head/Get/Put/Delete): can use internal docker hostname.
export const s3 = new S3Client({
  ...common,
  endpoint: env.S3_ENDPOINT || undefined,
});

// Used ONLY to sign URLs the browser will call: the host must be reachable from the browser.
export const s3Signer = new S3Client({
  ...common,
  endpoint: env.S3_PUBLIC_ENDPOINT || env.S3_ENDPOINT || undefined,
});

export const Bucket = env.S3_BUCKET;

export function cdnUrl(key: string): string {
  const base = env.CDN_BASE_URL.replace(/\/+$/, '');
  const cleanKey = key.replace(/^\/+/, '');
  return `${base}/${cleanKey}`;
}
