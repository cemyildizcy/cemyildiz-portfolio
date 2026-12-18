import type { Metadata } from "next";
import { getPublications } from "@/lib/publications";
import { UpdatesIndexClient } from "@/components/journal/UpdatesClients";

export const metadata: Metadata = {
  title: "Çalışma günlüğü",
  description: "Projelerden, deneylerden ve üretim sürecinden gerçek çalışma notları.",
  alternates: {
    canonical: "/updates",
  },
  openGraph: {
    type: "website",
    url: "https://cemyildiz.net/updates",
    title: "Çalışma günlüğü | Cem Yıldız",
    description: "Projelerden, deneylerden ve üretim sürecinden gerçek çalışma notları.",
    images: ["/images/profile.jpg"],
  },
};

export default function UpdatesPage() {
  const entries = getPublications();
  return <UpdatesIndexClient entries={entries} />;
}
