import type { Metadata } from "next";
import { OsInstallClient } from "@/components/os/OsInstallClient";

export const metadata: Metadata = {
  title: "CemYildizOS — Kişisel İkinci Beyin Kurulumu",
  description:
    "Cem Yıldız tarafından tasarlanan, Obsidian ve AI ajanları (Antigravity, Claude Code, Codex, OpenCode, Cursor) için tek promptla kurulan kişisel ikinci beyin mimarisi.",
  openGraph: {
    title: "CemYildizOS — Kişisel İkinci Beyin Kurulumu",
    description:
      "Tek promptla kendi adınla kurulan, oturumlar arası otomatik güncellenen kişisel ikinci beyin sistemi. Tasarım: Cem Yıldız.",
    url: "https://cemyildiz.net/os",
    type: "website",
  },
};

export default function OsPage() {
  return <OsInstallClient />;
}
