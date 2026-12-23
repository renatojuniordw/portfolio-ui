import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { getHubHealth, getHubIdeas, getHubMetrics, getHubResponses } from "@/lib/hub/data";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const generateMetadata = () => buildMetadata({ title: "Admin", path: "/admin", noIndex: true });

const usd = (n: number) => `US$ ${n.toFixed(4)}`;
const ms = (n: number) => `${Math.round(n)} ms`;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ hours?: string }> }) {
  const raw = Number((await searchParams).hours);
  const hours = Number.isInteger(raw) && raw >= 1 && raw <= 720 ? raw : 24;
  const [metrics, responses, ideas, health] = await Promise.all([
    getHubMetrics(hours),
    getHubResponses(20),
    getHubIdeas(30),
    getHubHealth(),
  ]);

  return (
    <PageLayout maxWidth="6xl">
      <PageHeader title="Admin" description={`Chat do terminal — janela de ${hours}h.`} />

      {!metrics ? (
        <p className="text-text-secondary">Hub indisponível ou ADMIN_API_KEY inválida no servidor.</p>
      ) : (
        <>
          {health && (
            <section aria-labelledby="saude" className="mb-12">
              <h2 id="saude" className="mb-3 text-xl font-display font-bold">Saúde do hub</h2>
              <p className="text-text-secondary">
                {health.status} · v{health.version} · banco {health.checks.db ? "ok" : "falha"} · redis{" "}
                {health.checks.redis ? "ok" : "falha"} · {health.data.embeddedChunks ?? "?"} trechos com embedding
              </p>
            </section>
          )}

          <section aria-labelledby="orcamento" className="mb-12">
            <h2 id="orcamento" className="mb-3 text-xl font-display font-bold">Orçamento do dia</h2>
            <p className="text-text-secondary">
              {usd(metrics.budget.spentUsd)}
              {metrics.budget.limitUsd != null && ` de ${usd(metrics.budget.limitUsd)}`}
              {metrics.budget.usedFraction != null && ` (${Math.round(metrics.budget.usedFraction * 100)}%)`}
              {metrics.budget.alert && ` — alerta: ${metrics.budget.alert === "over" ? "estourado" : "perto do limite"}`}
            </p>
          </section>

          <section aria-labelledby="metricas" className="mb-12 overflow-x-auto">
            <h2 id="metricas" className="mb-3 text-xl font-display font-bold">Métricas por tipo</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-widest text-muted">
                <tr>
                  {["Tipo", "Respostas", "Erros", "Recusas", "p50", "p95", "Custo", "Tokens médios"].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.byKind.map((k) => (
                  <tr key={k.kind} className="border-t border-border">
                    <th scope="row" className="py-2 pr-4 font-medium">{k.kind}</th>
                    <td className="py-2 pr-4">{k.count}</td>
                    <td className="py-2 pr-4">{k.errors}</td>
                    <td className="py-2 pr-4">{k.refused}</td>
                    <td className="py-2 pr-4">{ms(k.latencyP50Ms)}</td>
                    <td className="py-2 pr-4">{ms(k.latencyP95Ms)}</td>
                    <td className="py-2 pr-4">{usd(k.costUsd)}</td>
                    <td className="py-2 pr-4">{k.avgTokens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {metrics.byKind.length === 0 && <p className="mt-3 text-text-secondary">Sem respostas na janela.</p>}
          </section>

          <section aria-labelledby="ideias" className="mb-12">
            <h2 id="ideias" className="mb-3 text-xl font-display font-bold">Ideias recebidas</h2>
            {ideas.length === 0 && <p className="text-text-secondary">Nenhuma ideia ainda.</p>}
            <ul className="space-y-3">
              {ideas.map((i) => (
                <li key={i.id} className="border-t border-border pt-3 text-sm">
                  <span className="text-xs text-muted">
                    {new Date(i.createdAt).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })} · {i.status}
                  </span>
                  <p className="mt-1">{i.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recentes" className="overflow-x-auto">
            <h2 id="recentes" className="mb-3 text-xl font-display font-bold">Respostas recentes</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-widest text-muted">
                <tr>
                  {["Quando", "Tipo", "Status", "Pergunta", "Latência", "Custo", "Feedback"].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {responses.map((r) => (
                  <tr key={r.traceId} className="border-t border-border align-top">
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                    </td>
                    <td className="py-2 pr-4">{r.kind}</td>
                    <td className="py-2 pr-4">{r.status}</td>
                    <td className="py-2 pr-4 max-w-md truncate" title={r.question}>{r.question}</td>
                    <td className="py-2 pr-4">{ms(r.latencyMs)}</td>
                    <td className="py-2 pr-4">{usd(r.costUsd)}</td>
                    <td className="py-2 pr-4">{r.feedback === 1 ? "👍" : r.feedback === -1 ? "👎" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </PageLayout>
  );
}
