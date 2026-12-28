import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink, Github, Globe, Code2, ListTree, type LucideIcon } from "lucide-react";
import { SplitText } from "@/components/fx/SplitText";
import { Button } from "@/components/ui/button";
import { CaseStudyBlock } from "@/components/ui/CaseStudyBlock";
import { SocialLinkCard } from "@/components/ui/SocialLinkCard";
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
import { PROJECT_AREAS } from "@/lib/project-areas";
import { ACCENT_DOT } from "@/lib/project-theme";
import { extraSectionIds } from "@/lib/project-sections";
import { projectBreadcrumbs, projectJsonLdData } from "@/lib/project-seo";

// Classes completas e estáticas: o Tailwind só gera o que encontra escrito.
const ACCENT_TEXT = { ia: "text-ia", tech: "text-tech", barraco: "text-barraco" } as const;
const ACCENT_BG = { ia: "bg-ia", tech: "bg-tech", barraco: "bg-barraco" } as const;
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
  hubInsights?: ReactNode;
}

export function ProjectTemplate({ project, nextProject, hubInsights }: ProjectTemplateProps) {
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
    thumbnail,
    areas,
    techs,
    counts,
  } = project;

  const iconClass = ACCENT_TEXT[accent];
  const accentDot = ACCENT_DOT[accent] ?? "bg-text";
  const hasHubInsights = counts.documents > 0 || counts.decisions > 0;

  const tocItems: { id: string; label: string }[] = [
    { id: "visao-geral", label: overviewTitle },
    ...(project.caseStudy ? [{ id: "case-study", label: "Case Study" }] : []),
    ...(features.length > 0 ? [{ id: "funcionalidades", label: featuresTitle }] : []),
    ...sections.map((section, idx) => ({
      id: extraSectionIds(id, section.id, idx).anchor,
      label: section.title,
    })),
    ...(hasHubInsights ? [{ id: "hub-insights-section", label: "Documentação e decisões" }] : []),
  ];

  const metaItems = [
    ...(project.role ? [{ label: "Participação", value: project.role }] : []),
    ...(areas.length > 0
      ? [{ label: "Áreas", value: areas.map((a) => PROJECT_AREAS[a]).join(" · ") }]
      : []),
    ...(techs.length > 0
      ? [{ label: "Stack principal", value: techs.slice(0, 4).join(" · ") }]
      : []),
    ...(hasHubInsights
      ? [
          {
            label: "Hub de conhecimento",
            value: `${counts.documents} docs${counts.decisions > 0 ? ` · ${counts.decisions} ADRs` : ""}`,
            href: "#hub-insights-section",
          },
        ]
      : []),
  ];

  return (
    <>
      <div
        aria-hidden="true"
        className={`reading-progress-bar fixed top-0 left-0 right-0 z-40 h-[2px] origin-left ${ACCENT_BG[accent]}`}
      />

      <div className="mx-auto max-w-5xl px-6 pt-24 pb-24">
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
          <header className="mb-10">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-1 px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-text">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${accentDot}`} />
                {badge}
              </span>
              {project.status === "development" && (
                <span className="inline-block rounded-full border border-border px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-text-secondary">
                  Em desenvolvimento
                </span>
              )}
              {project.status === "disabled" && (
                <span className="inline-block rounded-full border border-border px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-text-secondary">
                  Desativado
                </span>
              )}
              {project.group === "unificando" && (
                <Link
                  href="/unificando"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ia/30 bg-ia/5 px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-ia transition-colors hover:bg-ia/10"
                >
                  Parte do Unificando
                </Link>
              )}
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <SplitText
                  as="h1"
                  text={title}
                  className="mb-5 font-display text-4xl font-medium tracking-tight leading-[1.08] text-text text-balance md:text-5xl lg:text-6xl"
                />
                <div className="max-w-[65ch] text-lg font-light leading-relaxed text-text-secondary md:text-xl">
                  <CaseMarkdown inline>{tagline}</CaseMarkdown>
                </div>
              </div>

              {(githubUrl || liveUrl) && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
                  {liveUrl && (
                    <Button
                      size="lg"
                      className="h-12 w-full sm:w-auto rounded-full bg-text px-6 text-sm font-medium text-bg whitespace-nowrap transition-all hover:opacity-90 active:scale-[0.98]"
                      asChild
                    >
                      <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                        Acessar projeto
                        <span className="sr-only"> {project.cardTitle} (abre em nova aba)</span>
                        <ExternalLink className="ml-2" size={16} aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                  {githubUrl && (
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 w-full sm:w-auto rounded-full border-border px-6 text-sm font-medium text-text whitespace-nowrap transition-all hover:border-text hover:bg-transparent active:scale-[0.98]"
                      asChild
                    >
                      <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="mr-2" size={16} aria-hidden="true" />
                        GitHub
                        <span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </header>

          {metaItems.length > 0 && (
            <dl
              aria-label="Resumo do projeto"
              className="mb-12 grid grid-cols-1 gap-6 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {metaItems.map((item) => (
                <div key={item.label} className="space-y-1">
                  <dt className="text-xs font-medium uppercase tracking-widest text-muted">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium leading-snug text-text">
                    {item.href ? (
                      <a
                        href={item.href}
                        className="inline-flex min-h-11 items-center underline decoration-border underline-offset-4 transition-colors hover:decoration-text"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {thumbnail && (
            <figure className="mb-14 overflow-hidden rounded-3xl border border-border bg-surface-1">
              <Image
                src={thumbnail.src}
                width={thumbnail.width}
                height={thumbnail.height}
                alt={thumbnail.alt}
                priority
                sizes="(max-width: 1024px) 100vw, 976px"
                className="h-auto w-full object-cover"
              />
            </figure>
          )}

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-16 lg:col-span-8">
              {/* Overview */}
              <section id="visao-geral" aria-labelledby="visao-geral-heading" className="space-y-5">
                <h2
                  id="visao-geral-heading"
                  className="font-display text-2xl font-medium tracking-tight text-text lg:text-3xl"
                >
                  {overviewTitle}
                </h2>
                <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-text-secondary md:text-lg">
                  <CaseMarkdown>{overview}</CaseMarkdown>
                </div>
              </section>

              {/* Case Study */}
              {project.caseStudy && (
                <section id="case-study" aria-labelledby="case-study-heading" className="space-y-6 border-t border-border pt-12">
                  <h2
                    id="case-study-heading"
                    className="font-display text-2xl font-medium tracking-tight text-text lg:text-3xl"
                  >
                    Case Study
                  </h2>
                  <div className="grid grid-cols-1 gap-5">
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
                <section id="funcionalidades" aria-labelledby="funcionalidades-heading" className="space-y-6 border-t border-border pt-12">
                  <h2
                    id="funcionalidades-heading"
                    className="font-display text-2xl font-medium tracking-tight text-text lg:text-3xl"
                  >
                    {featuresTitle}
                  </h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {features.map((feature) => {
                      const Icon = caseIcon(feature.icon);
                      return (
                        <article
                          key={feature.title}
                          className="flex flex-col justify-between rounded-2xl border border-border bg-surface-1 p-6 transition-colors duration-300 hover:border-text-secondary"
                        >
                          <div>
                            {Icon && (
                              <div
                                aria-hidden="true"
                                className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-bg"
                              >
                                <Icon className={iconClass} size={20} />
                              </div>
                            )}
                            <h3 className="mb-2 font-display text-lg font-medium leading-snug text-text">
                              {feature.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-text-secondary">
                              {feature.description}
                            </p>
                          </div>
                          {feature.link && (
                            <a
                              href={feature.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium ${iconClass} hover:opacity-80 transition-opacity`}
                            >
                              {feature.link.label}
                              <span className="sr-only"> (abre em nova aba)</span>
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </a>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Extra Sections — fluxo editorial aberto, sem empilhar cards */}
              {sections.map((section, idx) => {
                const ids = extraSectionIds(id, section.id, idx);
                const Icon = caseIcon(section.icon);
                return (
                  <section
                    key={ids.anchor}
                    id={ids.anchor}
                    className="space-y-6 border-t border-border pt-12"
                    aria-labelledby={ids.heading}
                  >
                    <div className="flex items-center gap-3.5">
                      {Icon && (
                        <div
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-1"
                        >
                          <Icon className={iconClass} size={20} />
                        </div>
                      )}
                      <h2
                        id={ids.heading}
                        className="font-display text-2xl font-medium tracking-tight text-text lg:text-3xl"
                      >
                        {section.title}
                      </h2>
                    </div>

                    <div
                      className={`space-y-4 leading-relaxed text-text-secondary ${section.columns ? `text-sm ${COLUMNS[section.columns]}` : "max-w-[65ch] text-base md:text-lg"}`}
                    >
                      {section.widget === "videos" && <VideoGallery urls={project.videos} />}
                      {section.body && <CaseMarkdown>{section.body}</CaseMarkdown>}
                    </div>
                  </section>
                );
              })}
            </div>

            <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              {/* Índice do case (desktop) */}
              {tocItems.length > 2 && (
                <nav
                  aria-label="Seções deste case"
                  className="hidden rounded-2xl border border-border bg-surface-1 p-6 lg:block"
                >
                  <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted">
                    <ListTree size={14} aria-hidden="true" />
                    Neste case
                  </p>
                  <ol className="space-y-1.5 text-sm">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block py-1 text-text-secondary transition-colors hover:text-text"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Tech Stack */}
              {sidebar.length > 0 && (
                <div className="rounded-2xl border border-border bg-surface-1 p-6">
                  <h2 className="mb-5 flex items-center gap-2 font-display text-base font-medium text-text">
                    <Code2 size={18} className={iconClass} aria-hidden="true" />
                    {sidebarTitle}
                  </h2>
                  <dl className="divide-y divide-border/70 text-sm">
                    {sidebar.map((tech) => (
                      <div key={tech.label} className="py-2.5 first:pt-0 last:pb-0">
                        <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                          {tech.label}
                        </dt>
                        <dd className="mt-0.5 font-medium text-text">{tech.name}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {/* Extra Cards */}
              {cards.map((card) => {
                const Icon = caseIcon(card.icon);
                return (
                  <div key={card.title} className="rounded-2xl border border-border bg-surface-1 p-6">
                    <h2 className="mb-3 flex items-center gap-2 font-display text-base font-medium text-text">
                      {Icon && <Icon size={18} className={iconClass} aria-hidden="true" />}
                      {card.title}
                    </h2>
                    <div className="space-y-4 text-sm leading-relaxed text-text-secondary">
                      {card.body && <CaseMarkdown>{card.body}</CaseMarkdown>}
                      {card.link && (
                        <Button variant="outline" size="sm" className="w-full rounded-full" asChild>
                          <a
                            href={card.link.href}
                            {...(/^https?:\/\//.test(card.link.href)
                              ? { target: "_blank", rel: "noopener noreferrer" }
                              : {})}
                          >
                            {card.link.label}<span className="sr-only"> (abre em nova aba)</span> <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                          </a>
                        </Button>
                      )}
                      {card.links.length > 0 && (
                        <nav aria-label={card.title} className="flex flex-col gap-3">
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

          {hubInsights}

          <ProjectCaseFooter nextProject={nextProject} />
        </article>
      </div>
    </>
  );
}

function ProjectCaseFooter({ nextProject }: { nextProject: Project | null }) {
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
