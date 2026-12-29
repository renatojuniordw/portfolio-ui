import { SOCIALS, getYearsOfExperience } from "./constants";
import type { BlogPostSummary } from "@/types/blog";
import type { Project } from "@/lib/projects";

/**
 * Parte fixa do /llms.txt (identidade, páginas, redes e contato). Projetos e artigos vêm do cortex
 * (fonte única), então `{{PROJETOS}}` e `{{ARTIGOS}}` são preenchidos em `buildLlmsTxt`.
 */
const LLMS_BASE = `# Renato Bezerra — Engenheiro de Software

> Portfólio profissional com projetos, artigos e experiências em engenharia de software: IA aplicada e automação (agentes, RAG, n8n), arquitetura e front-end (React, Angular, Next.js).

## URL
https://renatobezerra.com.br

## Summary
Engenheiro de Software com +${getYearsOfExperience()} anos de experiência. Foco atual em IA aplicada à engenharia de software e automação: agentes autônomos, engenharia de prompts, RAG, n8n. Base sólida em front-end (Angular, React, Next.js) e arquitetura de software — pós-graduado pela FIAP e cursando especialização em NLP pela UFG.

## Páginas principais
- [Home](https://renatobezerra.com.br/): Portfólio completo
- [Projetos](https://renatobezerra.com.br/projetos): Case studies detalhados
- [Unificando](https://renatobezerra.com.br/unificando): O laboratório de produtos (IA aplicada, automação e utilitários)
- [Currículo](https://renatobezerra.com.br/curriculo): Experiência profissional
- [Blog](https://renatobezerra.com.br/blog): Artigos técnicos
- [Certificações](https://renatobezerra.com.br/certificacoes)
- [Contato](https://renatobezerra.com.br/contato)
- [Links](https://renatobezerra.com.br/links)

{{PROJETOS}}

{{ARTIGOS}}

## Redes Sociais
- [LinkedIn](https://linkedin.com/in/renato-bezerra)
- [GitHub](https://github.com/renatojuniordw)
- [Instagram](https://instagram.com/renatobezerra.jr)

## Contato
- [Email](mailto:renato-bgs@live.com)
- [WhatsApp](https://wa.me/5581986986332)
`;

const STATUS_LABEL: Record<string, string> = {
  "em-desenvolvimento": " (em desenvolvimento)",
  desativado: " (desativado)",
};

/** Seção de projetos: laboratório Unificando e independentes, na ordem do cortex. */
function projectsSection(projects: Project[]): string {
  if (projects.length === 0) return "";
  const line = (p: Project) =>
    `- [${p.title}${STATUS_LABEL[p.status ?? ""] ?? ""}](${SOCIALS.personal.site}${p.link}): ${p.description}`;
  const lab = projects.filter((p) => p.group === "unificando");
  const others = projects.filter((p) => p.group !== "unificando");
  return [
    "## Projetos",
    ...(lab.length
      ? [
          "",
          "### Unificando — laboratório de produtos",
          `- [Hub](${SOCIALS.personal.site}/unificando): Visão geral do laboratório, site (unificando.com.br) e organização no GitHub (github.com/Unificando)`,
          ...lab.map(line),
        ]
      : []),
    ...(others.length ? ["", "### Projetos independentes", ...others.map(line)] : []),
  ].join("\n");
}

/** Seção de artigos; sem posts (hub fora do ar), some e o link geral do Blog continua na parte fixa. */
function articlesSection(posts: BlogPostSummary[]): string {
  if (posts.length === 0) return "";
  const lines = posts.map((post) => {
    const link = `[${post.title}](${SOCIALS.personal.site}/blog/${post.slug})`;
    return post.description ? `- ${link}: ${post.description}` : `- ${link}`;
  });
  return `## Artigos\n${lines.join("\n")}`;
}

const block = (text: string) => (text ? `${text}\n\n` : "");

export function buildLlmsTxt(posts: BlogPostSummary[], projects: Project[]): string {
  return LLMS_BASE.replace("{{PROJETOS}}\n\n", block(projectsSection(projects))).replace(
    "{{ARTIGOS}}\n\n",
    block(articlesSection(posts)),
  );
}
