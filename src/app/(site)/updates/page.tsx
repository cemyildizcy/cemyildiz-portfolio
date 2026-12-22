import type { Metadata } from "next";
import { getPublications } from "@/lib/publications";
import { LogList } from "@/components/site/Journal";

export const metadata: Metadata = {
  title: "Günlük",
  description: "Projelerde ne değişti, ne yarım kaldı.",
  alternates: {
    canonical: "/updates",
  },
  openGraph: {
    type: "website",
    url: "https://cemyildiz.net/updates",
    title: "Günlük | Cem Yıldız",
    description: "Projelerde ne değişti, ne yarım kaldı.",
    images: ["/masa/og.jpg"],
  },
};

export default function UpdatesPage() {
  const entries = getPublications();
  return <LogList entries={entries} />;
}
