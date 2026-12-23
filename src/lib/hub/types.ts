/** Contrato do hub (cortex-unificando): envelope camelCase de /api/v1. */
export interface ChatSource {
  n: number;
  path: string;
  title: string;
  heading: string | null;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface HubHealth {
  status: "ok" | "degraded";
  data?: { embeddedChunks?: number };
}

/** Limites idênticos aos do hub; validar aqui evita ida e volta com 400. */
export const CHAT_LIMITS = {
  message: 500,
  historyItems: 12,
  historyContent: 1000,
  sentHistory: 6,
} as const;

export interface HubCounts {
  documents: number;
  chunks: number;
  decisions: number;
}

export interface HubProject {
  slug: string;
  status: string;
  counts: HubCounts;
}

/** Case de projeto (padrão único, `knowledge/portfolio-ui/src/content/projects/<slug>.md` no cortex). */
export interface HubCaseCard {
  slug: string;
  /** Rota sob /projetos (ex.: "unificando/radar"). */
  path: string;
  order: number;
  title: string;
  shortName: string;
  cardTitle: string;
  category: string;
  summary: string;
  accent: "ia" | "tech" | "barraco";
  areas: ("ia" | "automacao" | "frontend")[];
  techs: string[];
  group: "unificando" | null;
  thumbnail: { src: string; width: number; height: number; alt: string; source: string } | null;
  /** Status do projeto no hub: live | development | disabled. */
  status: string;
  featured: boolean;
  counts: HubCounts;
}

export interface HubCaseLink {
  href: string;
  label: string;
}

export interface HubCase extends HubCaseCard {
  badge: string;
  seoDescription: string;
  /** Markdown inline. */
  tagline: string;
  liveUrl: string | null;
  githubUrl: string | null;
  role: string | null;
  schemas: ("organization" | "service")[];
  overviewTitle: string;
  /** Markdown. */
  overview: string;
  featuresTitle: string;
  features: { icon: string | null; title: string; description: string; link: HubCaseLink | null }[];
  caseStudy: { challenge: string; solution: string; result: string } | null;
  sections: {
    id: string | null;
    title: string;
    icon: string | null;
    widget: "videos" | null;
    columns: 2 | 3 | null;
    body: string;
  }[];
  sidebarTitle: string;
  sidebar: { label: string; name: string }[];
  cards: {
    icon: string | null;
    title: string;
    body: string | null;
    link: HubCaseLink | null;
    links: { href: string; label: string; kind: "site" | "github" | "external" }[];
  }[];
  videos: string[];
}

export interface HubDecision {
  id: string;
  title: string;
  date: string;
  status: string;
  summary: string;
}

export interface HubCategory {
  slug: string;
  name: string;
  description: string;
  documentCount: number | null;
}

export interface HubPost {
  slug: string;
  title: string;
  summary: string;
  date: string | null;
  tags: string[];
  readingTime: string | null;
}

export interface HubPostDetail extends HubPost {
  content: string;
}

export interface HubProjectSummary {
  counts: { documents: number; chunks: number; decisions: number; embeddedChunks: number };
  categories: { slug: string; count: number }[];
}

export interface HubSearchHit {
  projectSlug: string;
  path: string;
  title: string;
  heading: string | null;
  content: string;
  contentKind: string | null;
  score: number;
}

/** Hit enxuto devolvido por /api/search (um por documento). */
export interface SearchResult {
  path: string;
  /** Preenchido só para posts do blog. */
  slug: string | null;
  /** Página do site para abrir o resultado. */
  href: string;
  title: string;
  heading: string | null;
  snippet: string;
  projectSlug: string;
}

export interface KindMetrics {
  kind: string;
  count: number;
  errors: number;
  refused: number;
  latencyP50Ms: number;
  latencyP95Ms: number;
  costUsd: number;
  avgTokens: number;
}

export interface HubMetrics {
  windowHours: number;
  byKind: KindMetrics[];
  budget: { spentUsd: number; limitUsd: number | null; usedFraction: number | null; alert: "warn" | "over" | null };
}

export interface ResponseSummary {
  traceId: string;
  kind: string;
  status: string;
  question: string;
  costUsd: number;
  latencyMs: number;
  feedback: number | null;
  createdAt: string;
}

export interface HubIdea {
  id: string;
  text: string;
  status: string;
  duplicateOf: string | null;
  createdAt: string;
}

export interface HubHealthData {
  status: "ok" | "degraded";
  version: string;
  checks: { db: boolean; redis: boolean };
  data: { embeddedChunks: number | null };
}

export interface HubCompare {
  a: { path: string; title: string; projectSlug: string; tokens: number; headings: string[] };
  b: { path: string; title: string; projectSlug: string; tokens: number; headings: string[] };
  similarity: { headingOverlap: number; contentOverlap: number; combined: number };
  commonSections: { heading: string; aSnippet: string; bSnippet: string }[];
  duplicated: boolean;
}
