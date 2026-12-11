import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Aplikasi ini seluruhnya bergantung pada sesi (dynamic). Cache Components
   * / PPR tidak memberi manfaat di sini dan membuat pembacaan sesi tertahan
   * pada boundary Suspense. Lihat docs/decisions/open-questions.md (D-12).
   */
  cacheComponents: false,
  experimental: {
    agentFeedback: true,
    serverActions: {
      bodySizeLimit: "6mb",
    },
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
