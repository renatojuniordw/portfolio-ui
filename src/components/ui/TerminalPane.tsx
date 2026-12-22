"use client";

import * as React from "react";
import { PROFILE, SOCIALS } from "@/lib/constants";
import { NAV_ROUTES } from "@/lib/navigation";
import { CHAT_LIMITS, type ChatSource, type ChatTurn, type SearchResult } from "@/lib/hub/types";
import { ChatRequestError, sendChatFeedback, streamChat } from "@/lib/chat/stream";

interface TerminalPaneProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onNavigate: (path: string) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  onDownloadCv: () => void;
}

interface TerminalLine {
  type: "input" | "output" | "error";
  text: string;
  /** Linha digitada com o modo IA ativo: usa o prompt "ia>". */
  ask?: boolean;
  /** Presente nas linhas de resposta do chat, que são atualizadas durante o stream. */
  id?: number;
  /** Fontes citadas na resposta; exibidas recolhidas, sob demanda. */
  sources?: ChatSource[];
  /** Resultados de `search`: links para as páginas do site. */
  links?: { label: string; href: string }[];
}

/** Só as fontes que a resposta realmente cita ([n]); os demais trechos recuperados ficam de fora. */
export function citedSources(text: string, sources: ChatSource[]): ChatSource[] {
  const cited = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  return sources.filter((s) => cited.has(s.n));
}

/** O heading vem como "Título > Seção > Subseção": mostra só o último nível, sem repetir o título. */
export function sourceLabel(s: ChatSource): string {
  const last = s.heading?.split(">").pop()?.trim();
  return last && last !== s.title ? `${s.title} › ${last}` : s.title;
}

/** Troca marcadores "[1][3]" por um número sobrescrito "1,3"; o title mostra a fonte. */
export function renderCitations(text: string, sources: ChatSource[] = []): React.ReactNode[] {
  return text.split(/((?:\[\d+\])+)/).map((part, i) => {
    if (i % 2 === 0) return part;
    const nums = [...part.matchAll(/\d+/g)].map((m) => Number(m[0]));
    const title = nums
      .map((n) => sources.find((s) => s.n === n))
      .filter((s): s is ChatSource => !!s)
      .map((s) => `[${s.n}] ${sourceLabel(s)}`)
      .join("\n");
    return (
      <sup key={i} title={title || undefined} className="ml-0.5 text-[0.7em] font-semibold text-ia">
        {nums.join(",")}
      </sup>
    );
  });
}

function chatErrorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    if (e.status === 429) return "ask: muitas perguntas seguidas. Tente de novo em instantes.";
    if (e.status === 503) return "ask: o chat está pausado ou indisponível no momento.";
    if (e.status === 400) return "ask: pergunta inválida.";
  }
  return "ask: não consegui responder agora.";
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

const HELP_TEXT = [
  "Comandos disponíveis:",
  "  help                mostra esta lista",
  `  cd <rota>           navega (${Object.keys(ROUTE_ALIASES).join(", ")})`,
  "  theme [light|dark]  alterna ou define o tema",
  "  search <termo>      busca semântica em posts e projetos",
  "  ask                 entra no modo IA (exit ou Esc para sair)",
  "  ask <pergunta>      pergunta à IA sobre mim e meus projetos",
  "  up | down           avalia a última resposta da IA",
  "  cv                  baixa o currículo em PDF",
  "  whoami              quem sou eu",
  "  cat sobre.md        resumo profissional",
  "  sudo hire-me        ;)",
  "  clear               limpa a tela",
].join("\n");

const WELCOME_LINE: TerminalLine = {
  type: "output",
  text: 'Digite "help" para ver os comandos ou converse com a IA: ask',
};

export function TerminalPane({
  inputRef,
  onNavigate,
  toggleTheme,
  setTheme,
  onDownloadCv,
}: TerminalPaneProps) {
  const [lines, setLines] = React.useState<TerminalLine[]>([WELCOME_LINE]);
  const [value, setValue] = React.useState("");
  const [history, setHistory] = React.useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = React.useState<number | null>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [askMode, setAskMode] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const chatRef = React.useRef<ChatTurn[]>([]);
  const lineId = React.useRef(0);
  const lastTrace = React.useRef<{ id: string; rated: boolean } | null>(null);

  React.useEffect(() => () => abortRef.current?.abort(), []);

  function updateLine(id: number, patch: Partial<TerminalLine>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  async function runAsk(question: string) {
    const id = ++lineId.current;
    setLines((prev) => [...prev, { type: "output", text: "pensando…", id }]);
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);

    let text = "";
    let sources: ChatSource[] = [];
    try {
      const history = chatRef.current.slice(-CHAT_LIMITS.sentHistory);
      for await (const ev of streamChat({ message: question, history }, ac.signal)) {
        if (ev.type === "meta") {
          lastTrace.current = ev.traceId ? { id: ev.traceId, rated: false } : null;
        } else if (ev.type === "sources") {
          sources = ev.sources;
        } else if (ev.type === "token") {
          text += ev.text;
          updateLine(id, { text });
        } else if (ev.type === "error") {
          throw new Error(ev.message);
        }
      }
      if (!text) throw new Error("empty");
      updateLine(id, { text, sources: citedSources(text, sources) });
      chatRef.current.push(
        { role: "user", content: question.slice(0, CHAT_LIMITS.historyContent) },
        { role: "assistant", content: text.slice(0, CHAT_LIMITS.historyContent) },
      );
    } catch (e) {
      if (ac.signal.aborted) {
        updateLine(id, { type: "error", text: text ? `${text}\n\n(cancelado)` : "(cancelado)" });
      } else {
        updateLine(id, { type: "error", text: chatErrorText(e) });
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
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
        .map((r) => ({ label: r.title, href: r.href }));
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

  async function runFeedback(rating: 1 | -1) {
    const trace = lastTrace.current;
    const id = ++lineId.current;
    if (!trace) {
      setLines((prev) => [...prev, { type: "error", text: "nenhuma resposta da IA para avaliar." }]);
      return;
    }
    if (trace.rated) {
      setLines((prev) => [...prev, { type: "output", text: "essa resposta já foi avaliada." }]);
      return;
    }
    trace.rated = true;
    setLines((prev) => [...prev, { type: "output", text: "enviando avaliação…", id }]);
    const ok = await sendChatFeedback(trace.id, rating);
    if (!ok) trace.rated = false;
    updateLine(id, ok ? { text: "obrigado pelo feedback!" } : { type: "error", text: "não consegui enviar o feedback." });
  }

  React.useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [lines]);

  function submitQuestion(question: string): TerminalLine[] {
    if (question.length > CHAT_LIMITS.message) {
      return [{ type: "error", text: `ask: pergunta longa demais (máx. ${CHAT_LIMITS.message} caracteres).` }];
    }
    if (busy) return [{ type: "error", text: "ask: aguarde a resposta atual (Ctrl+C cancela)." }];
    void runAsk(question);
    return [];
  }

  function exitAskMode(): TerminalLine[] {
    setAskMode(false);
    return [{ type: "output", text: "modo IA encerrado." }];
  }

  /** No modo IA tudo é pergunta, exceto estes comandos. */
  function runAskModeInput(raw: string): TerminalLine[] {
    const cmd = raw.toLowerCase();
    if (cmd === "exit" || cmd === "sair" || cmd === "quit") return exitAskMode();
    if (["help", "clear", "up", "down"].includes(cmd)) return runCommand(raw);
    return submitQuestion(raw);
  }

  function runCommand(raw: string): TerminalLine[] {
    const [cmd, ...args] = raw.trim().split(/\s+/).filter(Boolean);
    if (!cmd) return [];

    switch (cmd) {
      case "help":
        return [{ type: "output", text: HELP_TEXT }];

      case "cd": {
        const target = args[0]?.toLowerCase();
        const path = target ? ROUTE_ALIASES[target] : undefined;
        if (!path) {
          return [
            { type: "error", text: `cd: rota não encontrada: ${args[0] ?? ""}` },
          ];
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
        if (!question) {
          setAskMode(true);
          return [{ type: "output", text: "modo IA ativo: escreva sua pergunta. `exit` ou Esc para sair." }];
        }
        return submitQuestion(question);
      }

      case "up":
      case "down":
        void runFeedback(cmd === "up" ? 1 : -1);
        return [];

      case "cv":
        onDownloadCv();
        return [{ type: "output", text: "baixando currículo..." }];

      case "whoami":
        return [{ type: "output", text: `${PROFILE.name} — ${PROFILE.title}` }];

      case "cat":
        if (args.join(" ") === "sobre.md") {
          return [{ type: "output", text: PROFILE.summary }];
        }
        return [{ type: "error", text: `cat: arquivo não encontrado: ${args.join(" ")}` }];

      case "sudo":
        if (args.join(" ") === "hire-me") {
          const win = window.open(SOCIALS.personal.linkedin, "_blank", "noopener,noreferrer");
          if (!win) {
            return [{ type: "error", text: "Popup bloqueado. Permita popups para este site." }];
          }
          return [
            { type: "output", text: "🚀 Acesso concedido. Redirecionando para o LinkedIn..." },
          ];
        }
        return [{ type: "error", text: `sudo: comando não encontrado: ${args.join(" ")}` }];

      case "clear":
        chatRef.current = [];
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

    const inputLine: TerminalLine = { type: "input", text: raw, ask: askMode };
    // runCommand pode iniciar o chat, que acrescenta a própria linha: a de entrada vem antes.
    if (trimmed !== "clear") setLines((prev) => [...prev, inputLine]);
    const outputLines = !trimmed ? [] : askMode ? runAskModeInput(trimmed) : runCommand(trimmed);
    if (outputLines.length) setLines((prev) => [...prev, ...outputLines]);

    if (trimmed) {
      setHistory((prev) => [...prev, trimmed]);
    }
    setHistoryIndex(null);
    setValue("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.ctrlKey && e.key.toLowerCase() === "c" && busy) {
      e.preventDefault();
      abortRef.current?.abort();
    } else if (askMode && (e.key === "Escape" || (e.ctrlKey && e.key.toLowerCase() === "d" && !value))) {
      e.preventDefault();
      setLines((prev) => [...prev, ...exitAskMode()]);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIndex =
        historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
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
        className="min-h-24 flex-1 overflow-y-auto p-4 space-y-1"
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
              <span>
                {line.ask ? (
                  <span className="text-ia">ia&gt; </span>
                ) : (
                  <>
                    <span className="text-ia">renato@portfolio</span>
                    <span className="text-text-secondary">:~$ </span>
                  </>
                )}
                {line.text}
              </span>
            ) : (
              <>
                <pre className="whitespace-pre-wrap font-mono">
                  {line.id ? renderCitations(line.text, line.sources) : line.text}
                </pre>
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
                          className="text-ia underline"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {line.sources && line.sources.length > 0 && (
                  <details className="mt-2 text-xs">
                    <summary className="cursor-pointer select-none text-ia">
                      fontes ({line.sources.length})
                    </summary>
                    <ul className="mt-1 space-y-0.5 pl-4">
                      {line.sources.map((src) => (
                        <li key={src.n}>
                          <span className="font-semibold text-ia">{src.n}</span> {sourceLabel(src)}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-border px-4 py-3 focus-within:bg-surface-1"
      >
        {askMode ? (
          <span className="text-ia shrink-0" aria-hidden="true">
            ia&gt;
          </span>
        ) : (
          <>
            <span className="hidden text-ia shrink-0 sm:inline" aria-hidden="true">
              renato@portfolio
            </span>
            <span className="text-text-secondary shrink-0" aria-hidden="true">
              :~$
            </span>
          </>
        )}
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={askMode ? "Pergunta à IA" : "Terminal de comandos"}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          className="min-w-0 flex-1 bg-transparent outline-none text-text caret-ia text-base md:text-sm"
        />
      </form>
    </div>
  );
}
