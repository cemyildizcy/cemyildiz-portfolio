import type { Metadata } from "next";
import { OsInstallClient } from "@/components/os/OsInstallClient";

export const metadata: Metadata = {
  title: "CemYildizOS — Kişisel İkinci Beyin Kurulumu",
  description:
    "Cem Yıldız tarafından tasarlanan, Obsidian ve AI ajanları (Antigravity, Claude Code, Codex, Cursor, Gemini CLI) için tek promptla kurulan Beyin v3 kişisel ikinci beyin mimarisi.",
  alternates: {
    canonical: "/os",
  },
  openGraph: {
    title: "CemYildizOS — Kişisel İkinci Beyin Kurulumu",
    description:
      "Tek promptla kendi adınla kurulan, kaynak bağlantılı hafıza ve oturum devri sunan Beyin v3 kişisel ikinci beyin sistemi. Tasarım: Cem Yıldız.",
    url: "https://cemyildiz.net/os",
    type: "website",
    images: ["/images/profile.jpg"],
  },
};

export default function OsPage() {
  return <OsInstallClient />;
}
