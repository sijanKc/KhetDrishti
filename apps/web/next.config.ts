import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Run Tailwind/PostCSS in worker threads so Windows loopback port blocks do not fail the build
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const noStoreHeader = [
      {
        key: "Cache-Control",
        value: "no-store, no-cache, must-revalidate, private",
      },
    ];
    return [
      { source: "/dashboard", headers: noStoreHeader },
      { source: "/dashboard/:path*", headers: noStoreHeader },
      { source: "/expert", headers: noStoreHeader },
      { source: "/expert/:path*", headers: noStoreHeader },
      { source: "/admin", headers: noStoreHeader },
      { source: "/admin/:path*", headers: noStoreHeader },
    ];
  },
};

export default nextConfig;
