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
    return {
      beforeFiles: [
        {
          source: "/",
          has: [
            {
              type: "host",
              value: "erasmus.cemyildiz.net",
            },
          ],
          destination: "/erasmus",
        },
        {
          source: "/manifest.webmanifest",
          has: [
            {
              type: "host",
              value: "erasmus.cemyildiz.net",
            },
          ],
          destination: "/erasmus/manifest.webmanifest",
        },
      ],
      afterFiles: [
        {
          source: "/rover",
          destination: "/rover/index.html",
        },
        {
          source: "/rover/",
          destination: "/rover/index.html",
        },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
