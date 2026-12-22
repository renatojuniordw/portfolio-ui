import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const generateMetadata = () =>
  buildMetadata({
    title: "MCP: conhecimento do ecossistema para LLMs",
    description:
      "O Cortex é o hub de conhecimento do ecossistema Unificando e expõe seus dados a agentes de IA por um servidor MCP: busca híbrida, resumos, comparação de documentos e pacotes de contexto.",
    path: "/mcp",
    keywords: ["MCP", "Model Context Protocol", "RAG", "busca híbrida", "contexto para LLM", "Cortex"],
  });

// Ferramentas de leitura do servidor MCP do Cortex (a de ingestão é interna e não entra aqui).
const TOOLS = [
  ["buscar_trechos", "Busca híbrida (vetor, palavras e trigramas) que devolve trechos citáveis."],
  ["exportar_contexto_llm", "Monta um pacote de contexto por seções, com fontes e limite de tokens."],
  ["listar_projetos", "Lista os projetos do ecossistema e quanto de conhecimento cada um tem."],
  ["detalhe_projeto", "Detalhes de um projeto e seus documentos indexados."],
  ["resumo_projeto", "Resumo factual de um projeto, com as decisões mais recentes."],
  ["listar_documentos", "Documentos indexados, filtráveis por projeto, categoria e tipo."],
  ["obter_documento", "Metadados e todos os trechos de um documento, em ordem."],
  ["resumo_documento", "Título, resumo, seções e tamanho estimado em tokens de um documento."],
  ["comparar_documentos", "Compara dois documentos: similaridade e seções em comum."],
  ["listar_categorias", "A taxonomia de categorias, com a contagem de documentos."],
  ["consultar_decisao", "Busca registros de decisão de arquitetura (ADRs)."],
] as const;

export default function McpPage() {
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
        <p className="mb-4 text-text-secondary">Todas são somente leitura:</p>
        <dl className="divide-y divide-border rounded-xl border border-border">
          {TOOLS.map(([name, description]) => (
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
