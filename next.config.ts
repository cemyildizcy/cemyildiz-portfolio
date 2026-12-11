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
        {
          source: "/",
          has: [
            {
              type: "host",
              value: "exomind.cemyildiz.net",
            },
          ],
          destination: "/exomind",
        },
        {
          source: "/paper.pdf",
          has: [
            {
              type: "host",
              value: "exomind.cemyildiz.net",
            },
          ],
          destination: "/exomind/ExoMind_TUBITAK_2209A_Paper.pdf",
        },
        {
          source: "/docs",
          has: [
            {
              type: "host",
              value: "exomind.cemyildiz.net",
            },
          ],
          destination: "/exomind/docs",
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
