import { SplitText } from "@/components/fx/SplitText";
import { Button } from "@/components/ui/button";
import { CaseStudyBlock } from "@/components/ui/CaseStudyBlock";
import { ArrowRight, ArrowUpRight, ExternalLink, Github, Code2 } from "lucide-react";
import Link from "next/link";
import { projectJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProjectCase } from "@/types/project";
import { PROJECTS } from "@/lib/projects";
import { extraSectionIds } from "@/lib/projects/helpers";

interface ProjectTemplateProps {
  project: ProjectCase;
}

export function ProjectTemplate({ project }: ProjectTemplateProps) {
  const {
    id,
    jsonLd,
    breadcrumbs,
    categoryBadge,
    title,
    shortDescription,
    githubUrl,
    liveUrl,
    overviewTitle = "O Projeto",
    overviewContent,
    featuresTitle = "Funcionalidades Principais",
    features,
    extraSections,
    sidebarTechStackTitle = "Tech Stack",
    sidebarTechStack,
    sidebarExtraCards,
  } = project;

  return (
    <div className="pt-32 pb-24 px-6 max-w-5xl mx-auto">
      <JsonLd data={projectJsonLd(jsonLd)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      {project.schemas?.map((schema, index) => (
        <JsonLd key={`${id}-schema-${index}`} data={schema} />
      ))}

      <nav aria-label="Breadcrumb" className="mb-6 text-sm font-medium">
        <ol className="flex flex-wrap items-center gap-1.5 text-text-secondary">
          <li>
            <Link href="/" className="inline-flex min-h-11 items-center hover:text-text transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted">
            ›
          </li>
          <li>
            <Link href="/projetos" className="inline-flex min-h-11 items-center hover:text-text transition-colors">
              Projetos
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted">
            ›
          </li>
          <li aria-current="page" className="text-text line-clamp-1">
            {project.title}
          </li>
        </ol>
      </nav>

      <article>
        <header className="mb-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-block px-4 py-1.5 bg-surface-1 text-text text-xs font-medium rounded-full uppercase tracking-wider">
                  {categoryBadge}
                </span>
                {project.card.status === "em-desenvolvimento" && (
                  <span className="inline-block px-4 py-1.5 border border-border text-text-secondary text-xs font-medium rounded-full uppercase tracking-wider">
                    Em desenvolvimento
                  </span>
                )}
                {project.card.status === "desativado" && (
                  <span className="inline-block px-4 py-1.5 border border-border text-text-secondary text-xs font-medium rounded-full uppercase tracking-wider">
                    Desativado
                  </span>
                )}
                {project.card.group === "unificando" && (
                  <Link
                    href="/unificando"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 border border-ia/30 bg-ia/5 text-ia text-xs font-medium rounded-full uppercase tracking-wider transition-colors hover:bg-ia/10"
                  >
                    ⬡ Parte do Unificando
                  </Link>
                )}
              </div>
              <SplitText
                as="h1"
                text={title}
                className="text-4xl md:text-6xl font-display font-light tracking-tight mb-6 text-text"
              />
              <div className="text-xl text-text-secondary font-light leading-relaxed">
                {shortDescription}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              {githubUrl && (
                <Button
                  size="lg"
                  variant="outline"
                  className="h-auto min-h-12 w-full whitespace-normal py-3 text-center sm:w-auto rounded-full border-border text-text hover:border-text hover:bg-transparent font-medium text-sm"
                  asChild
                >
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                    <Github className="mr-2" size={18} aria-hidden="true" />
                    Ver no GitHub
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </Button>
              )}
              {liveUrl && (
                <Button
                  size="lg"
                  className="h-auto min-h-12 whitespace-normal py-3 text-center bg-text text-bg hover:opacity-90 transition-opacity font-medium w-full sm:w-auto rounded-full text-sm"
                  asChild
                >
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                    Acesse o site
                    <span className="sr-only"> de {project.card.title} (abre em nova aba)</span>
                    <ExternalLink className="ml-2" size={18} aria-hidden="true" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-16">
            {/* Overview */}
            {overviewContent && (
              <section className="space-y-6">
                <h2 className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text">
                  {overviewTitle}
                </h2>
                <div className="text-text-secondary space-y-4 text-lg font-light leading-relaxed">
                  {overviewContent}
                </div>
              </section>
            )}

            {/* Participação */}
            {project.role && (
              <section aria-labelledby="participacao-heading" className="space-y-4">
                <h2
                  id="participacao-heading"
                  className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text"
                >
                  Participação
                </h2>
                <div className="text-text-secondary text-lg font-light leading-relaxed">
                  {project.role}
                </div>
              </section>
            )}

            {/* Case Study */}
            {project.caseStudy && (
              <section className="space-y-8">
                <h2 className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text">
                  Case Study
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  <CaseStudyBlock type="challenge">{project.caseStudy.challenge}</CaseStudyBlock>
                  <CaseStudyBlock type="solution">{project.caseStudy.solution}</CaseStudyBlock>
                  <CaseStudyBlock type="result">{project.caseStudy.result}</CaseStudyBlock>
                </div>
              </section>
            )}

            {/* Features */}
            {features && features.length > 0 && (
              <section className="space-y-8">
                <h2 className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text">
                  {featuresTitle}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {features.map((feature, i) => (
                    <article
                      key={i}
                      className="project-card hover:border-text transition-colors duration-300 flex flex-col justify-between"
                    >
                      <div>
                        {feature.icon && (
                          <div aria-hidden="true" className="mb-6 bg-bg w-12 h-12 rounded-full border border-border flex items-center justify-center">
                             {feature.icon}
                          </div>
                        )}
                        <h3 className="text-xl font-medium text-text mb-2">{feature.title}</h3>
                        <p className="text-text-secondary text-sm font-light leading-relaxed">{feature.description}</p>
                      </div>
                      {feature.link && (
                        <a
                          href={feature.link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ia hover:opacity-80 transition-opacity"
                        >
                          {feature.link.label}
                          <span className="sr-only"> (abre em nova aba)</span>
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Extra Sections */}
            {extraSections && extraSections.map((section, idx) => {
              const ids = extraSectionIds(id, section.id, idx);
              return (
                <section
                  key={ids.anchor}
                  id={ids.anchor}
                  className="project-card space-y-6"
                  aria-labelledby={ids.heading}
                >
                  {section.icon && (
                     <div aria-hidden="true" className="w-12 h-12 rounded-full bg-bg border border-border flex items-center justify-center">
                        {section.icon}
                     </div>
                  )}
                  <h2
                    id={ids.heading}
                    className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text flex items-center gap-3"
                  >
                    {section.title}
                  </h2>

                  <div className="text-text-secondary text-lg font-light leading-relaxed space-y-4">
                    {section.content}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="space-y-8">
            {/* Tech Stack */}
            {sidebarTechStack && sidebarTechStack.length > 0 && (
              <div className="project-card">
                <h3 className="text-lg font-medium mb-6 flex items-center gap-2 text-text">
                  <Code2 size={20} className="text-text" aria-hidden="true" />{" "}
                  {sidebarTechStackTitle}
                </h3>
                <div className="space-y-4 text-sm">
                  {sidebarTechStack.map((tech, i) => (
                    <div key={i} className="flex flex-col">
                      <span className="text-xs text-muted uppercase font-medium tracking-wider">
                        {tech.label}
                      </span>
                      <span className="text-text font-medium">{tech.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Extra Cards */}
            {sidebarExtraCards && sidebarExtraCards.map((card, i) => (
              <div key={i} className="project-card">
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-text">
                  {card.icon}
                  {card.title}
                </h3>
                <div className="text-sm text-text-secondary leading-relaxed font-light">
                  {card.content}
                </div>
              </div>
            ))}
          </aside>
        </div>

        <ProjectCaseFooter currentId={id} />
      </article>
    </div>
  );
}

function ProjectCaseFooter({ currentId }: { currentId: string }) {
  const currentIndex = PROJECTS.findIndex((p) => p.id === currentId);
  const nextProject =
    currentIndex >= 0 ? PROJECTS[(currentIndex + 1) % PROJECTS.length] : null;

  return (
    <section
      aria-label="Próximos passos"
      className="mt-20 border-t border-border pt-12 grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {nextProject && nextProject.id !== currentId && (
        <Link
          href={nextProject.link}
          className="group flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface-1 p-7 transition-colors hover:border-text"
        >
          <span className="text-xs font-medium uppercase tracking-widest text-muted">
            Próximo case
          </span>
          <div>
            <p className="font-display text-xl font-medium text-text group-hover:text-text-secondary transition-colors">
              {nextProject.title}
            </p>
            <p className="mt-1 text-sm text-text-secondary line-clamp-2">
              {nextProject.description}
            </p>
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
        <span className="text-xs font-medium uppercase tracking-widest text-muted">
          Contato
        </span>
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
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-text px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          >
            Vamos conversar
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href="/projetos"
            className="inline-flex min-h-11 items-center text-sm font-medium text-text-secondary hover:text-text transition-colors"
          >
            Todos os projetos
          </Link>
        </div>
      </div>
    </section>
  );
}
