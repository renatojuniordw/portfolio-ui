import * as React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import type { Message } from "@/lib/chat/messages";
import { renumberCitations } from "@/lib/chat/sources";
import { ChatMarkdown } from "../ChatMarkdown";
import { ChatSources } from "./ChatSources";
import { MessageActions } from "./MessageActions";

export interface MessageHandlers {
  onRetry: (question: string) => void;
  onRate: (id: string, rating: 1 | -1) => void;
  onCite: (id: string, n: number) => void;
  onToggleSources: (id: string, open: boolean) => void;
  onNavigate: () => void;
  announce: (text: string) => void;
}

interface Props extends MessageHandlers {
  message: Message;
  busy: boolean;
  streaming: boolean;
  sourcesOpen: boolean;
  highlighted: number | null;
}

export const ChatMessage = React.memo(function ChatMessage({
  message: m,
  busy,
  streaming,
  sourcesOpen,
  highlighted,
  onRetry,
  onRate,
  onCite,
  onToggleSources,
  onNavigate,
  announce,
}: Props) {
  const isThinking = streaming && !m.text;
  const shown = React.useMemo(
    () => (m.sources?.length ? { ...m, ...renumberCitations(m.text, m.sources) } : m),
    [m],
  );
  const handleCiteClick = React.useCallback((n: number) => onCite(m.id, n), [onCite, m.id]);

  return (
    <article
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
                onClick={() => onRetry(m.retryQuestion!)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-danger/35 bg-bg px-2.5 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/10"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>
        ) : (
          <ChatMarkdown
            text={shown.text}
            sources={shown.sources}
            onCiteClick={m.sources?.length ? handleCiteClick : undefined}
          />
        )}
      </div>

      {/* Fontes citadas */}
      {m.sources && m.sources.length > 0 && !streaming && (
        <ChatSources
          messageId={m.id}
          sources={shown.sources!}
          open={sourcesOpen}
          highlighted={highlighted}
          onToggle={(open) => onToggleSources(m.id, open)}
          onNavigate={onNavigate}
        />
      )}

      {/* Ações da resposta (copiar + avaliação) */}
      {m.role === "assistant" && !m.error && m.text && !streaming && (
        <MessageActions message={shown} onRate={(rating) => onRate(m.id, rating)} announce={announce} />
      )}
    </article>
  );
});
