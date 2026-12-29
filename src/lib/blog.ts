import type { BlogPost, BlogPostSummary } from "@/types/blog";
import { normalizeText } from "./search";
import { getHubPost, getHubPosts, getHubSimilarPostSlugs } from "./hub/data";

function estimateReadingTime(content: string): string {
  const wordsPerMinute = 200;
  const words = content.split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min`;
}

/**
 * Fonte única: o cortex (hub). Os artigos vivem em `knowledge/portfolio-ui/src/content/blog/`
 * no repositório do cortex. Com o hub fora do ar a lista fica vazia (o hub guarda cache de 5 min).
 */
export async function getPostSummaries(): Promise<BlogPostSummary[]> {
  const hubPosts = await getHubPosts();
  return hubPosts.map((hub) => ({
    slug: hub.slug,
    title: hub.title || hub.slug,
    description: hub.summary || "",
    date: hub.date?.slice(0, 10) || "",
    tags: hub.tags,
    readingTime: hub.readingTime || estimateReadingTime(hub.summary),
  }));
}

/** Post do cortex (corpo e metadados); `null` se o hub não o tem. Falha do hub lança. */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const hub = await getHubPost(slug);
  if (!hub) return null;
  return {
    slug,
    title: hub.title || slug,
    description: hub.summary || "",
    date: hub.date?.slice(0, 10) || "",
    tags: hub.tags,
    content: hub.content,
    readingTime: hub.readingTime || estimateReadingTime(hub.content),
  };
}

export interface RelatedPosts {
  /** "related": há tags em comum; "recent": nenhuma relação, mostra recentes. */
  kind: "related" | "recent";
  posts: BlogPostSummary[];
}

/**
 * Artigos relacionados por quantidade de tags em comum (normalizadas),
 * excluindo o atual; empate por data (mais recente) e depois slug.
 * Sem nenhuma tag em comum, devolve os mais recentes como "Outros artigos".
 */
export function getRelatedPosts(slug: string, count = 2, posts: BlogPostSummary[]): RelatedPosts {
  const current = posts.find((post) => post.slug === slug);
  const others = posts.filter((post) => post.slug !== slug);
  const tags = new Set((current?.tags ?? []).map(normalizeText));

  const scored = others
    .map((post) => ({
      post,
      score: new Set(post.tags.map(normalizeText).filter((tag) => tags.has(tag))).size,
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.post.date.localeCompare(a.post.date) ||
        a.post.slug.localeCompare(b.post.slug),
    );

  if (scored.length > 0) {
    return { kind: "related", posts: scored.slice(0, count).map(({ post }) => post) };
  }
  const recent = [...others].sort(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  );
  return { kind: "recent", posts: recent.slice(0, count) };
}

/**
 * Relacionados com fallback semântico: sem tags em comum, usa a busca por embedding do hub
 * (título + descrição do post) antes de cair nos mais recentes.
 */
export async function getRelatedPostsSmart(slug: string, count = 2, posts: BlogPostSummary[]): Promise<RelatedPosts> {
  const byTags = getRelatedPosts(slug, count, posts);
  if (byTags.kind === "related") return byTags;
  const current = posts.find((p) => p.slug === slug);
  if (!current) return byTags;
  const slugs = await getHubSimilarPostSlugs(slug, `${current.title}. ${current.description}`, count);
  const similar = slugs.map((s) => posts.find((p) => p.slug === s)).filter((p): p is BlogPostSummary => !!p);
  return similar.length > 0 ? { kind: "related", posts: similar } : byTags;
}
