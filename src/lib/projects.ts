import { hubJson, isHubConfigured } from "@/lib/hub/client";
import { PROJECT_CASES } from "@/lib/project-cases";
import type { ProjectCard } from "@/types/project";

/** DTO serializável do card com o link já resolvido. */
export type Project = ProjectCard & { link: string };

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
const HUB_SLUG: Record<string, string> = {
  "unificando-pdf": "pdf-unificando",
  "unificando-med": "med-unificando",
  "18ia": "sistema-18ia",
};
const HUB_STATUS: Record<string, Project["status"]> = {
  development: "em-desenvolvimento",
  disabled: "desativado",
};

/** Sobrepõe o status local pelo do cortex. Hub fora do ar → mantém o status do código. */
export async function getProjectsWithHubStatus(): Promise<Project[]> {
  if (!isHubConfigured()) return PROJECTS;
  try {
    const items = await hubJson<{ slug: string; status: string }[]>(
      "/api/v1/projects?surface=portfolio&pageSize=100",
      { next: { revalidate: 300 } },
    );
    const bySlug = new Map(items.map((p) => [p.slug, p.status]));
    return PROJECTS.map((p) => {
      const hub = bySlug.get(HUB_SLUG[p.id] ?? p.id);
      return hub === undefined ? p : { ...p, status: HUB_STATUS[hub] };
    });
  } catch {
    return PROJECTS;
  }
}
