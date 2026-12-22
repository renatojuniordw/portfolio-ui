"use client";

import * as React from "react";
import { CHAT_LIMITS, type ChatSource, type ChatTurn } from "@/lib/hub/types";
import { ChatRequestError, sendChatFeedback, streamChat } from "@/lib/chat/stream";
import { citedSources, renderCitations, sourceLabel } from "./TerminalPane";

interface Message {
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  traceId?: string | null;
  rated?: boolean;
  error?: boolean;
}

function errorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    if (e.status === 429) return "Muitas perguntas seguidas. Tente de novo em instantes.";
    if (e.status === 503) return "O assistente está indisponível no momento.";
    if (e.status === 400) return "Pergunta inválida.";
  }
  return "Não consegui responder agora.";
}

export function ChatWidget() {
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => () => abortRef.current?.abort(), []);
  React.useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);
  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Atualiza sempre a última mensagem (a resposta em andamento).
  const patchLast = (patch: Partial<Message>) =>
    setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, ...patch } : m)));

  async function ask(question: string) {
    const history: ChatTurn[] = messages
      .filter((m) => !m.error)
      .slice(-CHAT_LIMITS.sentHistory)
      .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.historyContent) }));
    setMessages((prev) => [...prev, { role: "user", text: question }, { role: "assistant", text: "" }]);
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);

    let text = "";
    let sources: ChatSource[] = [];
    try {
      for await (const ev of streamChat({ message: question, history }, ac.signal)) {
        if (ev.type === "meta") patchLast({ traceId: ev.traceId });
        else if (ev.type === "sources") sources = ev.sources;
        else if (ev.type === "token") {
          text += ev.text;
          patchLast({ text });
        } else if (ev.type === "error") throw new Error(ev.message);
      }
      if (!text) throw new Error("empty");
      patchLast({ text, sources: citedSources(text, sources) });
    } catch (e) {
      patchLast(
        ac.signal.aborted
          ? { text: text ? `${text}\n\n(cancelado)` : "(cancelado)", error: true }
          : { text: errorText(e), error: true },
      );
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  async function rate(index: number, rating: 1 | -1) {
    const traceId = messages[index]?.traceId;
    if (!traceId) return;
    setMessages((prev) => prev.map((m, i) => (i === index ? { ...m, rated: true } : m)));
    const ok = await sendChatFeedback(traceId, rating);
    if (!ok) setMessages((prev) => prev.map((m, i) => (i === index ? { ...m, rated: false } : m)));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q || busy || q.length > CHAT_LIMITS.message) return;
    setValue("");
    void ask(q);
  }

  return (
    <div
      className="fixed z-40 print:hidden"
      style={{
        right: "max(1.5rem, env(safe-area-inset-right))",
        bottom: "calc(max(1.5rem, env(safe-area-inset-bottom)) + 3.75rem)",
      }}
    >
      {open && (
        <section
          role="dialog"
          aria-label="Assistente de IA"
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="mb-3 flex h-[min(32rem,70vh)] w-[min(24rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-xl border border-border bg-bg text-sm shadow-lg"
        >
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-semibold text-text">Pergunte à IA</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar assistente" className="text-text-secondary">
              ✕
            </button>
          </header>

          <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 && (
              <p className="text-text-secondary">Pergunte sobre o Renato, seus projetos e artigos.</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <div
                  className={`inline-block max-w-full whitespace-pre-wrap rounded-lg px-3 py-2 text-left ${
                    m.role === "user"
                      ? "bg-surface-2 text-text"
                      : m.error
                        ? "text-danger"
                        : "bg-surface-1 text-text"
                  }`}
                >
                  {m.role === "assistant" && !m.text ? "pensando…" : renderCitations(m.text, m.sources)}
                </div>
                {m.sources && m.sources.length > 0 && (
                  <details className="mt-1 text-xs text-text-secondary">
                    <summary className="cursor-pointer select-none text-ia">fontes ({m.sources.length})</summary>
                    <ul className="mt-1 space-y-0.5 pl-4">
                      {m.sources.map((s) => (
                        <li key={s.n}>
                          <span className="font-semibold text-ia">{s.n}</span> {sourceLabel(s)}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {m.traceId && !m.error && !busy && (
                  <div className="mt-1 flex gap-2 text-xs">
                    {m.rated ? (
                      <span className="text-text-secondary">obrigado pelo feedback!</span>
                    ) : (
                      <>
                        <button type="button" onClick={() => rate(i, 1)} aria-label="Resposta útil">
                          👍
                        </button>
                        <button type="button" onClick={() => rate(i, -1)} aria-label="Resposta ruim">
                          👎
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t border-border px-3 py-3">
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              maxLength={CHAT_LIMITS.message}
              aria-label="Sua pergunta"
              placeholder="Digite sua pergunta…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-base text-text outline-none md:text-sm"
            />
            {busy ? (
              <button type="button" onClick={() => abortRef.current?.abort()} className="text-text-secondary">
                Parar
              </button>
            ) : (
              <button type="submit" disabled={!value.trim()} className="text-ia disabled:opacity-40">
                Enviar
              </button>
            )}
          </form>
        </section>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Fechar assistente de IA" : "Abrir assistente de IA"}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-ia text-on-accent shadow-lg transition-transform hover:scale-105 motion-reduce:hover:scale-100"
        >
          {open ? "✕" : "💬"}
        </button>
      </div>
    </div>
  );
}
