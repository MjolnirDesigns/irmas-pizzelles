import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  transpilePackages: ["three"],
  // The repository root has its own lockfile. Keep this app's tracing inside web/.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
