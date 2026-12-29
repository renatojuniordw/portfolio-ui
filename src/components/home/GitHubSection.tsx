import { ArrowUpRight, Star, Code2, Users } from "lucide-react";
import { SOCIALS } from "@/lib/constants";
import { fetchGitHubStats } from "@/lib/github";
import { ScrollReveal } from "@/components/fx/ScrollReveal";

function ProfileLink() {
  return (
    <a
      href={SOCIALS.personal.github}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 w-max max-w-full items-center gap-2 px-5 py-2.5 border border-border bg-bg text-text rounded-full text-sm font-medium hover:border-text transition-colors shrink-0"
    >
      Ver perfil no GitHub
      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}

export async function GitHubSection({ embedded = false }: { embedded?: boolean }) {
  const stats = await fetchGitHubStats();

  const content = (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-medium uppercase tracking-widest text-muted block mb-1.5">
            GitHub
          </span>
          {embedded ? (
            <h3 id="github-heading" className="font-display text-2xl font-medium tracking-tight text-text">
              Atividade em código aberto
            </h3>
          ) : (
            <h2 id="github-heading" className="section-title">
              Código Aberto
            </h2>
          )}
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
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.15fr] lg:items-stretch">
            <ScrollReveal className="flex">
              <dl className="grid w-full grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { icon: Code2, label: "Repositórios", value: stats.publicRepos },
                  { icon: Star, label: "Estrelas", value: stats.totalStars },
                  { icon: Users, label: "Seguidores", value: stats.followers },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex flex-col-reverse items-center justify-center rounded-2xl border border-border bg-bg p-4 sm:p-5 text-center"
                  >
                    <dt className="mt-1 text-xs sm:text-sm text-text-secondary">{label}</dt>
                    <dd className="flex flex-col items-center text-2xl sm:text-3xl font-display font-bold tabular-nums text-text">
                      <Icon aria-hidden="true" className="mb-2 h-5 w-5 text-text-secondary" />
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </ScrollReveal>

            {stats.topLanguages.length > 0 && (
              <ScrollReveal delay={120} className="flex">
                <div className="flex w-full flex-col justify-center rounded-2xl border border-border bg-bg p-5 sm:p-6">
                  <p className="mb-3.5 text-xs font-medium uppercase tracking-widest text-muted">
                    Linguagens principais dos repositórios
                  </p>
                  <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full">
                    {stats.topLanguages.map((lang) => (
                      <div
                        key={lang.name}
                        style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                        className="first:rounded-l-full last:rounded-r-full"
                      />
                    ))}
                  </div>
                  <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2">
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

          <p className="mt-4 text-xs sm:text-sm text-text-secondary">
            {stats.sampledRepos < stats.publicRepos
              ? `Estrelas e linguagens calculadas sobre os ${stats.sampledRepos} repositórios públicos atualizados mais recentemente (de ${stats.publicRepos}).`
              : `Estrelas e linguagens calculadas sobre os ${stats.sampledRepos} repositórios públicos.`}{" "}
            A distribuição considera a linguagem principal de cada repositório,
            não o volume de código. Dados da API pública do GitHub, atualizados a cada hora.
          </p>
        </>
      )}
    </>
  );

  if (embedded) {
    return (
      <div className="mt-10 rounded-3xl border border-border bg-surface-1/70 p-6 sm:p-8">
        {content}
      </div>
    );
  }

  return (
    <section aria-labelledby="github-heading" className="section-wrapper bg-surface-1/60">
      <div className="max-w-6xl mx-auto">{content}</div>
    </section>
  );
}
