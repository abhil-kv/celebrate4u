// apps/server/src/lib/env.ts
// Validate all required environment variables at process boot.
// If any variable is missing or invalid the process exits immediately with a clear error.

import { z } from 'zod';
import 'dotenv/config';

function resolveMongoUri(data: {
  MONGO_URI: string;
  MONGO_USER?: string;
  MONGO_USERNAME?: string;
  MONGO_PASSWORD?: string;
  MONGO_DB_NAME?: string;
}): string {
  let uri = data.MONGO_URI.trim();
  const username = data.MONGO_USER || data.MONGO_USERNAME;
  const password = data.MONGO_PASSWORD;

  if (uri.includes('<db_username>') || uri.includes('<db_password>')) {
    if (!username || !password) {
      throw new Error(
        'MONGO_URI contains <db_username>/<db_password> placeholders but MONGO_USER / MONGO_PASSWORD are not set in the environment.',
      );
    }
    uri = uri
      .replace(/<db_username>/g, encodeURIComponent(username))
      .replace(/<db_password>/g, encodeURIComponent(password));
  }

  // Ensure database name is set if missing on standard or srv connection strings
  const dbName = data.MONGO_DB_NAME?.trim() || 'lets_celebrate';
  if (/^mongodb(\+srv)?:\/\/[^/]+\/?(\?.*)?$/.test(uri)) {
    uri = uri.replace(
      /^mongodb(\+srv)?:\/\/([^/?]+)\/?(\?.*)?$/,
      (_match, srv, hostAndCreds, query) => {
        const q = query ? query : '';
        return `mongodb${srv || ''}://${hostAndCreds}/${dbName}${q}`;
      },
    );
  }

  return uri;
}

const envSchema = z
  .object({
    PORT: z
      .string()
      .default('3000')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(1).max(65535)),

    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

    MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
    MONGO_USER: z.string().optional(),
    MONGO_USERNAME: z.string().optional(),
    MONGO_PASSWORD: z.string().optional(),
    MONGO_DB_NAME: z.string().default('lets_celebrate'),

    HASH_SECRET: z.string().min(32, 'HASH_SECRET must be at least 32 characters'),

    AWS_REGION: z.string().default('us-east-1'),

    S3_BUCKET: z.string().min(1, 'S3_BUCKET is required'),

    AWS_ACCESS_KEY_ID: z.string().optional(),
    AWS_SECRET_ACCESS_KEY: z.string().optional(),

    CDN_BASE_URL: z.string().url('CDN_BASE_URL must be a valid URL'),

    APP_BASE_URL: z.string().url('APP_BASE_URL must be a valid URL'),

    // Public origin used in emailed links. Defaults to APP_BASE_URL.
    FRONTEND_URL: z.string().url('FRONTEND_URL must be a valid URL').optional(),

    // Additional comma-separated allowed CORS origins (e.g. ngrok or preview URLs)
    ALLOWED_ORIGINS: z.string().optional(),

    // Brand name used in email subjects/templates. Defaults to BREVO_SENDER_NAME.
    APP_NAME: z.string().min(1).optional(),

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

    // Brevo transactional email (verification + password-reset emails)
    BREVO_API_KEY: z.string().min(1, 'BREVO_API_KEY is required'),
    BREVO_API_URL: z
      .string()
      .url('BREVO_API_URL must be a valid URL')
      .default('https://api.brevo.com/v3'),
    BREVO_SENDER_EMAIL: z.string().email('BREVO_SENDER_EMAIL must be a valid email'),
    BREVO_SENDER_NAME: z.string().min(1).default("Let's Celebrate"),

    // Authentication lifetimes
    VERIFICATION_TOKEN_EXPIRY_MINUTES: z
      .string()
      .default('10')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(1).max(60)),

    REGISTRATION_TOKEN_EXPIRY_MINUTES: z
      .string()
      .default('10')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(1).max(60)),

    PASSWORD_RESET_EXPIRY_MINUTES: z
      .string()
      .default('10')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(1).max(60)),

    SESSION_EXPIRY_DAYS: z
      .string()
      .default('7')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(1).max(90)),

    // Minimum gap between two emails of the same kind to the same address (0 disables).
    EMAIL_RESEND_COOLDOWN_SECONDS: z
      .string()
      .default('60')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(0).max(3600)),

    // Google Sign-In (optional): OAuth Web Client ID used to verify Google ID tokens.
    // Must equal NEXT_PUBLIC_GOOGLE_CLIENT_ID on the frontend. No client secret is needed.
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),

    // Razorpay configuration
    RAZORPAY_KEY_ID: z.string().default('rzp_test_placeholder'),
    RAZORPAY_KEY_SECRET: z.string().default('placeholder_secret'),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
    PLAN_PRICE_PAISE: z
      .string()
      .default('49900')
      .transform((v) => parseInt(v, 10))
      .pipe(z.number().min(100)),
    PLAN_CURRENCY: z.string().default('INR'),
  })
  .transform((data) => {
    try {
      return {
        ...data,
        MONGO_URI: resolveMongoUri(data),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(message);
    }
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
