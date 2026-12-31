import { HubError, hubJson } from "@/lib/hub/client";
import { visitorHeaders } from "@/lib/hub/visitor";
import type { HubSearchHit, SearchResult } from "@/lib/hub/types";
import { getProjects, type Project } from "@/lib/projects";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Q_MAX = 200;
const SNIPPET_CHARS = 200;

function fail(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Trecho em texto puro: o hub devolve o Markdown cru do documento. */
function plainText(markdown: string): string {
  return markdown
    .replace(/^---\r?\n[\s\S]*?\r?\n---(\r?\n|$)/, "") // frontmatter
    .replace(/^\s*(```.*|\|.*|[\s|:-]{3,})$/gm, "") // cercas de código e tabelas (ex.: variáveis de ambiente)
    .replace(/!?\[([^\]]*)\]\([^)]*\)?/g, "$1") // links e imagens
    .replace(/^\s*(#{1,6}|>|[-*+])\s+/gm, "") // títulos, citações e listas
    .replace(/\*\*|`|\|/g, " ")
    .replace(/(^|[\s(])([*_])(\S(?:.*?\S)?)\2(?=[\s).,;:!?]|$)/gm, "$1$3") // *itálico* e _itálico_
    .replace(/\s+/g, " ")
    .replace(/ ([,.;:!?])/g, "$1")
    .trim();
}

/** Trecho que é só frontmatter fica vazio: cai na `description` dele. */
function snippetFor(content: string): string {
  const text = plainText(content) || (content.match(/^description:\s*"?(.*?)"?\s*$/m)?.[1] ?? "");
  return text.slice(0, SNIPPET_CHARS);
}

/** Slug do post a partir do caminho ingerido (src/content/blog/<slug>.md). */
function blogSlug(hit: HubSearchHit): string | null {
  if (hit.contentKind !== "blog-post") return null;
  const slug = hit.path.split("/").pop()?.replace(/\.md$/, "") ?? "";
  return slug || null;
}

/** Página pública do resultado: post do blog ou case do projeto. Sem página → o hit não é exibido. */
function hrefFor(hit: HubSearchHit, slug: string | null, projects: Project[]): string | null {
  if (hit.contentKind === "blog-post") return slug ? `/blog/${encodeURIComponent(slug)}` : null;
  return projects.find((p) => p.id === hit.projectSlug)?.link ?? null;
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const q = params.get("q")?.trim() ?? "";
  if (!q || q.length > Q_MAX) return fail(400, "VALIDATION_ERROR", "Busca inválida.");

  const query = new URLSearchParams({ q, pageSize: "20" });
  // Nunca busca fora do que é público: posts publicados ou projetos da superfície "portfolio".
  if (params.get("kind") === "blog-post") query.set("contentKind", "blog-post");
  else query.set("surface", "portfolio");

  // O rate limit do hub é por IP: repassa o do visitante.
  const headers = visitorHeaders(req);

  try {
    const { hits } = await hubJson<{ hits: HubSearchHit[] }>(`/api/v1/search?${query}`, {
      headers,
      cache: "no-store",
    });
    // O catálogo só é necessário para linkar hits de projeto (não para posts do blog).
    const projects = hits.some((h) => h.contentKind !== "blog-post") ? await getProjects() : [];
    const seen = new Set<string>();
    const results: SearchResult[] = [];
    for (const hit of hits) {
      // hits vêm por trecho; fica o melhor de cada documento (o path sozinho colide entre projetos: README.md)
      const key = `${hit.projectSlug}:${hit.path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const slug = blogSlug(hit);
      const href = hrefFor(hit, slug, projects);
      // README e case do mesmo projeto levam à mesma página: fica o melhor
      if (!href || seen.has(href)) continue;
      seen.add(href);
      results.push({
        path: hit.path,
        slug,
        href,
        title: hit.title,
        heading: hit.heading,
        snippet: snippetFor(hit.content ?? ""),
        projectSlug: hit.projectSlug,
      });
    }
    return Response.json({ success: true, data: results }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const err = e instanceof HubError ? e : null;
    const status = err?.status ?? 503;
    return fail(status, err?.code ?? "HUB_UNAVAILABLE", status === 429 ? "Muitas buscas. Tente de novo em instantes." : "Busca indisponível.");
  }
}
