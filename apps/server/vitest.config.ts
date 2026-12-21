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
      JWT_SECRET: 'test_jwt_secret_test_jwt_secret_1234567890',
      HASH_SECRET: 'test_hash_secret_test_hash_secret_1234567890',
      MONGO_URI: 'mongodb://localhost:27017/test',
      S3_BUCKET: 'test-bucket',
      CDN_BASE_URL: 'https://cdn.example.com/test-bucket',
      APP_BASE_URL: 'http://localhost:3000',
    },
  },
});
