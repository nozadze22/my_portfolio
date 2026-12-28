import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The UI is a client-side TanStack Router app, so it ships as static files.
  output: "export",
  images: {
    unoptimized: true,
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
