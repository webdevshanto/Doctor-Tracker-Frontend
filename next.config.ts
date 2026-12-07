import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enables component caching and the Tailwind CSS loader for Turbopack.
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];

    return [
      {
        source: "/backend-api/:path*",
        destination: "https://doctor-traker-server.vercel.app/api/:path*",
      },
    ];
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
