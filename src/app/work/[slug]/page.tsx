import { notFound } from "next/navigation";
import { allProjects, getProject } from "@/data/projects";
import { getPublication, getPublications, publicProject } from "@/lib/publications";
import { WorkCaseClient } from "@/components/work/WorkCaseClient";

export function generateStaticParams() {
  const catalogParams = allProjects.map(({ slug }) => ({ slug }));
  const aliasParams = allProjects.flatMap((project) =>
    (project.aliases ?? []).map((alias) => ({ slug: alias })),
  );
  const pubParams = getPublications()
    .filter((entry) => entry.type === "project" && !getProject(entry.id))
    .map((entry) => ({ slug: entry.id }));

  return [...catalogParams, ...aliasParams, ...pubParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (project) {
    return {
      title: `${project.title.tr} | Proje`,
      description: project.short.tr,
    };
  }
  const entry = getPublication(slug);
  if (entry?.type === "project") {
    return {
      title: `${entry.title} | Proje`,
      description: entry.summary,
    };
  }
  return {};
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalogProject = getProject(slug);
  if (catalogProject) {
    return <WorkCaseClient catalogProject={catalogProject} />;
  }

  const entry = getPublication(slug);
  if (entry?.type === "project") {
    return <WorkCaseClient publicEntry={publicProject(entry)} />;
  }

  notFound();
}
