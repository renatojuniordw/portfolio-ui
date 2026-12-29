import { ArrowUp, Sparkles } from "lucide-react";

export function ChatEmptyState({ prompts, onPick }: { prompts: string[]; onPick: (prompt: string) => void }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 py-2">
      <div className="space-y-2.5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-ia/20 bg-ia/10 px-2.5 py-1 text-xs font-medium text-ia">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Baseado no portfólio e blog</span>
        </div>
        <p className="text-sm leading-relaxed text-text">
          Oi! Sou o <strong className="font-semibold">Tinho</strong>, apelido de colégio do Renato que virou IA.
        </p>
        <p className="text-xs leading-relaxed text-text-secondary">
          Pergunte sobre a trajetória, projetos, decisões de arquitetura ou artigos dele.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted">Sugestões para começar</p>
        <div className="flex flex-col gap-1.5">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPick(prompt)}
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
  );
}
