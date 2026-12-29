/** Contrato do hub (cortex-unificando): envelope camelCase de /api/v1. */
export interface ChatSource {
  n: number;
  path: string;
  title: string;
  heading: string | null;
  /** Só em case de projeto: rota após `/projetos/`. */
  route?: string;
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

/** Card de um projeto na seção de ferramentas da home. */
export interface HubTool {
  order: number;
  name: string;
  tagline: string;
  description: string;
  command: string | null;
  npmUrl: string | null;
  githubUrl: string | null;
  docs: { href: string; label: string } | null;
  stats: string | null;
}

export interface HubProfile {
  summary: string;
  currentRole: { title: string; summary: string };
  experiences: { company: string; role: string; period: string; responsibilities: string[] }[];
}

export interface HubMcpTool {
  name: string;
  description: string;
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
  tool?: HubTool | null;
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
  topic?: string | null;
  series?: string | null;
  seriesOrder?: number | null;
}

export interface HubPostDetail extends HubPost {
  content: string;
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

export interface HubCompare {
  a: { path: string; title: string; projectSlug: string; tokens: number; headings: string[] };
  b: { path: string; title: string; projectSlug: string; tokens: number; headings: string[] };
  similarity: { headingOverlap: number; contentOverlap: number; combined: number };
  commonSections: { heading: string; aSnippet: string; bSnippet: string }[];
  duplicated: boolean;
}

export interface HubEducation {
  educations: { institution: string; degree: string; period: string; inProgress: boolean }[];
  certificationsIntro: string | null;
  certifications: { name: string; issuer: string | null; year: string | null; description: string | null }[];
}
