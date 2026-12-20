import type { Metadata } from "next";
import { OsInstallClient } from "@/components/os/OsInstallClient";

export const metadata: Metadata = {
  title: "CemYildizOS — Kişisel İkinci Beyin Kurulumu",
  description:
    "Cem Yıldız tarafından tasarlanan, ExoMind v0.7.2 (.exomind/) bellek motoru, 6 yaşam döngüsü kancası, 13 araçlı native MCP ve Obsidian uyumlu CemYildizOS kişisel ikinci beyin mimarisi.",
  alternates: {
    canonical: "/os",
  },
  openGraph: {
    title: "CemYildizOS — Kişisel İkinci Beyin Kurulumu",
    description:
      "Tek promptla kendi adınla kurulan, ExoMind v0.7.2 bellek motoru, 6 yaşam döngüsü kancası, 13 araçlı MCP ve 3 yönlü Git sync destekli kişisel ikinci beyin sistemi. Tasarım: Cem Yıldız.",
    url: "https://cemyildiz.net/os",
    type: "website",
    images: ["/images/profile.jpg"],
  },
};

export default function OsPage() {
  return <OsInstallClient />;
}
