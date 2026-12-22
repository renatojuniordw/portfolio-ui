"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { CHAT_LIMITS, type ChatSource, type ChatTurn } from "@/lib/hub/types";
import { ChatRequestError, sendChatFeedback, streamChat } from "@/lib/chat/stream";
import {
  citedSources,
  consumePendingChatOpen,
  sourceHref,
  sourceLabel,
  TINHO_OPEN_EVENT,
  type TinhoOpenDetail,
} from "@/lib/chat/sources";
import { ChatMarkdown } from "./ChatMarkdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  traceId?: string | null;
  rating?: 1 | -1;
  error?: boolean;
  /** Pergunta original que gerou este erro, para permitir tentar novamente. */
  retryQuestion?: string;
}

const STORAGE_KEY = "tinho-chat-v1";
const MAX_STORED_MESSAGES = 40;
const CHAR_COUNTER_THRESHOLD = Math.floor(CHAT_LIMITS.message * 0.7);

const DEFAULT_PROMPTS = [
  "Quais são os principais projetos do Renato?",
  "Qual é a stack técnica e experiência dele?",
  "Como funciona a arquitetura do Unificando?",
  "Quais artigos recentes ele escreveu?",
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getSuggestedPrompts(pathname: string | null): string[] {
  if (!pathname) return DEFAULT_PROMPTS;
  if (/^\/blog\/[^/]+/.test(pathname)) {
    return [
      "Resuma os principais pontos deste artigo",
      "Quais decisões técnicas o Renato destacou aqui?",
      "Quais outros artigos parecidos ele escreveu?",
      "Qual é a stack técnica principal do Renato?",
    ];
  }
  if (pathname.startsWith("/blog")) {
    return [
      "Quais artigos recentes o Renato escreveu?",
      "O que ele escreve sobre IA aplicada à engenharia?",
      "Quais são os principais projetos do Renato?",
      "Qual é a experiência profissional dele?",
    ];
  }
  if (/^\/projetos\/[^/]+/.test(pathname)) {
    return [
      "Explique a arquitetura deste projeto",
      "Quais problemas este projeto resolve?",
      "Quais outros projetos do ecossistema Unificando existem?",
      "Qual é a stack técnica do Renato?",
    ];
  }
  if (pathname.startsWith("/projetos")) {
    return [
      "Quais são os principais projetos do Renato?",
      "Como funciona o ecossistema Unificando?",
      "Qual projeto melhor demonstra uso de IA em produção?",
      "Qual é a experiência profissional dele?",
    ];
  }
  if (pathname.startsWith("/experiencia") || pathname.startsWith("/curriculo")) {
    return [
      "Resuma a trajetória profissional do Renato",
      "Qual é a stack técnica principal dele?",
      "Quais são os principais projetos que ele construiu?",
      "Como entrar em contato com o Renato?",
    ];
  }
  return DEFAULT_PROMPTS;
}

function errorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    if (e.status === 429) return "Muitas perguntas seguidas. Tente novamente em instantes.";
    if (e.status === 503) return "O assistente está indisponível no momento.";
    if (e.status === 400) return "Pergunta inválida. Tente reformular em menos caracteres.";
  }
  return "Não consegui responder agora. Verifique sua conexão e tente novamente.";
}

function loadStoredMessages(): Message[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Message => {
        if (!item || typeof item !== "object") return false;
        const m = item as Record<string, unknown>;
        return (
          typeof m.id === "string" &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.text === "string" &&
          m.text.length > 0
        );
      })
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

function saveStoredMessages(messages: Message[]): void {
  if (typeof window === "undefined") return;
  try {
    const completed = messages.filter((m) => m.text.length > 0).slice(-MAX_STORED_MESSAGES);
    if (completed.length === 0) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    }
  } catch {
    // sessionStorage indisponível ou sem cota: segue apenas em memória.
  }
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>(loadStoredMessages);
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const [showScrollBottom, setShowScrollBottom] = React.useState(false);
  const [expandedSources, setExpandedSources] = React.useState<Record<string, boolean>>({});
  const [highlightedSource, setHighlightedSource] = React.useState<{ messageId: string; n: number } | null>(null);

  const abortRef = React.useRef<AbortController | null>(null);
  const dialogRef = React.useRef<HTMLElement>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const shouldStickToBottomRef = React.useRef(true);
  const wasOpenRef = React.useRef(false);
  const askRef = React.useRef<(question: string) => Promise<void>>(async () => {});

  const reduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const suggestedPrompts = React.useMemo(() => getSuggestedPrompts(pathname), [pathname]);

  const announce = React.useCallback((text: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(text));
  }, []);

  // Cancela stream em andamento ao desmontar.
  React.useEffect(() => () => abortRef.current?.abort(), []);

  // Permite abrir o Tinho a partir do terminal (`ask [pergunta]`),
  // inclusive se o comando rodar antes do chunk dinâmico do ChatWidget montar.
  React.useEffect(() => {
    function openWith(detail: TinhoOpenDetail) {
      setOpen(true);
      if (detail.question) {
        void askRef.current(detail.question);
      }
    }
    const pending = consumePendingChatOpen();
    if (pending) openWith(pending);

    function handleExternalOpen(e: Event) {
      const detail = consumePendingChatOpen() ?? (e as CustomEvent<TinhoOpenDetail>).detail ?? {};
      openWith(detail);
    }
    window.addEventListener(TINHO_OPEN_EVENT, handleExternalOpen);
    return () => window.removeEventListener(TINHO_OPEN_EVENT, handleExternalOpen);
  }, []);

  // Persiste histórico apenas quando fora de streaming para evitar escrita por token.
  React.useEffect(() => {
    if (!busy) saveStoredMessages(messages);
  }, [messages, busy]);

  // Gestão de foco ao abrir/fechar.
  React.useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  // Fecha com Escape mesmo se o foco momentaneamente estiver fora do diálogo,
  // e aplica focus trap (Tab / Shift+Tab) quando aberto como modal no mobile.
  React.useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (document.querySelector("dialog[open]")) return;
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && isMobile && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
          (el) => el.offsetParent !== null,
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isMobile]);

  // Trava scroll de fundo no mobile sheet.
  React.useEffect(() => {
    if (!open || !isMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, isMobile]);

  // Auto-scroll inteligente: acompanha o stream só se o usuário não rolou para cima.
  React.useEffect(() => {
    const el = logRef.current;
    if (!el || !shouldStickToBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  // Auto-resize da textarea conforme o conteúdo (máx. ~120px).
  React.useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value, open]);

  function handleLogScroll() {
    const el = logRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 64;
    shouldStickToBottomRef.current = nearBottom;
    setShowScrollBottom(!nearBottom);
  }

  function scrollToBottom() {
    const el = logRef.current;
    if (!el) return;
    shouldStickToBottomRef.current = true;
    setShowScrollBottom(false);
    el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }

  const patchById = React.useCallback((id: string, patch: Partial<Message>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const handleCitationClick = React.useCallback(
    (messageId: string, n: number) => {
      setExpandedSources((prev) => ({ ...prev, [messageId]: true }));
      setHighlightedSource({ messageId, n });
      announce(`Fonte ${n} destacada.`);
      requestAnimationFrame(() => {
        const target = document.getElementById(`tinho-source-${messageId}-${n}`);
        target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      });
      window.setTimeout(() => {
        setHighlightedSource((current) =>
          current?.messageId === messageId && current.n === n ? null : current,
        );
      }, 2400);
    },
    [announce, reduceMotion],
  );

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || busy || trimmed.length > CHAT_LIMITS.message) return;

    const history: ChatTurn[] = messages
      .filter((m) => !m.error && m.text.length > 0)
      .slice(-CHAT_LIMITS.sentHistory)
      .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.historyContent) }));

    const userMsg: Message = { id: createId(), role: "user", text: trimmed };
    const assistantId = createId();
    const assistantPlaceholder: Message = { id: assistantId, role: "assistant", text: "" };

    shouldStickToBottomRef.current = true;
    setShowScrollBottom(false);
    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);

    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);

    let text = "";
    let sources: ChatSource[] = [];
    try {
      for await (const ev of streamChat({ message: trimmed, history }, ac.signal)) {
        if (ev.type === "meta") {
          patchById(assistantId, { traceId: ev.traceId });
        } else if (ev.type === "sources") {
          sources = ev.sources;
        } else if (ev.type === "token") {
          text += ev.text;
          patchById(assistantId, { text });
        } else if (ev.type === "error") {
          throw new Error(ev.message);
        }
      }
      if (!text) throw new Error("empty");
      patchById(assistantId, { text, sources: citedSources(text, sources) });
    } catch (e) {
      if (ac.signal.aborted) {
        patchById(assistantId, {
          text: text ? `${text}\n\n_(resposta interrompida)_` : "Resposta interrompida.",
          error: true,
          retryQuestion: trimmed,
        });
        announce("Resposta interrompida.");
      } else {
        patchById(assistantId, {
          text: errorText(e),
          error: true,
          retryQuestion: trimmed,
        });
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }
  askRef.current = ask;

  async function rate(id: string, rating: 1 | -1) {
    const target = messages.find((m) => m.id === id);
    if (!target?.traceId || target.rating) return;
    patchById(id, { rating });
    const ok = await sendChatFeedback(target.traceId, rating);
    if (ok) {
      announce("Obrigado pelo feedback.");
    } else {
      patchById(id, { rating: undefined });
      announce("Não foi possível enviar o feedback.");
    }
  }

  async function copyMessage(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      announce("Resposta copiada para a área de transferência.");
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      announce("Não foi possível copiar a resposta.");
    }
  }

  function clearConversation() {
    if (busy) return;
    setMessages([]);
    setExpandedSources({});
    setHighlightedSource(null);
    setShowScrollBottom(false);
    shouldStickToBottomRef.current = true;
    saveStoredMessages([]);
    announce("Conversa limpa.");
    inputRef.current?.focus();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q || busy || q.length > CHAT_LIMITS.message) return;
    setValue("");
    void ask(q);
  }

  function handleComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      const q = value.trim();
      if (!q || busy || q.length > CHAT_LIMITS.message) return;
      setValue("");
      void ask(q);
    }
  }

  const remainingChars = CHAT_LIMITS.message - value.length;
  const showCharCounter = value.length >= CHAR_COUNTER_THRESHOLD;
  const nearLimit = remainingChars <= 30;

  return (
    <div className="print:hidden">
      {/* Anúncios discretos para leitores de tela (cópia, feedback, limpeza, citação). */}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop no mobile para foco claro e fechamento por toque externo. */}
            {isMobile && (
              <motion.div
                key="tinho-backdrop"
                aria-hidden="true"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] sm:hidden"
              />
            )}

            <motion.section
              ref={dialogRef}
              key="tinho-dialog"
              id="tinho-chat-dialog"
              role="dialog"
              aria-modal={isMobile ? true : undefined}
              aria-labelledby="tinho-chat-title"
              aria-describedby="tinho-chat-subtitle"
              initial={
                reduceMotion
                  ? false
                  : isMobile
                    ? { opacity: 0, y: 24 }
                    : { opacity: 0, y: 12, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : isMobile
                    ? { opacity: 0, y: 24 }
                    : { opacity: 0, y: 8, scale: 0.98 }
              }
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={
                isMobile
                  ? undefined
                  : {
                      right: "max(1.5rem, env(safe-area-inset-right))",
                      bottom: "calc(max(1.5rem, env(safe-area-inset-bottom)) + 7.25rem)",
                    }
              }
              className="fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] max-h-[88dvh] flex-col overflow-hidden rounded-t-2xl border-t border-border bg-bg text-sm text-text shadow-[var(--shadow-2)] sm:inset-x-auto sm:h-[min(36rem,calc(100dvh-9rem))] sm:w-[25rem] sm:rounded-2xl sm:border"
            >
              {/* Alça visual sutil no mobile sheet. */}
              <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-border" />
              </div>

              {/* Cabeçalho */}
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface-2/70 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ia/25 bg-ia/10 text-ia"
                  >
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="tinho-chat-title"
                      className="truncate font-display text-sm font-semibold leading-tight text-text"
                    >
                      Tinho
                    </h2>
                    <p id="tinho-chat-subtitle" className="truncate text-xs text-text-secondary">
                      {busy ? "Respondendo…" : "Assistente de IA do Renato"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={clearConversation}
                      disabled={busy}
                      aria-label="Limpar conversa"
                      title="Limpar conversa"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-1 hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Fechar assistente"
                    title="Fechar (Esc)"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </header>

              {/* Área de mensagens */}
              <div className="relative min-h-0 flex-1">
                <div
                  ref={logRef}
                  role="log"
                  aria-live="polite"
                  aria-relevant="additions text"
                  aria-label="Histórico da conversa com o Tinho"
                  onScroll={handleLogScroll}
                  className="h-full space-y-4 overflow-y-auto px-4 py-4"
                >
                  {messages.length === 0 ? (
                    <div className="flex h-full flex-col justify-between gap-6 py-2">
                      <div className="space-y-2.5">
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-ia/20 bg-ia/10 px-2.5 py-1 text-xs font-medium text-ia">
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Baseado no portfólio e blog</span>
                        </div>
                        <p className="text-sm leading-relaxed text-text">
                          Oi! Sou o <strong className="font-semibold">Tinho</strong>, apelido de colégio do Renato que
                          virou IA.
                        </p>
                        <p className="text-xs leading-relaxed text-text-secondary">
                          Pergunte sobre a trajetória, projetos, decisões de arquitetura ou artigos dele.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted">Sugestões para começar</p>
                        <div className="flex flex-col gap-1.5">
                          {suggestedPrompts.map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => void ask(prompt)}
                              className="group flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface-1 px-3 py-2.5 text-left text-xs leading-snug text-text transition-colors hover:border-ia/40 hover:bg-surface-2 active:scale-[0.99]"
                            >
                              <span>{prompt}</span>
                              <ArrowUp
                                className="h-3.5 w-3.5 shrink-0 rotate-45 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ia"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    messages.map((m, index) => {
                      const isLast = index === messages.length - 1;
                      const isStreamingThis = busy && isLast && m.role === "assistant";
                      const isThinking = isStreamingThis && !m.text;
                      const isSourcesOpen = Boolean(expandedSources[m.id]);

                      return (
                        <article
                          key={m.id}
                          aria-label={m.role === "user" ? "Sua mensagem" : "Resposta do Tinho"}
                          className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                        >
                          <div
                            className={`max-w-[90%] text-left ${
                              m.role === "user"
                                ? "rounded-2xl rounded-br-sm bg-ia px-3.5 py-2.5 whitespace-pre-wrap break-words text-on-accent"
                                : m.error
                                  ? "rounded-2xl rounded-bl-sm border border-danger/35 bg-danger/5 px-3.5 py-3 text-danger"
                                  : "rounded-2xl rounded-bl-sm border border-border bg-surface-1 px-3.5 py-3 text-text"
                            }`}
                          >
                            {m.role === "user" ? (
                              m.text
                            ) : isThinking ? (
                              <span className="inline-flex items-center gap-2 text-text-secondary">
                                <span className="inline-flex items-center gap-1" aria-hidden="true">
                                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ia motion-reduce:animate-none" />
                                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ia [animation-delay:150ms] motion-reduce:animate-none" />
                                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ia [animation-delay:300ms] motion-reduce:animate-none" />
                                </span>
                                <span className="text-xs">Pensando…</span>
                              </span>
                            ) : m.error ? (
                              <div className="space-y-2">
                                <div className="flex items-start gap-2">
                                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                  <p className="leading-relaxed">{m.text}</p>
                                </div>
                                {m.retryQuestion && !busy && (
                                  <button
                                    type="button"
                                    onClick={() => void ask(m.retryQuestion!)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-danger/35 bg-bg px-2.5 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/10"
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                    <span>Tentar novamente</span>
                                  </button>
                                )}
                              </div>
                            ) : (
                              <ChatMarkdown
                                text={m.text}
                                sources={m.sources}
                                onCiteClick={m.sources?.length ? (n) => handleCitationClick(m.id, n) : undefined}
                              />
                            )}
                          </div>

                          {/* Fontes citadas */}
                          {m.sources && m.sources.length > 0 && !isStreamingThis && (
                            <details
                              open={isSourcesOpen}
                              onToggle={(e) => {
                                const nextOpen = (e.currentTarget as HTMLDetailsElement).open;
                                setExpandedSources((prev) =>
                                  prev[m.id] === nextOpen ? prev : { ...prev, [m.id]: nextOpen },
                                );
                              }}
                              className="group mt-1.5 max-w-[90%] rounded-lg border border-border/80 bg-surface-2/60 px-2.5 py-1.5 text-xs text-text-secondary"
                            >
                              <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-ia select-none [&::-webkit-details-marker]:hidden">
                                <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                <span>Fontes ({m.sources.length})</span>
                                <ChevronDown
                                  className="ml-auto h-3.5 w-3.5 transition-transform group-open:rotate-180"
                                  strokeWidth={1.75}
                                  aria-hidden="true"
                                />
                              </summary>
                              <ul className="mt-2 space-y-1 border-t border-border/70 pt-2">
                                {m.sources.map((s) => {
                                  const href = sourceHref(s);
                                  const isHighlighted =
                                    highlightedSource?.messageId === m.id && highlightedSource.n === s.n;
                                  return (
                                    <li
                                      key={s.n}
                                      id={`tinho-source-${m.id}-${s.n}`}
                                      className={`flex items-baseline gap-2 rounded-md px-1.5 py-1 leading-snug transition-colors ${
                                        isHighlighted ? "bg-ia/12 text-text" : ""
                                      }`}
                                    >
                                      <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded bg-ia/15 px-1 font-mono text-[0.65rem] font-semibold text-ia">
                                        {s.n}
                                      </span>
                                      {href ? (
                                        <Link
                                          href={href}
                                          onClick={() => {
                                            if (isMobile) setOpen(false);
                                          }}
                                          className="inline-flex items-center gap-1 text-text underline decoration-border underline-offset-2 transition-colors hover:text-ia hover:decoration-ia"
                                        >
                                          <span>{sourceLabel(s)}</span>
                                          <ArrowUpRight className="h-3 w-3 shrink-0 text-muted" strokeWidth={1.75} aria-hidden="true" />
                                        </Link>
                                      ) : (
                                        <span className="text-text-secondary">{sourceLabel(s)}</span>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            </details>
                          )}

                          {/* Ações da resposta (copiar + avaliação) */}
                          {m.role === "assistant" && !m.error && m.text && !isStreamingThis && (
                            <div className="mt-1.5 flex items-center gap-1 text-xs text-text-secondary">
                              <button
                                type="button"
                                onClick={() => void copyMessage(m.id, m.text)}
                                aria-label={copiedId === m.id ? "Resposta copiada" : "Copiar resposta"}
                                title="Copiar resposta"
                                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
                              >
                                {copiedId === m.id ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-success" strokeWidth={2} aria-hidden="true" />
                                    <span className="text-success">Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                    <span>Copiar</span>
                                  </>
                                )}
                              </button>

                              {m.traceId && (
                                <div className="flex items-center gap-0.5 pl-1" role="group" aria-label="Avaliar resposta">
                                  <button
                                    type="button"
                                    onClick={() => void rate(m.id, 1)}
                                    aria-disabled={Boolean(m.rating)}
                                    aria-label="Resposta útil"
                                    aria-pressed={m.rating === 1}
                                    title="Resposta útil"
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                      m.rating === 1
                                        ? "bg-ia/15 text-ia"
                                        : m.rating
                                          ? "cursor-default text-text-secondary opacity-35"
                                          : "text-text-secondary hover:bg-surface-1 hover:text-text"
                                    }`}
                                  >
                                    <ThumbsUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void rate(m.id, -1)}
                                    aria-disabled={Boolean(m.rating)}
                                    aria-label="Resposta ruim"
                                    aria-pressed={m.rating === -1}
                                    title="Resposta ruim"
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                      m.rating === -1
                                        ? "bg-danger/15 text-danger"
                                        : m.rating
                                          ? "cursor-default text-text-secondary opacity-35"
                                          : "text-text-secondary hover:bg-surface-1 hover:text-text"
                                    }`}
                                  >
                                    <ThumbsDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  </button>
                                  {m.rating && (
                                    <span className="pl-1 text-[0.7rem] text-muted">Obrigado pelo feedback</span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>

                {/* Botão flutuante para voltar ao final quando o usuário rola para cima */}
                {showScrollBottom && (
                  <button
                    type="button"
                    onClick={scrollToBottom}
                    aria-label="Ir para as mensagens mais recentes"
                    className="absolute right-4 bottom-3 flex h-8 items-center gap-1 rounded-full border border-border bg-bg/95 px-2.5 text-xs font-medium text-text shadow-[var(--shadow-1)] transition-colors hover:bg-surface-1"
                  >
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Recentes</span>
                  </button>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSubmit}
                className="shrink-0 border-t border-border bg-bg px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
              >
                <div className="flex items-end gap-2 rounded-xl border border-border bg-surface-1 px-3 py-2 transition-colors focus-within:border-ia focus-within:ring-2 focus-within:ring-ia/40">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    maxLength={CHAT_LIMITS.message}
                    aria-label="Sua pergunta"
                    aria-describedby="tinho-composer-hint"
                    placeholder="Pergunte sobre o Renato, projetos ou artigos…"
                    autoComplete="off"
                    enterKeyHint="send"
                    className="max-h-[120px] min-h-[24px] min-w-0 flex-1 resize-none bg-transparent text-base leading-6 text-text placeholder:text-muted focus:outline-none sm:text-sm"
                  />

                  {busy ? (
                    <button
                      type="button"
                      onClick={() => abortRef.current?.abort()}
                      aria-label="Parar resposta"
                      title="Parar resposta"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-danger/15 text-danger transition-colors hover:bg-danger/25 active:scale-95"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!value.trim()}
                      aria-label="Enviar pergunta"
                      title="Enviar pergunta"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ia text-on-accent transition-all hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div
                  id="tinho-composer-hint"
                  className="mt-1.5 flex items-center justify-between px-1 text-[0.7rem] text-muted"
                >
                  <span className="hidden sm:inline">Enter envia · Shift+Enter quebra linha</span>
                  <span className="sm:hidden">Respostas geradas por IA podem conter imprecisões</span>
                  {showCharCounter && (
                    <span
                      className={`ml-auto font-mono tabular-nums ${nearLimit ? "font-semibold text-danger" : "text-muted"}`}
                    >
                      {value.length}/{CHAT_LIMITS.message}
                    </span>
                  )}
                </div>
              </form>
            </motion.section>
          </>
        )}
      </AnimatePresence>

      {/* Botão flutuante (FAB) alinhado ao CommandPalette logo abaixo */}
      <div
        className="fixed z-40 flex items-center gap-3"
        style={{
          right: "max(1.5rem, env(safe-area-inset-right))",
          bottom: "calc(max(1.5rem, env(safe-area-inset-bottom)) + 3.75rem)",
        }}
      >
        {!open && (
          <span
            aria-hidden="true"
            className="hidden rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs text-text-secondary shadow-[var(--shadow-1)] lg:block"
          >
            Pergunte ao Tinho
          </span>
        )}

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls={open ? "tinho-chat-dialog" : undefined}
          aria-label={open ? "Fechar assistente de IA" : "Abrir assistente de IA"}
          className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-ia text-on-accent shadow-[var(--shadow-1)] transition-transform hover:scale-105 active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
        >
          {open ? (
            <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <MessageSquare className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          )}
          {!open && messages.length > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-bg bg-success"
            />
          )}
        </button>
      </div>
    </div>
  );
}
