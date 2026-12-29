import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronDown } from "lucide-react";
import { sourceHref, sourceLabel } from "@/lib/chat/sources";
import type { ChatSource } from "@/lib/hub/types";

interface Props {
  messageId: string;
  sources: ChatSource[];
  open: boolean;
  highlighted: number | null;
  onToggle: (open: boolean) => void;
  onNavigate: () => void;
}

/** Id usado para rolar até a fonte quando a citação é clicada. */
export const sourceElementId = (messageId: string, n: number) => `tinho-source-${messageId}-${n}`;

export function ChatSources({ messageId, sources, open, highlighted, onToggle, onNavigate }: Props) {
  return (
    <details
      open={open}
      onToggle={(e) => onToggle(e.currentTarget.open)}
      className="group mt-1.5 max-w-[90%] rounded-lg border border-border/80 bg-surface-2/60 px-2.5 py-1.5 text-xs text-text-secondary"
    >
      <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-ia select-none [&::-webkit-details-marker]:hidden">
        <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Fontes ({sources.length})</span>
        <ChevronDown
          className="ml-auto h-3.5 w-3.5 transition-transform group-open:rotate-180"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </summary>
      <ul className="mt-2 space-y-1 border-t border-border/70 pt-2">
        {sources.map((s) => {
          const href = sourceHref(s);
          const isHighlighted = highlighted === s.n;
          return (
            <li
              key={s.n}
              id={sourceElementId(messageId, s.n)}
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
                  onClick={onNavigate}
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
  );
}
