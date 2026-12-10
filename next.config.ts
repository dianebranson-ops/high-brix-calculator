import type { NextConfig } from "next";

/**
 * Hostinger Node hosting: `output: "standalone"` produces a self-contained
 * server bundle under `.next/standalone` that runs with `node server.js`.
 * Prefer Node hosting over static export so App Router server features stay available.
 */
const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
