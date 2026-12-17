import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// Pins Turbopack to this app. Without it Next guesses the root from the parent folder's lockfile and warns.
const projectRoot = fileURLToPath(new URL(".", import.meta.url));

// Express runs separately. Same-origin /api and /uploads requests are proxied to it, so the
// HTTP-only session cookie and CSRF rules work without CORS. BACKEND_URL is read when `next build` runs.
const backendUrl = process.env.BACKEND_URL ?? "http://localhost:5000";

// NEXT_DIST_DIR lets E2E and production smoke builds use their own folder without touching a running dev server.
const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
      { source: "/uploads/:path*", destination: `${backendUrl}/uploads/:path*` },
    ];
  },
  turbopack: {
    root: projectRoot,
    rules: {
      // Tailwind is used by the admin only (src/app/(admin)/globals.css). The public site is plain CSS and CSS Modules.
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
        condition: { path: /[\\/]\(admin\)[\\/]/ },
      },
    },
  },
};

export default nextConfig;
