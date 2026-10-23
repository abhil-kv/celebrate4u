import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The server entry point (server.ts) calls next({ dir: './web' }) —
  // Next must NOT start its own standalone server.
  output: 'standalone',

  // Allow images from the app's own CDN domain (set at build time).
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: process.env.CDN_HOSTNAME ?? 'localhost',
      },
    ],
  },

  // Typed routes for compile-time link checking.
  typedRoutes: true,
};

export default nextConfig;
