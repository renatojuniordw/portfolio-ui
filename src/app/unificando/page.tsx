import Link from "next/link";
import { ExternalLink, Github, ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { ProjectGrid } from "@/components/ui/ProjectGrid";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, organizationJsonLd } from "@/lib/structured-data";
import { getProjects } from "@/lib/projects";
import { getHubCategories } from "@/lib/hub/data";
import { SOCIALS } from "@/lib/constants";
import { hubJson, isHubConfigured } from "@/lib/hub/client";
import type { HubHealth } from "@/lib/hub/types";

/** Selo opcional: qualquer falha do hub só esconde o selo, nunca quebra a página. */
async function getHubHealth(): Promise<HubHealth | null> {
  if (!isHubConfigured()) return null;
  try {
    return await hubJson<HubHealth>("/health", { next: { revalidate: 60 }, timeoutMs: 4_000 });
  } catch {
    return null;
  }
}

export async function generateMetadata() {
  const names = (await getProjects()).filter((p) => p.group === "unificando").map((p) => p.title);
  return buildMetadata({
    title: "Unificando — Laboratório de Produtos",
    description: [
      "Unificando é o laboratório de produtos e P&D de Renato Bezerra: IA aplicada, automação e utilitários.",
      names.length ? `Ferramentas: ${names.join(", ")}.` : "",
    ]
      .filter(Boolean)
      .join(" "),
    path: "/unificando",
    keywords: ["Unificando", "Laboratório de produtos", "P&D", "IA aplicada", "Automação", ...names],
  });
}

export default async function UnificandoPage() {
  const breadcrumbs = [
    { name: "Home", item: "/" },
    { name: "Unificando", item: "/unificando" },
  ];

  const [health, allProjects, categories] = await Promise.all([
    getHubHealth(),
    getProjects(),
    getHubCategories(),
  ]);
  const tools = allProjects.filter((project) => project.group === "unificando");
  const disabled = tools.filter((t) => t.status === "desativado").length;
  const topCategories = categories
    .filter((c) => (c.documentCount ?? 0) > 0)
    .sort((a, b) => (b.documentCount ?? 0) - (a.documentCount ?? 0));

  return (
    <PageLayout maxWidth="5xl">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={organizationJsonLd()} />

      <PageHeader
        title="Unificando"
        description="Meu laboratório de produtos — onde levo ideias de IA aplicada e automação da arquitetura à operação."
      />

      <section className="mb-16 max-w-2xl space-y-4">
        <p className="text-lg font-light leading-relaxed text-text-secondary">
          O <strong>Unificando</strong> nasceu de organizar repositórios soltos
          em um lugar só: uma organização no GitHub e um site que reúne{" "}
          <strong>{tools.length} ferramentas</strong>
          {disabled > 0 && ` (${disabled === 1 ? "uma delas já desativada" : `${disabled} delas já desativadas`})`}. É onde eu
          desenho arquitetura, integro sistemas e opero produtos autorais de
          ponta a ponta — de agentes e RAG a automações com n8n.
        </p>
        <p className="text-lg font-light leading-relaxed text-text-secondary">
          Cada ferramenta abaixo tem um estudo de caso próprio. Projetos
          independentes (freelas, tributos e produtos pontuais) ficam na página
          de projetos.
        </p>

        {health && (
          <p className="text-sm text-text-secondary">
            <span aria-hidden="true">{health.status === "ok" ? "🟢" : "🟡"} </span>
            Hub de conhecimento (IA do site):{" "}
            {health.status === "ok" ? "operacional" : "degradado"}
            {health.data?.embeddedChunks != null &&
              ` · ${health.data.embeddedChunks} trechos indexados`}
          </p>
        )}

        <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
          <a
            href={SOCIALS.unificando.site}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-text px-5 py-3 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          >
            Acessar unificando.com.br
            <span className="sr-only"> (abre em nova aba)</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={SOCIALS.unificando.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium text-text transition-colors hover:border-text"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub da organização
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </section>

      <section aria-labelledby="ferramentas-unificando" className="space-y-6">
        <h2
          id="ferramentas-unificando"
          className="text-2xl font-display font-bold"
        >
          Ferramentas
        </h2>
        <ProjectGrid projects={tools} />
      </section>

      {topCategories.length > 0 && (
        <section aria-labelledby="base-conhecimento" className="mt-16 space-y-4">
          <h2 id="base-conhecimento" className="text-2xl font-display font-bold">
            Base de conhecimento
          </h2>
          <p className="max-w-2xl text-sm text-text-secondary">
            Documentos que o hub indexa e classifica automaticamente, por categoria.
          </p>
          <ul className="flex flex-wrap gap-2">
            {topCategories.map((c) => (
              <li
                key={c.slug}
                title={c.description}
                className="rounded-full border border-border bg-bg px-3 py-1 text-xs font-medium text-text-secondary"
              >
                {c.name} · {c.documentCount}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-16 border-t border-border pt-8">
        <Link
          href="/projetos"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text transition-colors hover:text-text-secondary"
        >
          Ver todos os projetos, incluindo trabalhos independentes
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </PageLayout>
  );
}
