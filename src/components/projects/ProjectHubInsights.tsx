import { getHubDecisions, getHubProjectSummary } from "@/lib/hub/data";
import { formatPostDate } from "@/lib/dates";

/** Dados vivos do cortex para um projeto: resumo da base e decisões (ADRs). Sem dados, não renderiza. */
export async function ProjectHubInsights({ slug }: { slug: string }) {
  const [summary, decisions] = await Promise.all([getHubProjectSummary(slug), getHubDecisions(slug)]);
  const hasDocs = (summary?.counts.documents ?? 0) > 0;
  if (!hasDocs && decisions.length === 0) return null;

  return (
    <section aria-labelledby="hub-insights" id="hub-insights-section" className="mt-16 border-t border-border pt-14">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
            Base viva do hub
          </span>
          <h2
            id="hub-insights"
            className="mt-2 font-display text-2xl font-medium tracking-tight text-text lg:text-3xl"
          >
            Documentação e decisões
          </h2>
        </div>

        {summary && hasDocs && (
          <p className="font-mono text-xs tabular-nums text-text-secondary">
            {summary.counts.documents} {summary.counts.documents === 1 ? "documento" : "documentos"} ·{" "}
            {summary.counts.chunks} trechos indexados
          </p>
        )}
      </div>

      {summary && summary.categories.length > 0 && (
        <ul className="mb-6 flex flex-wrap gap-2" aria-label="Categorias documentadas">
          {summary.categories.slice(0, 5).map((cat) => (
            <li
              key={cat.slug}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-1 px-3 py-1 text-xs font-medium text-text-secondary"
            >
              <span>{cat.slug}</span>
              <span className="font-mono tabular-nums text-muted">{cat.count}</span>
            </li>
          ))}
        </ul>
      )}

      {decisions.length > 0 && (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {decisions.map((d) => (
            <li
              key={d.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface-1 p-6 transition-colors hover:border-text-secondary"
            >
              <div>
                <p className="mb-2.5 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted tabular-nums">
                  <span className="text-text">ADR</span>
                  <span aria-hidden="true">·</span>
                  <span>{d.status}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={d.date.slice(0, 10)}>
                    {formatPostDate(d.date.slice(0, 10), { month: "short" })}
                  </time>
                </p>
                <h3 className="mb-2 font-display text-base font-medium leading-snug text-text">{d.title}</h3>
                <p className="line-clamp-3 text-sm leading-relaxed text-text-secondary">{d.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
