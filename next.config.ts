import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Addresses of the reward screens that My World replaced. */
  async redirects() {
    return ["/rewards", "/garden", "/train", "/dinosaurs", "/bakery", "/characters", "/shop", "/collection"].map((source) => ({ source, destination: "/world", permanent: false }));
  },
  async headers() {
    return [
      {
        // Baseline security headers for all routes.
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // The service worker must never be cached and must be served as JS.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
