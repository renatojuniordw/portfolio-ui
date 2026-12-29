import * as React from "react";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import type { Message } from "@/lib/chat/messages";

interface Props {
  message: Message;
  onRate: (rating: 1 | -1) => void;
  announce: (text: string) => void;
}

export function MessageActions({ message: m, onRate, announce }: Props) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(m.text);
      setCopied(true);
      announce("Resposta copiada para a área de transferência.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      announce("Não foi possível copiar a resposta.");
    }
  }

  return (
    <div className="mt-1.5 flex items-center gap-1 text-xs text-text-secondary">
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={copied ? "Resposta copiada" : "Copiar resposta"}
        title="Copiar resposta"
        className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
      >
        {copied ? (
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
            onClick={() => onRate(1)}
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
            onClick={() => onRate(-1)}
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
          {m.rating && <span className="pl-1 text-[0.7rem] text-muted">Obrigado pelo feedback</span>}
        </div>
      )}
    </div>
  );
}
