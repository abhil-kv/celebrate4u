/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Firebase Storage download URLs live under this host.
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "storage.googleapis.com" },
    ],
  },
};

export default nextConfig;
