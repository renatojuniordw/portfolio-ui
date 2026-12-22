import { SplitText } from "@/components/fx/SplitText";
import { Button } from "@/components/ui/button";
import { CaseStudyBlock } from "@/components/ui/CaseStudyBlock";
import { SocialLinkCard } from "@/components/ui/SocialLinkCard";
import { ArrowRight, ArrowUpRight, ExternalLink, Github, Globe, Code2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  breadcrumbJsonLd,
  organizationJsonLd,
  projectJsonLd,
  serviceJsonLd,
} from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { CaseMarkdown } from "@/components/projects/CaseMarkdown";
import { VideoGallery } from "@/components/projects/VideoGallery";
import { caseIcon } from "@/components/projects/case-icons";
import type { HubCase } from "@/lib/hub/types";
import type { Project } from "@/lib/projects";
import { extraSectionIds } from "@/lib/project-sections";
import { projectBreadcrumbs, projectJsonLdData } from "@/lib/project-seo";

// Classes completas e estáticas: o Tailwind só gera o que encontra escrito.
const ACCENT_TEXT = { ia: "text-ia", tech: "text-tech", barraco: "text-barraco" } as const;
const ACCENT_HOVER = {
  ia: "group-hover:bg-ia",
  tech: "group-hover:bg-tech",
  barraco: "group-hover:bg-barraco",
} as const;
// Em colunas, parágrafos não se partem e o título fica com o texto; listas fluem item a item.
const COLUMN_FLOW = "[&>*:not(ul):not(ol)]:break-inside-avoid [&>h3]:break-after-avoid [&_li]:break-inside-avoid";
const COLUMNS = {
  2: `md:columns-2 md:gap-8 ${COLUMN_FLOW}`,
  3: `md:columns-3 md:gap-8 ${COLUMN_FLOW}`,
} as const;
const LINK_ICON: Record<string, LucideIcon> = { site: Globe, github: Github, external: ExternalLink };
const SCHEMAS = { organization: organizationJsonLd, service: serviceJsonLd } as const;

interface ProjectTemplateProps {
  project: HubCase;
  nextProject: Project | null;
}

export function ProjectTemplate({ project, nextProject }: ProjectTemplateProps) {
  const {
    slug: id,
    badge,
    title,
    tagline,
    githubUrl,
    liveUrl,
    overviewTitle,
    overview,
    featuresTitle,
    features,
    sections,
    sidebarTitle,
    sidebar,
    cards,
    accent,
  } = project;
  const iconClass = ACCENT_TEXT[accent];

  return (
    <div className="pt-32 pb-24 px-6 max-w-5xl mx-auto">
      <JsonLd data={projectJsonLd(projectJsonLdData(project))} />
      <JsonLd data={breadcrumbJsonLd(projectBreadcrumbs(project))} />
      {project.schemas.map((name) => (
        <JsonLd key={`${id}-schema-${name}`} data={SCHEMAS[name]()} />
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
            {title}
          </li>
        </ol>
      </nav>

      <article>
        <header className="mb-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-block px-4 py-1.5 bg-surface-1 text-text text-xs font-medium rounded-full uppercase tracking-wider">
                  {badge}
                </span>
                {project.status === "development" && (
                  <span className="inline-block px-4 py-1.5 border border-border text-text-secondary text-xs font-medium rounded-full uppercase tracking-wider">
                    Em desenvolvimento
                  </span>
                )}
                {project.status === "disabled" && (
                  <span className="inline-block px-4 py-1.5 border border-border text-text-secondary text-xs font-medium rounded-full uppercase tracking-wider">
                    Desativado
                  </span>
                )}
                {project.group === "unificando" && (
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
                <CaseMarkdown inline>{tagline}</CaseMarkdown>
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
                    <span className="sr-only"> de {project.cardTitle} (abre em nova aba)</span>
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
            <section className="space-y-6">
              <h2 className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text">
                {overviewTitle}
              </h2>
              <div className="text-text-secondary space-y-4 text-lg font-light leading-relaxed">
                <CaseMarkdown>{overview}</CaseMarkdown>
              </div>
            </section>

            {/* Participação */}
            {project.role && (
              <section aria-labelledby="participacao-heading" className="space-y-4">
                <h2
                  id="participacao-heading"
                  className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text"
                >
                  Participação
                </h2>
                <div className="text-text-secondary text-lg font-light leading-relaxed">{project.role}</div>
              </section>
            )}

            {/* Case Study */}
            {project.caseStudy && (
              <section className="space-y-8">
                <h2 className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text">
                  Case Study
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  <CaseStudyBlock type="challenge">
                    <CaseMarkdown>{project.caseStudy.challenge}</CaseMarkdown>
                  </CaseStudyBlock>
                  <CaseStudyBlock type="solution">
                    <CaseMarkdown>{project.caseStudy.solution}</CaseMarkdown>
                  </CaseStudyBlock>
                  <CaseStudyBlock type="result">
                    <CaseMarkdown>{project.caseStudy.result}</CaseMarkdown>
                  </CaseStudyBlock>
                </div>
              </section>
            )}

            {/* Features */}
            {features.length > 0 && (
              <section className="space-y-8">
                <h2 className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text">
                  {featuresTitle}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {features.map((feature) => {
                    const Icon = caseIcon(feature.icon);
                    return (
                      <article
                        key={feature.title}
                        className="project-card hover:border-text transition-colors duration-300 flex flex-col justify-between"
                      >
                        <div>
                          {Icon && (
                            <div
                              aria-hidden="true"
                              className="mb-6 bg-bg w-12 h-12 rounded-full border border-border flex items-center justify-center"
                            >
                              <Icon className={iconClass} size={24} />
                            </div>
                          )}
                          <h3 className="text-xl font-medium text-text mb-2">{feature.title}</h3>
                          <p className="text-text-secondary text-sm font-light leading-relaxed">
                            {feature.description}
                          </p>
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
                    );
                  })}
                </div>
              </section>
            )}

            {/* Extra Sections */}
            {sections.map((section, idx) => {
              const ids = extraSectionIds(id, section.id, idx);
              const Icon = caseIcon(section.icon);
              return (
                <section
                  key={ids.anchor}
                  id={ids.anchor}
                  className="project-card space-y-6"
                  aria-labelledby={ids.heading}
                >
                  {Icon && (
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-full bg-bg border border-border flex items-center justify-center"
                    >
                      <Icon className={iconClass} />
                    </div>
                  )}
                  <h2
                    id={ids.heading}
                    className="text-2xl lg:text-3xl font-display font-light tracking-tight text-text flex items-center gap-3"
                  >
                    {section.title}
                  </h2>

                  <div
                    className={`text-text-secondary font-light leading-relaxed space-y-4 ${section.columns ? `text-sm ${COLUMNS[section.columns]}` : "text-lg"}`}
                  >
                    {section.widget === "videos" && <VideoGallery urls={project.videos} />}
                    {section.body && <CaseMarkdown>{section.body}</CaseMarkdown>}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="space-y-8">
            {/* Tech Stack */}
            {sidebar.length > 0 && (
              <div className="project-card">
                <h3 className="text-lg font-medium mb-6 flex items-center gap-2 text-text">
                  <Code2 size={20} className="text-text" aria-hidden="true" /> {sidebarTitle}
                </h3>
                <div className="space-y-4 text-sm">
                  {sidebar.map((tech) => (
                    <div key={tech.label} className="flex flex-col">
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
            {cards.map((card) => {
              const Icon = caseIcon(card.icon);
              return (
                <div key={card.title} className="project-card">
                  <h3 className="text-lg font-medium mb-4 flex items-center gap-2 text-text">
                    {Icon && <Icon size={20} className={iconClass} aria-hidden="true" />}
                    {card.title}
                  </h3>
                  <div className="text-sm text-text-secondary leading-relaxed font-light space-y-4">
                    {card.body && <CaseMarkdown>{card.body}</CaseMarkdown>}
                    {card.link && (
                      <Button variant="outline" size="sm" className="w-full rounded-full" asChild>
                        <a
                          href={card.link.href}
                          {...(/^https?:\/\//.test(card.link.href)
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                        >
                          {card.link.label} <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                        </a>
                      </Button>
                    )}
                    {card.links.length > 0 && (
                      <nav className="flex flex-col gap-3">
                        {card.links.map((link) => (
                          <SocialLinkCard
                            key={link.href}
                            href={link.href}
                            icon={LINK_ICON[link.kind] ?? ExternalLink}
                            label={link.label}
                            hoverAccentClass={ACCENT_HOVER[accent]}
                          />
                        ))}
                      </nav>
                    )}
                  </div>
                </div>
              );
            })}
          </aside>
        </div>

        <ProjectCaseFooter nextProject={nextProject} />
      </article>
    </div>
  );
}

function ProjectCaseFooter({ nextProject }: { nextProject: Project | null }) {
  return (
    <section
      aria-label="Próximos passos"
      className="mt-20 border-t border-border pt-12 grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {nextProject && (
        <Link
          href={nextProject.link}
          className="group flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface-1 p-7 transition-colors hover:border-text"
        >
          <span className="text-xs font-medium uppercase tracking-widest text-muted">Próximo case</span>
          <div>
            <p className="font-display text-xl font-medium text-text group-hover:text-text-secondary transition-colors">
              {nextProject.title}
            </p>
            <p className="mt-1 text-sm text-text-secondary line-clamp-2">{nextProject.description}</p>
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
