// Leituras do cortex para Server Components. Toda função devolve um fallback
// (null/[]) se o hub estiver fora do ar: o site nunca quebra por causa dele.
import { HubError, hubJson, isHubConfigured } from "./client";
import type {
  HubCase,
  HubCaseCard,
  HubCategory,
  HubCompare,
  HubDecision,
  HubHealthData,
  HubIdea,
  HubMetrics,
  HubPost,
  HubPostDetail,
  HubProject,
  HubProjectSummary,
  HubSearchHit,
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

export const getHubIdeas = (limit = 50) =>
  safe<HubIdea[]>([], () => hubJson(`/api/v1/ideas?limit=${limit}`, adminInit()));

export async function updateHubIdeaStatus(
  id: string,
  status: string,
): Promise<{ ok: true; idea?: HubIdea } | { ok: false; status: number; code: string; message: string }> {
  if (!isHubConfigured()) {
    return { ok: false, status: 503, code: "HUB_NOT_CONFIGURED", message: "Hub não configurado." };
  }
  try {
    const idea = await hubJson<HubIdea>(`/api/v1/ideas/${encodeURIComponent(id)}`, {
      ...adminInit(),
      method: "PATCH",
      headers: {
        ...adminInit().headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });
    return { ok: true, idea };
  } catch (err) {
    const hubErr = err instanceof HubError ? err : null;
    if (hubErr && (hubErr.status === 404 || hubErr.status === 405)) {
      return {
        ok: false,
        status: 501,
        code: "NOT_SUPPORTED",
        message: "O Cortex atual ainda não expõe atualização de status de ideias (PATCH /api/v1/ideas/:id).",
      };
    }
    return {
      ok: false,
      status: hubErr?.status ?? 503,
      code: hubErr?.code ?? "HUB_ERROR",
      message: hubErr?.message ?? "Não foi possível atualizar a ideia.",
    };
  }
}

export const getHubHealth = () => safe<HubHealthData | null>(null, () => hubJson("/health", { cache: "no-store" }));

// --- Públicas, derivadas da busca/compare do hub. ---

/** Posts parecidos por embedding (o hub já guarda cache da busca); exclui o próprio e devolve slugs únicos. */
export const getHubSimilarPostSlugs = (slug: string, query: string, count = 2) =>
  safe<string[]>([], async () => {
    const params = new URLSearchParams({ q: query.slice(0, 500), contentKind: "blog-post", pageSize: "20" });
    const { hits } = await hubJson<{ hits: HubSearchHit[] }>(`/api/v1/search?${params}`, {
      next: { revalidate: REVALIDATE },
    });
    const slugs = hits.map((h) => h.path.split("/").pop()?.replace(/\.md$/, "") ?? "");
    return [...new Set(slugs)].filter((s) => s && s !== slug).slice(0, count);
  });

/** Compara os READMEs de dois projetos; `null` se algum não tem README ingerido ou o hub está fora. */
export const getHubReadmeCompare = (a: string, b: string) =>
  safe<HubCompare | null>(null, async () => {
    const id = async (slug: string) =>
      (
        await hubJson<{ id: string }>(
          `/api/v1/projects/${encodeURIComponent(slug)}/documents/by-path?path=README.md`,
          { next: { revalidate: REVALIDATE } },
        )
      ).id;
    const [idA, idB] = await Promise.all([id(a), id(b)]);
    return hubJson(`/api/v1/compare?idA=${idA}&idB=${idB}`, { next: { revalidate: REVALIDATE } });
  });
