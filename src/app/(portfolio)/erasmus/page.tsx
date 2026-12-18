import type { Metadata, Viewport } from "next";
import "./erasmus-motion.css";
import { ErasmusApp } from "@/components/erasmus/ErasmusApp";

export const metadata: Metadata = {
  title: "ESOGÜ Erasmus+ 42 Gün Sprint",
  description:
    "ESOGÜ 19 Ocak 2027 Erasmus+ Yabancı Dil Sınavı — 4 şıklı taktik, 42 günlük plan ve AFAD +10 yerleştirme stüdyosu.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  manifest: "/erasmus/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "ESOGÜ 42G",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
    { media: "(prefers-color-scheme: light)", color: "#faf9f5" },
  ],
};

export default function ErasmusPage() {
  return <ErasmusApp />;
}
