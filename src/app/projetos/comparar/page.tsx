import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { getHubReadmeCompare } from "@/lib/hub/data";
import { getProjects } from "@/lib/projects";
import { buildMetadata } from "@/lib/seo";

export const generateMetadata = () =>
  buildMetadata({
    title: "Comparar projetos",
    description: "Compara a documentação de dois projetos do ecossistema: estrutura e conteúdo em comum.",
    path: "/projetos/comparar",
  });

export const revalidate = 300;

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default async function CompararPage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const { a, b } = await searchParams;
  const projects = await getProjects();
  // Só compara projetos do catálogo público: o slug vem da URL e não pode apontar para outro lugar.
  const valid = (s?: string) => projects.find((p) => p.id === s)?.id;
  const [slugA, slugB] = [valid(a), valid(b)];
  const result = slugA && slugB && slugA !== slugB ? await getHubReadmeCompare(slugA, slugB) : null;

  return (
    <PageLayout maxWidth="4xl">
      <PageHeader title="Comparar projetos" description="Compara o README de dois projetos: seções e vocabulário em comum." />

      <form method="get" className="mb-12 flex flex-wrap items-end gap-4">
        {(["a", "b"] as const).map((name) => (
          <label key={name} className="flex flex-col gap-1 text-sm text-text-secondary">
            Projeto {name.toUpperCase()}
            <select
              key={`${name}-${name === "a" ? slugA : slugB}`}
              name={name}
              defaultValue={name === "a" ? slugA : slugB}
              className="min-h-11 rounded-xl border border-border bg-bg px-3 text-text"
            >
              <option value="">Escolher…</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </label>
        ))}
        <button type="submit" className="min-h-11 rounded-full border border-border px-5 text-sm font-medium hover:bg-text hover:text-bg">
          Comparar
        </button>
      </form>

      {slugA && slugB && !result && (
        <p className="text-text-secondary">
          {slugA === slugB ? "Escolha dois projetos diferentes." : "Não foi possível comparar: algum dos projetos não tem README indexado."}
        </p>
      )}

      {result && (
        <section aria-labelledby="resultado" className="space-y-6">
          <h2 id="resultado" className="text-2xl font-display font-bold">
            {result.a.title} × {result.b.title}
          </h2>
          <p className="text-text-secondary">
            Similaridade {pct(result.similarity.combined)} (estrutura {pct(result.similarity.headingOverlap)}, conteúdo{" "}
            {pct(result.similarity.contentOverlap)}).
          </p>
          {result.commonSections.length === 0 ? (
            <p className="text-text-secondary">Nenhuma seção em comum.</p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {result.commonSections.map((s) => (
                <li key={s.heading} className="p-4">
                  <h3 className="font-medium">{s.heading}</h3>
                  <div className="mt-2 grid gap-4 text-sm text-text-secondary md:grid-cols-2">
                    <p>{s.aSnippet}</p>
                    <p>{s.bSnippet}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <p className="mt-12 text-sm">
        <Link href="/projetos" className="inline-flex min-h-11 items-center text-ia underline">Voltar aos projetos</Link>
      </p>
    </PageLayout>
  );
}
