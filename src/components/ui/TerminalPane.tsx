"use client";

import * as React from "react";
import { PROFILE, SOCIALS } from "@/lib/constants";
import { NAV_ROUTES } from "@/lib/navigation";
import type { SearchResult } from "@/lib/hub/types";

interface TerminalPaneProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onNavigate: (path: string) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  onDownloadCv: () => void;
  onOpenChat: (question?: string) => void;
}

interface TerminalLine {
  type: "input" | "output" | "error";
  text: string;
  /** Presente em linhas atualizadas de forma assíncrona (ex.: busca). */
  id?: number;
  /** Saída do `help`: pares comando/descrição, empilhados em tela estreita. */
  rows?: [string, string][];
  /** Resultados de `search`: links para as páginas do site. */
  links?: { label: string; href: string; snippet?: string }[];
}

const ROUTE_ALIASES: Record<string, string> = {
  home: "/",
  inicio: "/",
  sobre: "/#sobre",
  contato: "/contato",
  ...Object.fromEntries(
    NAV_ROUTES.filter((route) => route.href !== "/").map((route) => [
      route.href.slice(1),
      route.href,
    ]),
  ),
};

const HELP_ROWS: [string, string][] = [
  ["help", "mostra esta lista"],
  ["cd <rota>", `navega (${Object.keys(ROUTE_ALIASES).join(", ")})`],
  ["theme [light|dark]", "alterna ou define o tema"],
  ["search <termo>", "busca semântica em posts e projetos"],
  ["ask [pergunta]", "abre o Tinho (assistente de IA)"],
  ["cv", "baixa o currículo em PDF"],
  ["whoami", "quem sou eu"],
  ["cat sobre.md", "resumo profissional"],
  ["sudo hire-me", ";)"],
  ["clear", "limpa a tela"],
];

const WELCOME_LINE: TerminalLine = {
  type: "output",
  text: 'Digite "help" para ver os comandos ou "ask" para falar com o Tinho.',
};

export function TerminalPane({
  inputRef,
  onNavigate,
  toggleTheme,
  setTheme,
  onDownloadCv,
  onOpenChat,
}: TerminalPaneProps) {
  const [lines, setLines] = React.useState<TerminalLine[]>([WELCOME_LINE]);
  const [value, setValue] = React.useState("");
  const [history, setHistory] = React.useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = React.useState<number | null>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const [busy, setBusy] = React.useState(false);
  const lineId = React.useRef(0);

  function updateLine(id: number, patch: Partial<TerminalLine>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  async function runSearch(term: string) {
    const id = ++lineId.current;
    setLines((prev) => [...prev, { type: "output", text: "buscando…", id }]);
    setBusy(true);
    try {
      // Posts do blog e projetos da vitrine são escopos diferentes no hub: busca os dois.
      const [posts, projects] = await Promise.all(
        ["&kind=blog-post", ""].map(async (kind) => {
          const res = await fetch(`/api/search?q=${encodeURIComponent(term)}${kind}`);
          if (!res.ok) throw new Error(String(res.status));
          return ((await res.json()) as { data?: SearchResult[] }).data ?? [];
        }),
      );
      const seen = new Set<string>();
      const links = [...posts.slice(0, 4), ...projects.slice(0, 4)]
        .filter((r) => !seen.has(r.href) && seen.add(r.href))
        .map((r) => ({ label: r.title, href: r.href, snippet: r.snippet }));
      updateLine(
        id,
        links.length
          ? { text: `${links.length} resultado(s) para "${term}":`, links }
          : { text: `nada encontrado para "${term}".` },
      );
    } catch {
      updateLine(id, { type: "error", text: "search: busca indisponível no momento." });
    } finally {
      setBusy(false);
    }
  }

  async function showAbout() {
    const id = ++lineId.current;
    setLines((prev) => [...prev, { type: "output", text: "lendo…", id }]);
    try {
      const res = await fetch("/api/profile");
      if (!res.ok) throw new Error(String(res.status));
      updateLine(id, { text: ((await res.json()) as { summary: string }).summary });
    } catch {
      updateLine(id, { type: "error", text: "cat: sobre.md indisponível no momento." });
    }
  }

  // Leva o último comando ao topo, para respostas longas serem lidas do começo.
  // O navegador limita a rolagem ao fim, então respostas curtas ficam como antes.
  React.useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const last = Array.from(log.querySelectorAll<HTMLElement>("[data-input]")).pop();
    log.scrollTop = last?.parentElement ? last.parentElement.offsetTop : 0;
  }, [lines]);

  function runCommand(raw: string): TerminalLine[] {
    const [cmd, ...args] = raw.trim().split(/\s+/).filter(Boolean);
    if (!cmd) return [];

    switch (cmd.toLowerCase()) {
      case "help":
        return [{ type: "output", text: "Comandos disponíveis:", rows: HELP_ROWS }];

      case "cd": {
        const target = args[0]?.toLowerCase();
        const path = target ? ROUTE_ALIASES[target] : undefined;
        if (!path) {
          return [{ type: "error", text: `cd: rota não encontrada: ${args[0] ?? ""}` }];
        }
        onNavigate(path);
        return [{ type: "output", text: `navegando para ${path}...` }];
      }

      case "theme": {
        const option = args[0]?.toLowerCase();
        if (option === "light" || option === "dark") {
          setTheme(option);
          return [{ type: "output", text: `tema definido para ${option}` }];
        }
        if (option) {
          return [{ type: "error", text: `theme: opção inválida: ${option}` }];
        }
        toggleTheme();
        return [{ type: "output", text: "tema alternado" }];
      }

      case "search":
      case "busca": {
        const term = args.join(" ");
        if (!term) return [{ type: "error", text: "search: informe um termo. Ex.: search chatbot" }];
        if (term.length > 200) return [{ type: "error", text: "search: termo longo demais (máx. 200 caracteres)." }];
        if (busy) return [{ type: "error", text: "aguarde a operação atual." }];
        void runSearch(term);
        return [];
      }

      case "ask": {
        const question = args.join(" ");
        onOpenChat(question || undefined);
        return [{ type: "output", text: "abrindo o Tinho..." }];
      }

      case "cv":
        onDownloadCv();
        return [{ type: "output", text: "baixando currículo..." }];

      case "whoami":
        return [{ type: "output", text: `${PROFILE.name} — ${PROFILE.title}` }];

      case "cat":
        if (args.join(" ") === "sobre.md") {
          void showAbout();
          return [];
        }
        return [{ type: "error", text: `cat: arquivo não encontrado: ${args.join(" ")}` }];

      case "sudo":
        if (args.join(" ") === "hire-me") {
          window.open(SOCIALS.personal.linkedin, "_blank", "noopener,noreferrer");
          return [{ type: "output", text: "🚀 Acesso concedido. Redirecionando para o LinkedIn..." }];
        }
        return [{ type: "error", text: `sudo: comando não encontrado: ${args.join(" ")}` }];

      case "clear":
        setLines([WELCOME_LINE]);
        return [];

      default:
        return [{ type: "error", text: `comando não encontrado: ${cmd}. Digite "help".` }];
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const raw = value;
    const trimmed = raw.trim();

    if (trimmed !== "clear") setLines((prev) => [...prev, { type: "input", text: raw }]);
    const outputLines = trimmed ? runCommand(trimmed) : [];
    if (outputLines.length) setLines((prev) => [...prev, ...outputLines]);

    if (trimmed) {
      setHistory((prev) => [...prev, trimmed]);
    }
    setHistoryIndex(null);
    setValue("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIndex = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setValue(history[nextIndex]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === null) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(null);
        setValue("");
      } else {
        setHistoryIndex(nextIndex);
        setValue(history[nextIndex]);
      }
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col font-mono text-sm">
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Saída do terminal"
        className="relative min-h-24 flex-1 space-y-1 overflow-y-auto overscroll-contain break-words p-4"
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className={
              line.type === "input"
                ? "text-text"
                : line.type === "error"
                  ? "text-danger"
                  : "text-text-secondary"
            }
          >
            {line.type === "input" ? (
              <span data-input>
                <span className="text-ia">renato@portfolio</span>
                <span className="text-text-secondary">:~$ </span>
                {line.text}
              </span>
            ) : (
              <>
                <pre className="whitespace-pre-wrap font-mono">{line.text}</pre>
                {line.rows && (
                  <dl className="mt-1 pl-2 sm:grid sm:grid-cols-[max-content_1fr] sm:gap-x-4">
                    {line.rows.map(([command, description]) => (
                      <React.Fragment key={command}>
                        <dt className="text-text">{command}</dt>
                        <dd className="mb-1 pl-4 sm:mb-0 sm:pl-0">{description}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                )}
                {line.links && (
                  <ul className="mt-1 space-y-0.5 pl-4">
                    {line.links.map((l) => (
                      <li key={l.href}>
                        <a
                          href={l.href}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(l.href);
                          }}
                          className="inline-flex min-h-11 items-center text-ia underline"
                        >
                          {l.label}
                        </a>
                        {l.snippet && <p className="line-clamp-2 text-text-secondary">{l.snippet}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] focus-within:bg-surface-1 focus-within:ring-2 focus-within:ring-inset focus-within:ring-tech"
      >
        <span className="hidden shrink-0 text-ia sm:inline" aria-hidden="true">
          renato@portfolio
        </span>
        <span className="shrink-0 text-text-secondary" aria-hidden="true">
          :~$
        </span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          name="terminal-command"
          aria-label="Terminal de comandos"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          className="min-w-0 flex-1 bg-transparent text-base text-text caret-ia outline-none md:text-sm"
        />
      </form>
    </div>
  );
}
