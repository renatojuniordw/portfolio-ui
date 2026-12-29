import { Sparkles, Trash2, X } from "lucide-react";

interface Props {
  busy: boolean;
  canClear: boolean;
  onClear: () => void;
  onClose: () => void;
}

export function ChatHeader({ busy, canClear, onClear, onClose }: Props) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface-2/70 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ia/25 bg-ia/10 text-ia"
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <h2 id="tinho-chat-title" className="truncate font-display text-sm font-semibold leading-tight text-text">
            Tinho
          </h2>
          <p id="tinho-chat-subtitle" className="truncate text-xs text-text-secondary">
            {busy ? "Respondendo…" : "Assistente de IA do Renato"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {canClear && (
          <button
            type="button"
            onClick={onClear}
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
          onClick={onClose}
          aria-label="Fechar assistente"
          title="Fechar (Esc)"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-1 hover:text-text"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}
