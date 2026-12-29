import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { getHubMcpTools } from "@/lib/hub/data";

export const generateMetadata = () =>
  buildMetadata({
    title: "MCP: conhecimento do ecossistema para LLMs",
    description:
      "O Cortex é o hub de conhecimento do ecossistema Unificando e expõe seus dados a agentes de IA por um servidor MCP: busca híbrida, resumos, comparação de documentos e pacotes de contexto.",
    path: "/mcp",
    keywords: ["MCP", "Model Context Protocol", "RAG", "busca híbrida", "contexto para LLM", "Cortex"],
  });

export const revalidate = 300;

export default async function McpPage() {
  const tools = await getHubMcpTools();
  const breadcrumbs = [
    { name: "Home", item: "/" },
    { name: "MCP", item: "/mcp" },
  ];

  return (
    <PageLayout maxWidth="4xl">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <PageHeader
        title="Conhecimento para agentes, via MCP"
        description="O Cortex organiza a documentação do ecossistema Unificando e a entrega a assistentes de IA pelo Model Context Protocol."
      />

      <section className="mb-12 space-y-4 text-text-secondary leading-relaxed">
        <h2 className="text-2xl font-display font-bold text-text">O que é</h2>
        <p>
          MCP é um protocolo aberto que deixa um assistente de IA (Claude, Cursor e outros) consultar fontes externas
          como ferramentas. O servidor do Cortex indexa os documentos dos projetos e responde às perguntas do agente
          com trechos reais, sempre com a fonte, em vez de depender da memória do modelo.
        </p>
        <p>
          É o mesmo mecanismo que alimenta o assistente deste site: o chat usa só o corpus público; o MCP é voltado a
          quem constrói com o ecossistema.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-display font-bold text-text">Ferramentas</h2>
        <p className="mb-4 text-text-secondary">
          {tools.length ? "Todas são somente leitura:" : "A lista de ferramentas está indisponível no momento."}
        </p>
        <dl className="divide-y divide-border rounded-xl border border-border">
          {tools.map(({ name, description }) => (
            <div key={name} className="p-4">
              <dt className="font-mono text-sm text-ia">{name}</dt>
              <dd className="mt-1 text-text-secondary">{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mb-12 space-y-4 text-text-secondary leading-relaxed">
        <h2 className="text-2xl font-display font-bold text-text">Como acessar</h2>
        <p>
          Por enquanto o servidor MCP é de uso interno e não tem endereço público: ele exige chave de acesso. Se você
          quer conectar seu agente ao conhecimento de algum projeto do ecossistema, fale comigo.
        </p>
        <p>
          <Link href="/contato" className="text-ia underline">
            Entrar em contato
          </Link>{" "}
          ou ver os{" "}
          <Link href="/unificando" className="text-ia underline">
            projetos do laboratório
          </Link>
          .
        </p>
      </section>
    </PageLayout>
  );
}
