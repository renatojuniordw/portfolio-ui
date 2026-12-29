import * as React from "react";
import { MessageSquare, X } from "lucide-react";

interface Props {
  ref: React.Ref<HTMLButtonElement>;
  open: boolean;
  hasHistory: boolean;
  onToggle: () => void;
}

export function ChatLauncher({ ref, open, hasHistory, onToggle }: Props) {
  return (
    <div
      className="fixed z-40 flex items-center gap-3"
      style={{
        right: "max(1.5rem, env(safe-area-inset-right))",
        bottom: "max(1.5rem, env(safe-area-inset-bottom))",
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
        ref={ref}
        type="button"
        onClick={onToggle}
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
        {!open && hasHistory && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-bg bg-success"
          />
        )}
      </button>
    </div>
  );
}
