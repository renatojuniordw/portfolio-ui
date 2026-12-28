// Leituras do cortex para Server Components. Toda função devolve um fallback
// (null/[]) se o hub estiver fora do ar: o site nunca quebra por causa dele.
import { hubJson, isHubConfigured } from "./client";
import type {
  HubCase,
  HubCaseCard,
  HubCategory,
  HubDecision,
  HubMetrics,
  HubPost,
  HubPostDetail,
  HubProject,
  HubProjectSummary,
  ResponseSummary,
} from "./types";

const REVALIDATE = 300;

async function safe<T>(fallback: T, load: () => Promise<T>): Promise<T> {
  if (!isHubConfigured()) return fallback;
  try {
    return await load();
  } catch {
    return fallback;
  }
}

export const getHubProjects = () =>
  safe<HubProject[]>([], () =>
    hubJson("/api/v1/projects?surface=portfolio&pageSize=100", { next: { revalidate: REVALIDATE } }),
  );

export const getHubCases = () =>
  safe<HubCaseCard[]>([], () => hubJson("/api/v1/cases?pageSize=100", { next: { revalidate: REVALIDATE } }));

export const getHubCase = (slug: string) =>
  safe<HubCase | null>(null, () =>
    hubJson(`/api/v1/cases/${encodeURIComponent(slug)}`, { next: { revalidate: REVALIDATE } }),
  );

export const getHubDecisions = (slug: string) =>
  safe<HubDecision[]>([], () =>
    hubJson(`/api/v1/projects/${encodeURIComponent(slug)}/decisions?pageSize=50`, {
      next: { revalidate: REVALIDATE },
    }),
  );

export const getHubProjectSummary = (slug: string) =>
  safe<HubProjectSummary | null>(null, () =>
    hubJson(`/api/v1/summary?target=project&project=${encodeURIComponent(slug)}`, {
      next: { revalidate: REVALIDATE },
    }),
  );

export const getHubCategories = () =>
  safe<HubCategory[]>([], () => hubJson("/api/v1/categories", { next: { revalidate: REVALIDATE } }));

export const getHubPosts = () =>
  safe<HubPost[]>([], () => hubJson("/api/v1/posts?pageSize=100", { next: { revalidate: REVALIDATE } }));

export const getHubPost = (slug: string) =>
  safe<HubPostDetail | null>(null, () =>
    hubJson(`/api/v1/posts/${encodeURIComponent(slug)}`, { next: { revalidate: REVALIDATE } }),
  );

/** 3 tópicos do post, gerados pelo hub (1ª chamada gera; as seguintes vêm do cache dele). */
export const getHubTldr = (slug: string) =>
  safe<string | null>(null, async () => {
    const { tldr } = await hubJson<{ tldr: string }>(`/api/v1/posts/${encodeURIComponent(slug)}/tldr`, {
      next: { revalidate: REVALIDATE },
    });
    return tldr;
  });

// --- Admin: a chave nunca sai do servidor e nada aqui é cacheado. ---

function adminInit() {
  return { headers: { Authorization: `Bearer ${process.env.ADMIN_API_KEY ?? ""}` }, cache: "no-store" as const };
}

export const getHubMetrics = (hours = 24) =>
  safe<HubMetrics | null>(null, () => hubJson(`/api/v1/admin/responses/metrics?hours=${hours}`, adminInit()));

export const getHubResponses = (limit = 20) =>
  safe<ResponseSummary[]>([], () => hubJson(`/api/v1/admin/responses?limit=${limit}`, adminInit()));
