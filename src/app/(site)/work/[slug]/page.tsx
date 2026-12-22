import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { EntryPage } from "@/components/site/Journal";
import { WorkPage } from "@/components/site/WorkPage";
import { SET_BY_SLUG } from "@/components/masa/sets";
import { allProjects, getProject } from "@/data/projects";
import { getPublication, getPublications } from "@/lib/publications";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    ...allProjects.map(({ slug }) => ({ slug })),
    ...getPublications().filter((e) => e.type === "project" && !getProject(e.id)).map((e) => ({ slug: e.id })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  const entry = project ? undefined : getPublication(slug);
  if (!project && entry?.type !== "project") return {};
  const title = project ? project.name.tr : entry!.title;
  const description = project ? project.short.tr : entry!.summary;
  const set = project && SET_BY_SLUG[project.slug];
  return {
    title,
    description,
    alternates: { canonical: `/work/${project?.slug ?? slug}` },
    openGraph: { type: "article", url: `https://cemyildiz.net/work/${project?.slug ?? slug}`, title: `${title} | Cem Yıldız`, description, images: [set ? `/masa/${set.id}-w.webp` : "/masa/og.jpg"] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (project) {
    if (project.slug !== slug) permanentRedirect(`/work/${project.slug}`);
    return <WorkPage slug={project.slug} />;
  }
  const entry = getPublication(slug);
  if (entry?.type === "project") return <EntryPage entry={entry} asProject />;
  notFound();
}
