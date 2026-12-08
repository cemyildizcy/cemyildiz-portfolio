import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ESOGÜ Erasmus+ 42 Gün Sprint",
    short_name: "ESOGÜ 42G",
    description:
      "ESOGÜ 19 Ocak 2027 Erasmus+ Yabancı Dil Sınavı 42 günlük taktik, soru ve puan mühendisliği stüdyosu.",
    start_url: "/erasmus",
    scope: "/erasmus",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#0b0b0c",
    lang: "tr",
    icons: [
      {
        src: "/erasmus-icon.svg",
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
