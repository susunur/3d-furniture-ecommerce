import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  async rewrites() {
    return [
      {
        source: '/r2-models/:path*',
        destination: 'https://pub-ee4a11f53d3340faad7979ff315970ae.r2.dev/:path*',
      },
    ];
  },
};

export default nextConfig;