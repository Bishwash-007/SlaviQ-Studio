import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow viewing the dev server through an ngrok tunnel (free-plan subdomains change on each restart).
  allowedDevOrigins: ["*.ngrok-free.app"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
