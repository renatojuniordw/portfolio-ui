import { getHubCases } from "@/lib/hub/data";
import type { HubCaseCard, HubCounts } from "@/lib/hub/types";
import type { ProjectCard } from "@/types/project";

/** DTO serializável do card com o link já resolvido. */
export type Project = ProjectCard & { link: string; featured: boolean; hubCounts?: HubCounts };

const STATUS: Record<string, Project["status"]> = {
  development: "em-desenvolvimento",
  disabled: "desativado",
};

export function toProject(c: HubCaseCard): Project {
  const hasDocs = c.counts.documents > 0;
  return {
    id: c.slug,
    title: c.cardTitle,
    category: c.category,
    description: c.summary,
    accent: c.accent,
    techs: c.techs,
    areas: c.areas,
    link: `/projetos/${c.path}`,
    featured: c.featured,
    status: STATUS[c.status],
    ...(c.group && { group: c.group }),
    ...(c.thumbnail && { thumbnail: c.thumbnail }),
    ...(hasDocs && { hubCounts: c.counts }),
  };
}

/**
 * Catálogo de projetos, na ordem editorial do cortex. A fonte única é o hub
 * (cases em `knowledge/portfolio-ui/src/content/projects/`): com ele fora do ar, a lista fica vazia.
 */
export async function getProjects(): Promise<Project[]> {
  return (await getHubCases()).map(toProject);
}

/** Seleção editorial exibida na home (`featured` no hub), na ordem do catálogo. */
export async function getFeaturedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.featured);
}
