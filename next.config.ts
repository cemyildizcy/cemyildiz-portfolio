import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/rover",
        destination: "/rover/index.html",
      },
      {
        source: "/rover/",
        destination: "/rover/index.html",
      },
    ];
  },
};

export default nextConfig;
