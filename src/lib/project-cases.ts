import { getHubCase, getHubCases } from "@/lib/hub/data";
import type { HubCase } from "@/lib/hub/types";

/** Rotas sob /projetos de todos os cases do hub (ex.: ["unificando", "radar"]). */
export async function getCasePaths(): Promise<string[][]> {
  return (await getHubCases()).map((c) => c.path.split("/"));
}

/** Case completo da rota `/projetos/<segments>`, ou null se o hub não o tem. */
export async function getProjectCaseByPath(segments: string[]): Promise<HubCase | null> {
  const path = segments.filter(Boolean).join("/");
  const card = (await getHubCases()).find((c) => c.path === path);
  return card ? getHubCase(card.slug) : null;
}
