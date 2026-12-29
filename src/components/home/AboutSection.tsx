import Link from "next/link";
import { Accessibility } from "lucide-react";
import { PROFILE, getYearsOfExperience } from "@/lib/constants";
import { ScrollReveal } from "@/components/fx/ScrollReveal";
import { courseLabel } from "@/lib/education";
import { getHubEducation, getHubProfile } from "@/lib/hub/data";

export async function AboutSection() {
  const yearsOfExperience = getYearsOfExperience();
  const [{ educations, certifications }, profile] = await Promise.all([getHubEducation(), getHubProfile()]);
  const issuers = [...new Set(certifications.map((c) => c.issuer).filter(Boolean))];
  const formation = [
    ...educations.slice(0, 2).map(courseLabel),
    ...(certifications.length ? [`${certifications.length} certificações ${issuers.join(", ")}`.trim()] : []),
  ].join(" • ");

  return (
    <section
      id="sobre"
      aria-labelledby="sobre-heading"
      className="section-wrapper bg-bg"
    >
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <h2 id="sobre-heading" className="section-title mb-8">
            Sobre mim
          </h2>
          <p className="max-w-3xl text-xl lg:text-2xl text-text-secondary font-light leading-relaxed mb-12 lg:mb-16">
            Meu nome é <strong>{PROFILE.fullName}</strong>. Sou{" "}
            <strong>Engenheiro de Software</strong> com foco atual em{" "}
            <strong>IA aplicada e automação</strong> — apoiado em anos de base
            sólida em front-end (React, Angular, Next.js) e arquitetura.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <div className="space-y-6 mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="col-span-1 p-8 project-card flex flex-col justify-between hover:border-text transition-colors duration-300">
                <div>
                  <span className="text-sm font-medium text-muted uppercase tracking-widest mb-4 block">
                    Experiência
                  </span>
                  <h3 className="text-6xl font-display font-light text-text mb-2">
                    {yearsOfExperience}+
                  </h3>
                  <p className="text-text-secondary text-lg font-light">
                    Anos de atuação com tecnologia
                  </p>
                </div>
              </article>

              <article className="col-span-1 md:col-span-2 p-8 project-card flex flex-col justify-center hover:border-text transition-colors duration-300">
                <span className="text-sm font-medium text-muted uppercase tracking-widest mb-6 block">
                  Foco e Formação
                </span>
                <div className="space-y-6">
                  {profile && (
                    <div>
                      <h3 className="text-xl font-medium text-text mb-1">{profile.currentRole.title}</h3>
                      <p className="text-text-secondary leading-relaxed">{profile.currentRole.summary}</p>
                    </div>
                  )}
                  {formation && (
                    <div className="pt-6 border-t border-border">
                      <h3 className="text-xl font-medium text-text mb-1">Formação</h3>
                      <p className="text-text-secondary leading-relaxed">{formation}</p>
                    </div>
                  )}
                </div>
              </article>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12">
          <Link
            href="/curriculo"
            className="inline-flex min-h-11 items-center justify-center px-8 py-4 bg-text text-bg rounded-full font-medium text-sm hover:opacity-90 transition-opacity group"
          >
            Ver currículo completo
            <span
              aria-hidden="true"
              className="ml-3 w-6 h-6 rounded-full bg-bg/20 flex items-center justify-center group-hover:bg-bg/30 transition-colors"
            >
              <span className="transform -rotate-45 block text-xs">→</span>
            </span>
          </Link>
        </div>

        <div className="mt-14 p-6 rounded-2xl bg-surface-1 border border-border flex flex-col sm:flex-row items-center sm:items-start gap-6 max-w-2xl hover:border-text transition-colors duration-300">
          <div className="p-4 bg-surface-2 rounded-full shrink-0">
            <Accessibility size={24} className="text-text" aria-hidden="true" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="font-medium text-text mb-2 uppercase tracking-wider text-xs">
              Acessibilidade e Inclusão (PCD)
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              {PROFILE.pcdNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
