import type { Metadata, Viewport } from "next";
import { IlacTakipApp } from "@/components/ilactakip/IlacTakipApp";

export const metadata: Metadata = {
  title: "İlaç & Takviye Takip",
  description: "Kişisel günlük ilaç ve takviye takip defteri.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  manifest: "/ilactakip/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "İlaçTakip",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
    { media: "(prefers-color-scheme: light)", color: "#faf9f5" },
  ],
};

export default function IlacTakipPage() {
  return <IlacTakipApp />;
}
