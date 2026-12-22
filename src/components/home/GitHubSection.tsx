import { Star, Code2, Users } from "lucide-react";
import { SOCIALS } from "@/lib/constants";
import { fetchGitHubStats } from "@/lib/github";
import { ScrollReveal } from "@/components/fx/ScrollReveal";

function ProfileLink() {
  return (
    <a
      href={SOCIALS.personal.github}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 px-6 py-3 border border-border text-text rounded-full text-sm font-medium hover:border-text transition-colors shrink-0"
    >
      Ver perfil no GitHub <span aria-hidden="true">→</span>
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  );
}

export async function GitHubSection() {
  const stats = await fetchGitHubStats();

  return (
    <section aria-labelledby="github-heading" className="section-wrapper bg-surface-1/60">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="section-label">GitHub</span>
            <h2 id="github-heading" className="section-title">
              Código Aberto
            </h2>
          </div>
          <ProfileLink />
        </div>

        {!stats ? (
          // Falha da API é mostrada como indisponibilidade, nunca como zero.
          <p className="text-text-secondary">
            Os números do GitHub estão temporariamente indisponíveis. Os
            repositórios continuam acessíveis pelo perfil.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-stretch">
              <ScrollReveal className="flex">
                <dl className="grid w-full grid-cols-3 gap-3 sm:gap-4">
                  {[
                    { icon: Code2, label: "Repositórios", value: stats.publicRepos },
                    { icon: Star, label: "Estrelas", value: stats.totalStars },
                    { icon: Users, label: "Seguidores", value: stats.followers },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="flex flex-col-reverse items-center justify-center rounded-2xl border border-border bg-bg p-5 sm:p-6 text-center"
                    >
                      <dt className="mt-1 text-xs sm:text-sm text-text-secondary">{label}</dt>
                      <dd className="flex flex-col items-center text-3xl sm:text-4xl font-display font-bold tabular-nums text-text">
                        <Icon aria-hidden="true" className="mb-2.5 h-5 w-5 text-text-secondary" />
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </ScrollReveal>

              {stats.topLanguages.length > 0 && (
                <ScrollReveal delay={150} className="flex">
                  <div className="flex w-full flex-col justify-center rounded-2xl border border-border bg-bg p-6 sm:p-8">
                    <h3 className="mb-4 text-xs font-medium uppercase tracking-widest text-muted">
                      Linguagens principais dos repositórios
                    </h3>
                    <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full">
                      {stats.topLanguages.map((lang) => (
                        <div
                          key={lang.name}
                          style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                          className="first:rounded-l-full last:rounded-r-full"
                        />
                      ))}
                    </div>
                    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                      {stats.topLanguages.map((lang) => (
                        <li
                          key={lang.name}
                          className="flex items-center gap-2 text-sm text-text-secondary"
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: lang.color }}
                          />
                          {lang.name}
                          <span className="tabular-nums text-muted">{lang.percentage}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              )}
            </div>

            <p className="mt-6 text-sm text-text-secondary">
              {stats.sampledRepos < stats.publicRepos
                ? `Estrelas e linguagens calculadas sobre os ${stats.sampledRepos} repositórios públicos atualizados mais recentemente (de ${stats.publicRepos}).`
                : `Estrelas e linguagens calculadas sobre os ${stats.sampledRepos} repositórios públicos.`}{" "}
              A distribuição considera a linguagem principal de cada repositório,
              não o volume de código. Dados da API pública do GitHub, atualizados a cada hora.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
