import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublication, getPublications } from "@/lib/publications";
import { UpdateDetailClient } from "@/components/journal/UpdatesClients";

export function generateStaticParams() {
  return getPublications().map((entry) => ({ slug: entry.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const entry = getPublication((await params).slug);
  return entry
    ? {
        title: entry.title,
        description: entry.summary,
        alternates: {
          canonical: `/updates/${entry.id}`,
        },
        openGraph: {
          type: "article",
          url: `https://cemyildiz.net/updates/${entry.id}`,
          publishedTime: entry.date,
          title: `${entry.title} | Cem Yıldız`,
          description: entry.summary,
          images: ["/images/profile.jpg"],
        },
      }
    : {};
}

export default async function UpdatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const entry = getPublication((await params).slug);
  if (!entry) notFound();

  return <UpdateDetailClient entry={entry} />;
}
