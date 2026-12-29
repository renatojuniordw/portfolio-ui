import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";

export function CaseFooter({ nextProject }: { nextProject: Project | null }) {
  return (
    <section
      aria-label="Próximos passos"
      className="mt-20 grid grid-cols-1 gap-6 border-t border-border pt-12 md:grid-cols-2"
    >
      {nextProject && (
        <Link
          href={nextProject.link}
          className="group flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface-1 p-7 transition-colors hover:border-text"
        >
          <span className="text-xs font-medium uppercase tracking-widest text-muted">Próximo case</span>
          <div>
            <p className="font-display text-xl font-medium text-text transition-colors group-hover:text-text-secondary">
              {nextProject.title}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-text-secondary">{nextProject.description}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text">
            Ver case
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
            />
          </span>
        </Link>
      )}

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface-1/60 p-7">
        <span className="text-xs font-medium uppercase tracking-widest text-muted">Contato</span>
        <div>
          <p className="font-display text-xl font-medium text-text">
            Quer conversar sobre uma arquitetura parecida?
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            Disponível para projetos de IA aplicada, automação e engenharia front-end.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/contato"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-text px-5 py-2.5 text-sm font-medium text-bg transition-all hover:opacity-90 active:scale-[0.98]"
          >
            Vamos conversar
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href="/projetos"
            className="inline-flex min-h-11 items-center text-sm font-medium text-text-secondary transition-colors hover:text-text"
          >
            Todos os projetos
          </Link>
        </div>
      </div>
    </section>
  );
}
