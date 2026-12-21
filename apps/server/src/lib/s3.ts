// apps/server/src/lib/s3.ts

import { S3Client } from '@aws-sdk/client-s3';
import { env } from './env.js';

// In production on AWS compute, omit the key pair and the SDK uses the instance/task role.
const credentials =
  env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
    ? { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY }
    : undefined;

// Used for both server-side operations (Head/Get/Put/Delete) and signing presigned URLs.
export const s3 = new S3Client({
  region: env.AWS_REGION,
  credentials,
  // Newer SDK versions add CRC32 checksum params to presigned URLs, which breaks
  // browser PUTs. Only compute checksums when an operation requires it.
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});

export const Bucket = env.S3_BUCKET;

export function cdnUrl(key: string): string {
  const base = env.CDN_BASE_URL.replace(/\/+$/, '');
  const cleanKey = key.replace(/^\/+/, '');
  return `${base}/${cleanKey}`;
}
