import { getHubDecisions, getHubProjectSummary } from "@/lib/hub/data";
import { HUB_SLUG } from "@/lib/projects";
import { formatPostDate } from "@/lib/dates";

/** Dados vivos do cortex para um projeto: resumo da base e decisões (ADRs). Sem dados, não renderiza. */
export async function ProjectHubInsights({ projectId }: { projectId: string }) {
  const slug = HUB_SLUG[projectId] ?? projectId;
  const [summary, decisions] = await Promise.all([getHubProjectSummary(slug), getHubDecisions(slug)]);
  const hasDocs = (summary?.counts.documents ?? 0) > 0;
  if (!hasDocs && decisions.length === 0) return null;

  return (
    <section aria-labelledby="hub-insights" className="mx-auto max-w-5xl px-6 pb-24">
      <hr className="mb-12 border-border" />
      <h2 id="hub-insights" className="mb-2 text-2xl font-display font-bold text-text">
        Documentação e decisões
      </h2>
      {summary && hasDocs && (
        <p className="mb-6 text-sm text-text-secondary">
          {summary.counts.documents} documentos · {summary.counts.chunks} trechos indexados no hub de conhecimento
          {summary.categories.length > 0 &&
            ` · ${summary.categories
              .slice(0, 3)
              .map((c) => c.slug)
              .join(", ")}`}
        </p>
      )}
      {decisions.length > 0 && (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {decisions.map((d) => (
            <li key={d.id} className="project-card">
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted">
                ADR · {d.status} · {formatPostDate(d.date.slice(0, 10), { month: "short" })}
              </p>
              <h3 className="mb-2 text-base font-medium text-text">{d.title}</h3>
              <p className="line-clamp-3 text-sm text-text-secondary">{d.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
