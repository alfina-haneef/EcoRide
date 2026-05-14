import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Next.js 16 to use Turbopack defaults (no custom config needed for mapbox-gl)
  turbopack: {},
};

export default nextConfig;
