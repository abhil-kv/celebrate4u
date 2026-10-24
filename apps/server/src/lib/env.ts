// apps/server/src/lib/env.ts
// Validate all required environment variables at process boot.
// If any variable is missing or invalid the process exits immediately with a clear error.

import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  PORT: z
    .string()
    .default('3000')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(65535)),

  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),

  HASH_SECRET: z.string().min(32, 'HASH_SECRET must be at least 32 characters'),

  AWS_REGION: z.string().default('us-east-1'),

  S3_BUCKET: z.string().min(1, 'S3_BUCKET is required'),

  // S3_ENDPOINT is optional in production (uses AWS), required for local MinIO
  S3_ENDPOINT: z.string().url().optional(),

  // S3_PUBLIC_ENDPOINT is what browser calls for presigned PUTs (e.g. http://localhost:9000)
  S3_PUBLIC_ENDPOINT: z.string().url().optional(),

  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),

  CDN_BASE_URL: z.string().url('CDN_BASE_URL must be a valid URL'),

  APP_BASE_URL: z.string().url('APP_BASE_URL must be a valid URL'),

  UPLOAD_MAX_IMAGE_MB: z
    .string()
    .default('10')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(50)),

  UPLOAD_MAX_AUDIO_MB: z
    .string()
    .default('10')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(50)),

  USER_STORAGE_QUOTA_MB: z
    .string()
    .default('500')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(10)),

  MAX_ASSETS_PER_DRAFT: z
    .string()
    .default('60')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(500)),

  PRESIGN_TTL_SECONDS: z
    .string()
    .default('300')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(30).max(3600)),

  // Optional — only required for Google OAuth (Step 3)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

const _parsed = envSchema.safeParse(process.env);

if (!_parsed.success) {
  // eslint-disable-next-line no-console
  console.error('❌ Invalid environment variables:\n');
  _parsed.error.issues.forEach((issue) => {
    // eslint-disable-next-line no-console
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  });
  process.exit(1);
}

export const env = _parsed.data;
export type Env = typeof env;
