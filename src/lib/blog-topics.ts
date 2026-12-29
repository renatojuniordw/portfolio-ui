import type { BlogPostSummary } from "@/types/blog";

/** Valores de `topic` no frontmatter, na ordem das pills. */
export const TOPICS: Record<string, string> = {
  ia: "IA & PLN",
  desenvolvimento: "Desenvolvimento & Automação",
  homelab: "Home Lab & Redes",
};

const SERIES: Record<string, string> = { "pln-na-pratica": "PLN na prática" };

export const seriesName = (slug: string) => SERIES[slug] ?? slug;

/** Rótulo do card: série (com posição) ou tópico; `undefined` se o hub não os informa. */
export function postLabel({ topic, series, seriesOrder }: BlogPostSummary): string | undefined {
  if (series) return seriesOrder ? `${seriesName(series)} · ${seriesOrder}` : seriesName(series);
  return topic ? TOPICS[topic] : undefined;
}

/** Artigos publicados da mesma série, em ordem de leitura. */
export function seriesPosts(series: string, posts: BlogPostSummary[]): BlogPostSummary[] {
  return posts
    .filter((p) => p.series === series)
    .sort((a, b) => (a.seriesOrder ?? Infinity) - (b.seriesOrder ?? Infinity));
}
