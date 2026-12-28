import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Github } from "lucide-react";
import { SplitText } from "@/components/fx/SplitText";
import { Button } from "@/components/ui/button";
import {
  breadcrumbJsonLd,
  organizationJsonLd,
  projectJsonLd,
  serviceJsonLd,
} from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { CaseMarkdown } from "@/components/projects/CaseMarkdown";
import { CaseFooter } from "@/components/projects/CaseFooter";
import { CaseSections } from "@/components/projects/CaseSections";
import { CaseSidebar } from "@/components/projects/CaseSidebar";
import type { HubCase } from "@/lib/hub/types";
import type { Project } from "@/lib/projects";
import { PROJECT_AREAS } from "@/lib/project-areas";
import { ACCENT_DOT } from "@/lib/project-theme";
import { extraSectionIds } from "@/lib/project-sections";
import { projectBreadcrumbs, projectJsonLdData } from "@/lib/project-seo";

// Classes completas e estáticas: o Tailwind só gera o que encontra escrito.
const ACCENT_TEXT = { ia: "text-ia", tech: "text-tech", barraco: "text-barraco" } as const;
const ACCENT_BG = { ia: "bg-ia", tech: "bg-tech", barraco: "bg-barraco" } as const;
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
    featuresTitle,
    features,
    sections,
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
              <CaseSections project={project} iconClass={iconClass} />
            </div>

            <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <CaseSidebar project={project} tocItems={tocItems} iconClass={iconClass} />
            </aside>
          </div>

          {hubInsights}

          <CaseFooter nextProject={nextProject} />
        </article>
      </div>
    </>
  );
}
