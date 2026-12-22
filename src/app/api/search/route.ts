import { HubError, hubJson } from "@/lib/hub/client";
import type { HubSearchHit, SearchResult } from "@/lib/hub/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Q_MAX = 200;
const SNIPPET_CHARS = 200;

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Slug do post a partir do caminho ingerido (src/content/blog/<slug>.md). */
function blogSlug(hit: HubSearchHit): string | null {
  if (hit.contentKind !== "blog-post") return null;
  return hit.path.split("/").pop()?.replace(/\.md$/, "") ?? null;
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const q = params.get("q")?.trim() ?? "";
  if (!q || q.length > Q_MAX) return fail(400, "VALIDATION_ERROR", "Busca inválida.");

  const query = new URLSearchParams({ q, pageSize: "20" });
  if (params.get("kind") === "blog-post") query.set("contentKind", "blog-post");

  // O rate limit do hub é por IP: repassa o do visitante.
  const headers: Record<string, string> = {};
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip");
  if (ip) headers["X-Forwarded-For"] = ip;

  try {
    const { hits } = await hubJson<{ hits: HubSearchHit[] }>(`/api/v1/search?${query}`, {
      headers,
      cache: "no-store",
    });
    const seen = new Set<string>();
    const results: SearchResult[] = [];
    for (const hit of hits) {
      if (seen.has(hit.path)) continue; // hits vêm por trecho; fica o melhor de cada documento
      seen.add(hit.path);
      results.push({
        path: hit.path,
        slug: blogSlug(hit),
        title: hit.title,
        heading: hit.heading,
        snippet: hit.content.slice(0, SNIPPET_CHARS),
        projectSlug: hit.projectSlug,
      });
    }
    return Response.json({ success: true, data: results }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const err = e instanceof HubError ? e : null;
    return fail(err?.status ?? 503, err?.code ?? "HUB_UNAVAILABLE", "Busca indisponível.");
  }
}
