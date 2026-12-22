import { vi } from "vitest";
import type { HubCase, HubCaseCard } from "../hub/types";

export const hubCard = (slug: string, extra: Partial<HubCaseCard> = {}): HubCaseCard => ({
  slug,
  path: slug,
  order: 1,
  title: `Título ${slug}`,
  shortName: slug,
  cardTitle: `Card ${slug}`,
  category: "Categoria",
  summary: `Resumo ${slug}`,
  accent: "tech",
  areas: ["frontend"],
  techs: ["React"],
  group: null,
  thumbnail: null,
  status: "live",
  featured: false,
  counts: { documents: 0, chunks: 0, decisions: 0 },
  ...extra,
});

export const hubCase = (slug: string, extra: Partial<HubCase> = {}): HubCase => ({
  ...hubCard(slug),
  badge: "Selo",
  seoDescription: "Descrição SEO",
  tagline: "Frase com **destaque**",
  liveUrl: null,
  githubUrl: null,
  role: null,
  schemas: [],
  overviewTitle: "O Projeto",
  overview: "Visão geral.",
  featuresTitle: "Funcionalidades Principais",
  features: [],
  caseStudy: null,
  sections: [],
  sidebarTitle: "Tech Stack",
  sidebar: [],
  cards: [],
  videos: [],
  ...extra,
});

/** Simula o hub: cada chave é o caminho (com query) pedido e o valor, o `data` do envelope. */
export function stubHub(routes: Record<string, unknown>) {
  const fetchMock = vi.fn(async (input: string) => {
    const path = new URL(input).pathname + new URL(input).search;
    return path in routes
      ? Response.json({ success: true, data: routes[path] })
      : Response.json({ success: false, error: { code: "NOT_FOUND" } }, { status: 404 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
