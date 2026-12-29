import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { PROJECT_AREAS } from "@/lib/project-areas";
import { ACCENT_DOT } from "@/lib/project-theme";
import { cn } from "@/lib/utils";

const MAX_VISIBLE_TECHS = 3;

export function ProjectGrid({ projects }: { projects: Project[] }) {
  // Promove o primeiro destaque para largura total quando a contagem é ímpar (>= 3),
  // criando hierarquia editorial sem deixar célula órfã no grid de 2 colunas.
  const leadFeaturedId =
    projects.length >= 3 && projects.length % 2 === 1
      ? projects.find((p) => p.featured)?.id ?? null
      : null;

  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {projects.map((project) => {
        const isLead = project.id === leadFeaturedId;
        const accentDot = ACCENT_DOT[project.accent] ?? "bg-text";
        const visibleTechs = project.techs.slice(0, MAX_VISIBLE_TECHS);
        const extraTechs = project.techs.length - visibleTechs.length;

        return (
          <li key={project.id} className={cn("min-w-0", isLead && "md:col-span-2")}>
            <article
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface-1 transition-colors duration-300 hover:border-text-secondary hover:bg-surface-2 focus-within:ring-2 focus-within:ring-tech focus-within:ring-offset-2 focus-within:ring-offset-bg",
                isLead && project.thumbnail && "md:grid md:grid-cols-[1.15fr_1fr]",
              )}
            >
              {project.thumbnail ? (
                <div
                  className={cn(
                    "relative overflow-hidden border-b border-border bg-bg",
                    isLead ? "aspect-[16/10] md:aspect-auto md:h-full md:border-r md:border-b-0" : "aspect-[16/10]",
                  )}
                >
                  <Image
                    src={project.thumbnail.src}
                    width={project.thumbnail.width}
                    height={project.thumbnail.height}
                    alt={project.thumbnail.alt}
                    sizes={isLead ? "(max-width: 768px) 100vw, 560px" : "(max-width: 768px) 100vw, 520px"}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
                  />
                </div>
              ) : (
                <div aria-hidden="true" className={`h-1 w-full ${accentDot} opacity-70`} />
              )}

              <div className="flex flex-1 flex-col gap-4 p-7">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${accentDot}`} />
                  <span>{project.category}</span>
                  {project.status === "em-desenvolvimento" && (
                    <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] normal-case tracking-normal text-text-secondary">
                      Em desenvolvimento
                    </span>
                  )}
                  {project.status === "desativado" && (
                    <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] normal-case tracking-normal text-text-secondary">
                      Desativado
                    </span>
                  )}
                  {project.featured && (
                    <span className="ml-auto font-mono text-[11px] text-text-secondary">
                      Destaque
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <h3
                    className={cn(
                      "font-display font-medium leading-tight tracking-tight text-text break-words",
                      isLead ? "text-2xl md:text-3xl" : "text-xl",
                    )}
                  >
                    {project.title}
                  </h3>
                  <p className={cn("text-sm leading-relaxed text-text-secondary", isLead ? "line-clamp-3" : "line-clamp-2")}>
                    {project.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  {project.areas.length > 0 && (
                    <span>
                      <span className="sr-only">Áreas: </span>
                      {project.areas.map((area) => PROJECT_AREAS[area]).join(" · ")}
                    </span>
                  )}
                  {project.hubCounts && (
                    <span className="font-mono tabular-nums">
                      {project.hubCounts.documents} docs
                      {project.hubCounts.decisions > 0 &&
                        ` · ${project.hubCounts.decisions} ${project.hubCounts.decisions === 1 ? "ADR" : "ADRs"}`}
                    </span>
                  )}
                </div>

                {visibleTechs.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5" aria-label="Tecnologias">
                    {visibleTechs.map((tech) => (
                      <li
                        key={tech}
                        className="inline-block rounded-full border border-border bg-bg px-2.5 py-0.5 text-xs font-medium text-text-secondary"
                      >
                        {tech}
                      </li>
                    ))}
                    {extraTechs > 0 && (
                      <li className="inline-block rounded-full border border-border bg-bg px-2.5 py-0.5 font-mono text-xs tabular-nums text-muted">
                        +{extraTechs}
                      </li>
                    )}
                  </ul>
                )}

                <div className="mt-auto pt-2">
                  <Link
                    href={project.link}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text underline-offset-4 transition-colors after:absolute after:inset-0 hover:text-text-secondary hover:underline focus-visible:outline-none"
                  >
                    Ver case<span className="sr-only"> {project.title}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                    />
                  </Link>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
