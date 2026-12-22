import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Github, Package, Puzzle, Server } from "lucide-react";
import { ScrollReveal } from "@/components/fx/ScrollReveal";
import { SOCIALS } from "@/lib/constants";

interface Tool {
  id: string;
  name: string;
  tagline: string;
  description: string;
  command?: string;
  endpoint?: string;
  npmUrl?: string;
  githubUrl?: string;
  docsUrl?: string;
  docsLabel?: string;
  casePath?: string;
  stats?: string;
}

const TOOLS: Tool[] = [
  {
    id: "prompts",
    name: "@unificando/prompts",
    tagline: "Biblioteca de prompts para auditoria de código",
    description:
      "6 templates versionados — frontend, fullstack, backend, testes, auditoria de engenharia e segurança/LGPD. Agnóstica de stack e de LLM (Claude, ChatGPT, Gemini).",
    command: "npx @unificando/prompts list",
    npmUrl: "https://www.npmjs.com/package/@unificando/prompts",
    githubUrl: "https://github.com/Unificando/prompts",
  },
  {
    id: "refina",
    name: "@unificando/refina",
    tagline: "CLI de engenharia de prompt via npx",
    description:
      "Monta um prompt de Engenheiro de Prompt a partir de texto cru e imprime no stdout — pronto para pipe em Claude Code e Gemini CLI, com persistência em .md.",
    command: "npx @unificando/refina \"ideia\" | claude",
    npmUrl: "https://www.npmjs.com/package/@unificando/refina",
    githubUrl: "https://github.com/Unificando/refina",
  },
  {
    id: "mcp-med-unificando",
    name: "MCP Med Unificando",
    tagline: "Servidor MCP (desativado) — código aberto no GitHub",
    description:
      "A base ANVISA/CMED exposta, até dez/2026, como 12 ferramentas read-only para agentes de IA (Claude, Cursor, opencode) via Model Context Protocol — a mesma busca híbrida do site, sem scraping.",
    casePath: "/projetos/unificando/med",
    githubUrl: "https://github.com/renatojuniordw/med-unificando",
  },
  {
    id: "radar-extensao",
    name: "Radar Unificando (Extensão)",
    tagline: "Extensão Chrome — análise de vagas no side panel",
    description:
      "Analisa a vaga aberta na página atual e mostra score ATS e cursos recomendados sem sair do site da empresa. Publicada e disponível na Chrome Web Store.",
    docsUrl: SOCIALS.unificando.radarExtensao,
    docsLabel: "Chrome Web Store",
    casePath: "/projetos/unificando/radar",
    githubUrl: "https://github.com/renatojuniordw/radar-unificando",
    stats: "Disponível na Chrome Web Store",
  },
];

function TerminalCommand({ command }: { command: string }) {
  return (
    <div className="mt-6 p-4 rounded-xl bg-bg border border-border font-mono text-sm">
      <span className="text-ia shrink-0" aria-hidden="true">$ </span>
      <span className="text-text-secondary [overflow-wrap:anywhere]">{command}</span>
    </div>
  );
}

function EndpointBlock({ endpoint }: { endpoint: string }) {
  return (
    <div className="mt-6 p-4 rounded-xl bg-bg border border-border font-mono text-sm">
      <span className="text-ia shrink-0" aria-hidden="true">▸ </span>
      <span className="text-text-secondary [overflow-wrap:anywhere]">{endpoint}</span>
    </div>
  );
}

export function ToolsSection({ footerSlot }: { footerSlot?: ReactNode }) {
  return (
    <section
      id="ferramentas"
      aria-labelledby="ferramentas-heading"
      className="section-wrapper bg-bg"
    >
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="section-label">Open Source</span>
              <h2 id="ferramentas-heading" className="section-title">
                Ferramentas &amp; Código Aberto
              </h2>
              <p className="max-w-2xl text-lg sm:text-xl text-text-secondary font-light mt-4">
                Pacotes no npm, servidor MCP aberto e extensão Chrome — para LLMs
                via <code>npx</code>, agentes de IA e análise de vagas no navegador.
              </p>
            </div>
            <a
              href="https://www.npmjs.com/~renatojunior"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-max items-center gap-2 px-6 py-2.5 border border-border text-text rounded-full text-sm font-medium hover:border-text transition-colors shrink-0"
            >
              Ver no npm
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TOOLS.map((tool, index) => (
            <ScrollReveal key={tool.id} delay={index * 100} className="min-w-0">
              <article className="group p-6 sm:p-8 rounded-2xl bg-surface-1/70 border border-border hover:border-text transition-colors duration-300 flex flex-col h-full">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-muted uppercase tracking-widest">
                      {tool.tagline}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-medium text-text mt-2 font-mono [overflow-wrap:anywhere]">
                      {tool.name}
                    </h3>
                  </div>
                  {tool.id === "radar-extensao" ? (
                    <Puzzle className="w-5 h-5 text-text-secondary shrink-0" aria-hidden="true" />
                  ) : (
                    <Package className="w-5 h-5 text-text-secondary shrink-0" aria-hidden="true" />
                  )}
                  {tool.endpoint && (
                    <Server
                      className="w-5 h-5 text-text-secondary shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <p className="text-text-secondary leading-relaxed mt-4 flex-1">
                  {tool.description}
                </p>

                {tool.command ? (
                  <TerminalCommand command={tool.command} />
                ) : tool.endpoint ? (
                  <EndpointBlock endpoint={tool.endpoint} />
                ) : null}

                {tool.stats && (
                  <p className="text-xs font-medium text-ia mt-3">
                    {tool.stats}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-6 pt-4 border-t border-border">
                  <Link
                    href={tool.casePath ?? `/projetos/${tool.id}`}
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text hover:text-text-secondary transition-colors"
                  >
                    Ver case<span className="sr-only"> de {tool.name}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  {tool.npmUrl && (
                    <a
                      href={tool.npmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text transition-colors"
                    >
                      npm
                      <span className="sr-only"> de {tool.name} (abre em nova aba)</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  {tool.docsUrl && (
                    <a
                      href={tool.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text transition-colors"
                    >
                      {tool.docsLabel ?? "Docs"}
                      <span className="sr-only"> de {tool.name} (abre em nova aba)</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  {tool.githubUrl && (
                    <a
                      href={tool.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text transition-colors"
                    >
                      <Github className="w-4 h-4" aria-hidden="true" />
                      GitHub
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="sr-only"> de {tool.name} (abre em nova aba)</span>
                    </a>
                  )}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {footerSlot}
      </div>
    </section>
  );
}