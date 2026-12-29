import { ExternalLink } from "lucide-react";
import { CaseMarkdown } from "@/components/projects/CaseMarkdown";
import { VideoGallery } from "@/components/projects/VideoGallery";
import { caseIcon } from "@/components/projects/case-icons";
import { CaseStudyBlock } from "@/components/ui/CaseStudyBlock";
import type { HubCase } from "@/lib/hub/types";
import { extraSectionIds } from "@/lib/project-sections";

// Em colunas, parágrafos não se partem e o título fica com o texto; listas fluem item a item.
const COLUMN_FLOW = "[&>*:not(ul):not(ol)]:break-inside-avoid [&>h3]:break-after-avoid [&_li]:break-inside-avoid";
const COLUMNS = {
  2: `md:columns-2 md:gap-8 ${COLUMN_FLOW}`,
  3: `md:columns-3 md:gap-8 ${COLUMN_FLOW}`,
} as const;

/** Coluna principal do case: visão geral, case study, funcionalidades e seções extras. */
export function CaseSections({ project, iconClass }: { project: HubCase; iconClass: string }) {
  const { slug: id, overviewTitle, overview, featuresTitle, features, sections } = project;
  return (
    <>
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
    </>
  );
}
