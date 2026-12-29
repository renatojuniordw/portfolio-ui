import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProjects, pickFeatured } from "@/lib/projects";
import { PROJECT_AREAS } from "@/lib/project-areas";

export async function FeaturedProjectsSection() {
  const projects = await getProjects();
  const featured = pickFeatured(projects);
  if (featured.length === 0) {
    // Hub fora do ar (ou sem destaques): mantém a seção e a âncora, com um aviso em vez de sumir.
    return (
      <section
        id="projetos-selecionados"
        aria-labelledby="projetos-selecionados-heading"
        className="section-wrapper bg-surface-1/60"
      >
        <div className="max-w-6xl mx-auto">
          <span className="section-label">Trabalho</span>
          <h2 id="projetos-selecionados-heading" className="section-title">
            Projetos selecionados
          </h2>
          <p className="mt-4 max-w-xl text-lg text-text-secondary font-light">
            Os projetos estão indisponíveis no momento.{" "}
            <Link href="/projetos" className="font-medium text-text underline underline-offset-4">
              Tente a página de projetos
            </Link>
            .
          </p>
        </div>
      </section>
    );
  }
  const [leadProject, ...secondaryProjects] = featured;

  return (
    <section
      id="projetos-selecionados"
      aria-labelledby="projetos-selecionados-heading"
      className="section-wrapper bg-surface-1/60"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <span className="section-label">Trabalho</span>
            <h2 id="projetos-selecionados-heading" className="section-title">
              Projetos selecionados
            </h2>
            <p className="mt-4 max-w-xl text-lg text-text-secondary font-light">
              {featured.length} cases em destaque, entre {projects.length}.
            </p>
          </div>
          <Link
            href="/projetos"
            className="inline-flex min-h-11 w-max items-center gap-2 rounded-full border border-border bg-bg px-6 text-sm font-medium text-text transition-colors hover:border-text shrink-0"
          >
            Ver todos os projetos
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {leadProject && (
            <li key={leadProject.id} className="min-w-0 md:col-span-2">
              <article className="group rounded-3xl border border-border bg-bg p-7 sm:p-9 lg:p-10 transition-colors duration-300 hover:border-text-secondary">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-center">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-widest text-muted">
                      <span aria-hidden="true" className="font-mono text-tech tabular-nums">
                        01
                      </span>
                      <span aria-hidden="true" className="h-3 w-px bg-border" />
                      <span>{leadProject.category}</span>
                    </div>
                    <h3 className="font-display text-3xl lg:text-4xl font-medium leading-tight tracking-tight text-text">
                      {leadProject.title}
                    </h3>
                    <p className="max-w-xl text-base leading-relaxed text-text-secondary">
                      {leadProject.description}
                    </p>
                    <div className="pt-2">
                      <Link
                        href={leadProject.link}
                        className="inline-flex min-h-11 w-max items-center gap-2 rounded-full bg-text px-6 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
                      >
                        Ver case<span className="sr-only"> {leadProject.title}</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                        />
                      </Link>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface-1/70 p-6">
                    <div>
                      <span className="block text-xs font-medium uppercase tracking-widest text-muted mb-3">
                        Áreas de atuação
                      </span>
                      <ul className="flex flex-wrap gap-2">
                        {leadProject.areas.map((area) => (
                          <li
                            key={area}
                            className="rounded-full border border-border bg-bg px-3 py-1 text-xs font-medium text-text"
                          >
                            {PROJECT_AREAS[area]}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {leadProject.techs.length > 0 && (
                      <div className="border-t border-border pt-4">
                        <span className="block text-xs font-medium uppercase tracking-widest text-muted mb-2.5">
                          Stack & Conceitos
                        </span>
                        <p className="text-sm text-text-secondary leading-relaxed">
                          {leadProject.techs.slice(0, 5).join(" · ")}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </li>
          )}

          {secondaryProjects.map((project, idx) => (
            <li key={project.id} className="min-w-0">
              <article className="group flex h-full flex-col rounded-3xl border border-border bg-bg p-7 sm:p-8 transition-colors duration-300 hover:border-text-secondary">
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-widest text-muted">
                    <span aria-hidden="true" className="font-mono tabular-nums">
                      {String(idx + 2).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true" className="h-3 w-px bg-border" />
                    <span>{project.category}</span>
                  </div>
                  <h3 className="font-display text-2xl font-medium leading-tight tracking-tight text-text">
                    {project.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    {project.description}
                  </p>
                  <p className="text-xs text-text-secondary">
                    <span className="sr-only">Áreas: </span>
                    {project.areas.map((area) => PROJECT_AREAS[area]).join(" · ")}
                  </p>
                  <Link
                    href={project.link}
                    className="mt-auto inline-flex min-h-11 w-max items-center gap-2 pt-2 text-sm font-medium text-text underline-offset-4 hover:underline"
                  >
                    Ver case<span className="sr-only"> {project.title}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                    />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
