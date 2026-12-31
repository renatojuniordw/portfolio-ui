import type { ChatSource } from "@/lib/hub/types";
import { slugify } from "@/lib/markdown-headings";

export const TINHO_OPEN_EVENT = "tinho:open";

export interface TinhoOpenDetail {
  question?: string;
}

const STATIC_SOURCE_ROUTES: Record<string, string> = {
  "projetos.md": "/projetos",
  "sobre.md": "/#sobre",
  "perfil.md": "/#sobre",
  "profile.md": "/#sobre",
  "experiencia.md": "/curriculo",
  "education.md": "/certificacoes",
  "contato.md": "/contato",
  "blog.md": "/blog",
  "carreira.md": "/curriculo",
  "curriculo.md": "/curriculo",
  "certificacoes.md": "/certificacoes",
  "inicio.md": "/",
  "links.md": "/links",
  "mcp.md": "/mcp",
  "privacidade.md": "/privacidade",
  "unificando.md": "/unificando",
};

/** Só as fontes que a resposta realmente cita ([n]); os demais trechos recuperados ficam de fora. */
export function citedSources(text: string, sources: ChatSource[]): ChatSource[] {
  const cited = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  return sources.filter((s) => cited.has(s.n));
}

/**
 * O hub numera por posição do trecho recuperado ([21] com uma fonte só): na tela vira 1, 2, 3.
 * Só exibição; o histórico enviado de volta ao hub leva o texto original.
 */
export function renumberCitations(text: string, sources: ChatSource[]) {
  const order: number[] = [];
  const renumbered = text.replace(/\[(\d+)\]/g, (match, raw) => {
    const n = Number(raw);
    if (!sources.some((s) => s.n === n)) return match;
    if (!order.includes(n)) order.push(n);
    return `[${order.indexOf(n) + 1}]`;
  });
  return {
    text: renumbered,
    sources: order.map((n, i) => ({ ...sources.find((s) => s.n === n)!, n: i + 1 })),
  };
}

/** O heading vem como "Título > Seção > Subseção": mostra só o último nível, sem repetir o título. */
export function sourceLabel(s: ChatSource): string {
  const last = s.heading?.split(">").pop()?.trim();
  return last && last !== s.title ? `${s.title} › ${last}` : s.title;
}

/** Resolve o caminho de uma fonte do hub para uma rota pública do site quando possível. */
export function sourceHref(source: ChatSource): string | null {
  const normalized = source.path.replace(/^\/+/, "");
  const blogMatch = normalized.match(/(?:^|\/)content\/blog\/([^/]+)\.md$/i);
  if (blogMatch) {
    // mesmo slugify que gera os IDs do artigo; o H1 do heading é o próprio título
    const section = source.heading?.split(">").pop()?.trim();
    const anchor = section && section !== source.title ? `#${slugify(section)}` : "";
    return `/blog/${blogMatch[1]}${anchor}`;
  }
  if (source.route) return `/projetos/${source.route}`;
  const projectMatch = normalized.match(/(?:^|\/)projetos\/([^/]+)\.md$/i);
  if (projectMatch) return `/projetos/${projectMatch[1]}`;
  // sem `route` (hub antigo), o nome do arquivo não é a rota do case: leva à lista
  if (/(?:^|\/)content\/projects\/[^/]+\.md$/i.test(normalized)) return "/projetos";
  const file = normalized.split("/").pop()?.toLowerCase() ?? "";
  return STATIC_SOURCE_ROUTES[file] ?? null;
}

let pendingOpen: TinhoOpenDetail | null = null;

/** Abre o widget do Tinho (opcionalmente enviando uma pergunta logo ao abrir). */
export function openChatWidget(question?: string): void {
  if (typeof window === "undefined") return;
  const trimmed = question?.trim();
  const detail: TinhoOpenDetail = trimmed ? { question: trimmed } : {};
  pendingOpen = detail;
  window.dispatchEvent(new CustomEvent<TinhoOpenDetail>(TINHO_OPEN_EVENT, { detail }));
}

/** Consome uma abertura pendente caso o evento tenha sido disparado antes do ChatWidget montar. */
export function consumePendingChatOpen(): TinhoOpenDetail | null {
  const next = pendingOpen;
  pendingOpen = null;
  return next;
}
