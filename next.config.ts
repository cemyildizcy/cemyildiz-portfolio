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
  async redirects() {
    return [
      // The setup protocol moved to the ExoMind site; agents may still fetch the old address.
      { source: "/os", destination: "https://www.exomind.tr", permanent: true },
      { source: "/os.md", destination: "https://www.exomind.tr/kurulum.md", permanent: true },
      // Retired case studies
      { source: "/work/wc2026-ai-simulator", destination: "/", permanent: true },
      { source: "/work/lobi-6", destination: "/", permanent: true },
      { source: "/work/sleepinfo", destination: "/", permanent: true },
    ];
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
