import type { NextConfig } from "next";

// BASE_PATH is set only for preview hosting under a sub-path (for example GitHub Pages).
// On the production domain the site is served from the root.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: process.env.SITE_URL ?? "https://multiodix.com",
  },
};

export default nextConfig;
