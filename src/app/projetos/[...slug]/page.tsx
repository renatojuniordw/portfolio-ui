import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { getCasePaths, getProjectCaseByPath } from "@/lib/project-cases";
import { getProjects } from "@/lib/projects";
import { ProjectTemplate } from "@/components/layout/ProjectTemplate";
import { ProjectHubInsights } from "@/components/projects/ProjectHubInsights";

type ProjectPageProps = {
  params: Promise<{ slug: string[] }>;
};

export async function generateStaticParams() {
  return (await getCasePaths()).map((slug) => ({ slug }));
}

// Case novo no cortex ganha página sob demanda, sem novo deploy; o conteúdo revalida a cada 5 min.
export const dynamicParams = true;
export const revalidate = 300;

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectCaseByPath(slug);
  if (!project) return buildMetadata({ title: "Projeto", noIndex: true });

  return buildMetadata({
    title: project.title,
    description: project.seoDescription,
    path: `/projetos/${slug.join("/")}`,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectCaseByPath(slug);
  if (!project) notFound();

  // "Próximo case": o seguinte na ordem editorial do cortex, voltando ao primeiro no fim.
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.id === project.slug);
  const next = index >= 0 ? projects[(index + 1) % projects.length] : null;

  return (
    <ProjectTemplate
      project={project}
      nextProject={next && next.id !== project.slug ? next : null}
      hubInsights={<ProjectHubInsights slug={project.slug} />}
    />
  );
}
