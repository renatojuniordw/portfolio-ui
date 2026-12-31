import { cache } from "react";
import { HubError, hubJson, isHubConfigured } from "@/lib/hub/client";
import { getHubCases } from "@/lib/hub/data";
import type { HubCase, HubCaseCard } from "@/lib/hub/types";

/** Rotas sob /projetos de todos os cases do hub (ex.: ["unificando", "radar"]). */
export async function getCasePaths(): Promise<string[][]> {
  try {
    return (await getHubCases()).map((c) => c.path.split("/"));
  } catch (err) {
    if (process.env.REQUIRE_HUB === "1" || process.env.REQUIRE_HUB === "true") throw err;
    return [];
  }
}

const loadProjectCaseByPath = cache(async (path: string): Promise<HubCase | null> => {
  if (!isHubConfigured()) return null;
  const init = { next: { revalidate: 300 } };
  const card = (await hubJson<HubCaseCard[]>("/api/v1/cases?pageSize=100", init)).find((c) => c.path === path);
  if (!card) return null;
  try {
    return await hubJson<HubCase>(`/api/v1/cases/${encodeURIComponent(card.slug)}`, init);
  } catch (e) {
    if (e instanceof HubError && e.status === 404) return null;
    throw e;
  }
});

/**
 * Case completo da rota `/projetos/<segments>`, ou null se o hub não o tem. Falha do hub (429, fora do ar)
 * lança: virar 404 ficaria em cache no ISR; com erro, o Next mantém a última página boa.
 */
export async function getProjectCaseByPath(segments: string[]): Promise<HubCase | null> {
  return loadProjectCaseByPath(segments.filter(Boolean).join("/"));
}
