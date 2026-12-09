import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // One address for the site: the www copy sends people, and search engines, to the bare domain.
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.easydocparse.com" }], destination: "https://easydocparse.com/:path*", permanent: true }];
  },
  // Every page is static, so the opt-in caching and partial prerendering modes are left off.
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
