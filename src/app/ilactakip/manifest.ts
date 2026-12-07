import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "İlaç & Takviye Takip",
    short_name: "İlaçTakip",
    description: "Kişisel günlük ilaç ve takviye takip defteri.",
    start_url: "/ilactakip",
    scope: "/ilactakip",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#0b0b0c",
    lang: "tr",
    icons: [
      {
        src: "/ilactakip-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
