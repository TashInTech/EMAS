import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  { protocol: "https", hostname: "**.r2.dev" },
];

const configuredPublicUrl =
  process.env.R2_PUBLIC_BASE_URL || process.env.PUBLIC_DEV_URL;

if (configuredPublicUrl) {
  try {
    const parsed = new URL(configuredPublicUrl);
    if (parsed.protocol === "https:" && !parsed.hostname.endsWith(".r2.dev")) {
      remotePatterns.push({
        protocol: "https",
        hostname: parsed.hostname,
      });
    }
  } catch {
    // Ignore malformed optional image host URL.
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
