import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@lets-celebrate/shared': path.resolve(__dirname, '../../packages/shared/src'),
      // Mirror the Next.js "@/*" alias so web/templates/* can be imported in tests
      '@': path.resolve(__dirname, 'web'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 60_000,
    hookTimeout: 120_000,
    env: {
      NODE_ENV: 'test',
      HASH_SECRET: 'test_hash_secret_test_hash_secret_1234567890',
      MONGO_URI: 'mongodb://localhost:27017/test',
      S3_BUCKET: 'test-bucket',
      CDN_BASE_URL: 'https://cdn.example.com/test-bucket',
      APP_BASE_URL: 'http://localhost:3000',
      BREVO_API_KEY: 'test-brevo-key',
      BREVO_SENDER_EMAIL: 'noreply@example.com',
      BREVO_SENDER_NAME: 'Test App',
      EMAIL_RESEND_COOLDOWN_SECONDS: '0',
      RAZORPAY_KEY_ID: 'rzp_test_placeholder',
      RAZORPAY_KEY_SECRET: 'placeholder_secret',
    },
  },
});
