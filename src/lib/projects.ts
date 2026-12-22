import { getHubProjects } from "@/lib/hub/data";
import type { HubCounts } from "@/lib/hub/types";
import { PROJECT_CASES } from "@/lib/project-cases";
import type { ProjectCard } from "@/types/project";

/** DTO serializável do card com o link já resolvido. */
export type Project = ProjectCard & { link: string; hubCounts?: HubCounts };

export const PROJECTS: Project[] = PROJECT_CASES.map(({ card, pathSegments }) => ({
  ...card,
  link: `/projetos/${pathSegments?.join("/") ?? card.id}`,
}));

/**
 * Seleção editorial exibida na home, em ordem. É uma escolha de apresentação
 * (ecossistema Unificando), não um ranking de uso ou receita.
 */
export const FEATURED_PROJECT_IDS = [
  "radar-unificando",
  "unificando-pdf",
  "unificando-automacao",
] as const;

export function getFeaturedProjects(): Project[] {
  return FEATURED_PROJECT_IDS.map((id) => {
    const project = PROJECTS.find((item) => item.id === id);
    if (!project) throw new Error(`Projeto em destaque não encontrado: ${id}`);
    return project;
  });
}

// id do card → slug no cortex, quando diferem.
export const HUB_SLUG: Record<string, string> = {
  "unificando-pdf": "pdf-unificando",
  "unificando-med": "med-unificando",
  "18ia": "sistema-18ia",
};
const HUB_STATUS: Record<string, Project["status"]> = {
  development: "em-desenvolvimento",
  disabled: "desativado",
};

/** Sobrepõe status e contagens pelos do cortex. Hub fora do ar → mantém o código. */
export async function getProjectsWithHubStatus(): Promise<Project[]> {
  const items = await getHubProjects();
  const bySlug = new Map(items.map((p) => [p.slug, p]));
  return PROJECTS.map((p) => {
    const hub = bySlug.get(HUB_SLUG[p.id] ?? p.id);
    if (!hub) return p;
    const hasDocs = hub.counts.documents > 0;
    return {
      ...p,
      status: HUB_STATUS[hub.status],
      ...(hasDocs && { hubCounts: hub.counts }),
    };
  });
}
