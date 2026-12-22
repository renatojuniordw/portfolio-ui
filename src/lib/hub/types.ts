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
