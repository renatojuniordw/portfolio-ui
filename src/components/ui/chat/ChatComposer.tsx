import * as React from "react";
import { ArrowUp, Square } from "lucide-react";
import { CHAT_LIMITS } from "@/lib/hub/types";

const CHAR_COUNTER_THRESHOLD = Math.floor(CHAT_LIMITS.message * 0.7);

interface Props {
  ref: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
}

export function ChatComposer({ ref, value, busy, onChange, onSend, onStop }: Props) {
  // Auto-resize da textarea conforme o conteúdo (máx. ~120px).
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value, ref]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSend();
  }

  function handleComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSend();
    }
  }

  const remainingChars = CHAT_LIMITS.message - value.length;
  const showCharCounter = value.length >= CHAR_COUNTER_THRESHOLD;
  const nearLimit = remainingChars <= 30;

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-border bg-bg px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-end gap-2 rounded-xl border border-border bg-surface-1 px-3 py-2 transition-colors focus-within:border-ia focus-within:ring-2 focus-within:ring-ia/40">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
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
            onClick={onStop}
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

      <div id="tinho-composer-hint" className="mt-1.5 flex items-center justify-between px-1 text-[0.7rem] text-muted">
        <span className="hidden sm:inline">Enter envia · Shift+Enter quebra linha</span>
        <span className="sm:hidden">Respostas geradas por IA podem conter imprecisões</span>
        {showCharCounter && (
          <span className={`ml-auto font-mono tabular-nums ${nearLimit ? "font-semibold text-danger" : "text-muted"}`}>
            {value.length}/{CHAT_LIMITS.message}
          </span>
        )}
      </div>
    </form>
  );
}
