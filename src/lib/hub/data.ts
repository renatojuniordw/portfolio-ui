// Leituras do cortex para Server Components. Toda função devolve um fallback
// (null/[]) se o hub estiver fora do ar: o site nunca quebra por causa dele.
import { cache } from "react";
import { HubError, hubJson, isHubConfigured } from "./client";
import type {
  HubCaseCard,
  HubCategory,
  HubCompare,
  HubEducation,
  HubMcpTool,
  HubProfile,
  HubPost,
  HubPostDetail,
  HubSearchHit,
} from "./types";

const REVALIDATE = 300;

function isHubRequired(): boolean {
  return process.env.REQUIRE_HUB === "1" || process.env.REQUIRE_HUB === "true";
}

async function safe<T>(fallback: T, load: () => Promise<T>): Promise<T> {
  if (!isHubConfigured()) return fallback;
  try {
    return await load();
  } catch (err) {
    console.error("[hub] fallback used:", err instanceof Error ? err.message : err);
    return fallback;
  }
}

/**
 * Conteúdo sem o qual a página sai vazia.
 * - Com `REQUIRE_HUB=1|true` (build de deploy), falha mesmo sem `HUB_API_URL`.
 * - Sem `HUB_API_URL`, ou durante `next build` sem `REQUIRE_HUB`, devolve o fallback.
 * - Em runtime (revalidação ISR) com `HUB_API_URL` configurado, relança o erro para o Next
 *   manter a última página válida em cache em vez de gravar página vazia por 5 min.
 */
async function essential<T>(fallback: T, load: () => Promise<T>): Promise<T> {
  if (isHubRequired()) return load();
  if (!isHubConfigured()) return fallback;
  if (process.env.NEXT_PHASE === "phase-production-build") return safe(fallback, load);
  try {
    return await load();
  } catch (err) {
    console.error("[hub] essential load failed:", err instanceof Error ? err.message : err);
    throw err;
  }
}

export const getHubCases = cache(() =>
  essential<HubCaseCard[]>([], () => hubJson("/api/v1/cases?pageSize=100", { next: { revalidate: REVALIDATE } })),
);

/** Formação e certificações (`src/content/education.md` no cortex). */
export const getHubEducation = cache(() =>
  essential<HubEducation>({ educations: [], certificationsIntro: null, certifications: [] }, () =>
    hubJson("/api/v1/education", { next: { revalidate: REVALIDATE } }),
  ),
);

/** Resumo, cargo atual e experiência (`src/content/profile.md` no cortex). */
export const getHubProfile = cache(() =>
  essential<HubProfile | null>(null, () => hubJson("/api/v1/profile", { next: { revalidate: REVALIDATE } })),
);

export const getHubMcpTools = cache(() =>
  essential<HubMcpTool[]>([], () => hubJson("/api/v1/mcp/tools", { next: { revalidate: REVALIDATE } })),
);

export const getHubCategories = cache(() =>
  safe<HubCategory[]>([], () => hubJson("/api/v1/categories", { next: { revalidate: REVALIDATE } })),
);

export const getHubPosts = cache(() =>
  essential<HubPost[]>([], () => hubJson("/api/v1/posts?pageSize=100", { next: { revalidate: REVALIDATE } })),
);

/** `null` só quando o post não existe: falha do hub lança, senão o 404 ficaria em cache no ISR. */
export const getHubPost = cache(async (slug: string): Promise<HubPostDetail | null> => {
  if (!isHubConfigured()) return null;
  try {
    return await hubJson<HubPostDetail>(`/api/v1/posts/${encodeURIComponent(slug)}`, {
      next: { revalidate: REVALIDATE },
    });
  } catch (e) {
    if (e instanceof HubError && e.status === 404) return null;
    throw e;
  }
});

/** 3 tópicos do post, gerados pelo hub (1ª chamada gera; as seguintes vêm do cache dele). */
export const getHubTldr = cache((slug: string) =>
  safe<string | null>(null, async () => {
    const { tldr } = await hubJson<{ tldr: string }>(`/api/v1/posts/${encodeURIComponent(slug)}/tldr`, {
      next: { revalidate: REVALIDATE },
    });
    return tldr;
  }),
);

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
    const params = new URLSearchParams({ idA, idB });
    return hubJson(`/api/v1/compare?${params}`, { next: { revalidate: REVALIDATE } });
  });
