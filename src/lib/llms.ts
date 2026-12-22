import { SOCIALS } from "./constants";
import type { BlogPostSummary } from "@/types/blog";

/**
 * Parte fixa do /llms.txt. A seção de artigos vem do cortex (fonte única dos posts),
 * então `{{ARTIGOS}}` é substituído em `buildLlmsTxt`. Ao criar um case, atualize este texto.
 */
const LLMS_BASE = `# Renato Bezerra — Engenheiro de Software

> Portfólio profissional com projetos, artigos e experiências em engenharia de software: IA aplicada e automação (agentes, RAG, n8n), arquitetura e front-end (React, Angular, Next.js).

## URL
https://renatobezerra.com.br

## Summary
Engenheiro de Software com +7 anos de experiência. Foco atual em IA aplicada à engenharia de software e automação: agentes autônomos, engenharia de prompts, RAG, n8n. Base sólida em front-end (Angular, React, Next.js) e arquitetura de software — pós-graduado pela FIAP e cursando especialização em NLP pela UFG.

## Páginas principais
- [Home](https://renatobezerra.com.br/): Portfólio completo
- [Projetos](https://renatobezerra.com.br/projetos): Case studies detalhados
- [Unificando](https://renatobezerra.com.br/unificando): O laboratório de produtos (IA aplicada, automação e utilitários)
- [Currículo](https://renatobezerra.com.br/curriculo): Experiência profissional
- [Blog](https://renatobezerra.com.br/blog): Artigos técnicos
- [Certificações](https://renatobezerra.com.br/certificacoes)
- [Contato](https://renatobezerra.com.br/contato)
- [Links](https://renatobezerra.com.br/links)

## Projetos

### Unificando — laboratório de produtos
- [Hub](https://renatobezerra.com.br/unificando): Visão geral do laboratório, site (unificando.com.br) e organização no GitHub (github.com/Unificando)
- [Radar Unificando](https://renatobezerra.com.br/projetos/unificando/radar): Busca de vagas em tempo real com assistente de carreira por IA (score ATS, currículo adaptado). Extensão Chrome publicada e disponível na Chrome Web Store.
- [Med Unificando (desativado em dez/2026; código no GitHub)](https://renatobezerra.com.br/projetos/unificando/med): Busca semântica de medicamentos intercambiáveis da ANVISA com IA 100% local
- [PDF Unificando](https://renatobezerra.com.br/projetos/unificando/pdf): Suíte de ferramentas de documentos com privacidade por design
- [Unificando: IA & Automação](https://renatobezerra.com.br/projetos/unificando/automacao): Camada de IA aplicada do laboratório: embeddings locais, RAG, servidores MCP e defesas contra prompt injection
- [Unificando: Vitrine Digital](https://renatobezerra.com.br/projetos/unificando/vitrine): Site do laboratório Unificando: vitrine dos produtos com IA, ferramentas abertas e frentes de P&D
- [@unificando/prompts](https://renatobezerra.com.br/projetos/prompts): Biblioteca de prompts padronizados para auditoria de código, segurança, testes e copy
- [@unificando/refina](https://renatobezerra.com.br/projetos/refina): CLI que monta prompts de Engenheiro de Prompt no stdout para qualquer CLI de LLM

### Projetos independentes
- [Maria Clara Santos](https://renatobezerra.com.br/projetos/mariaclarasantos): Landing page de alta conversão para advocacia com sistema anti-golpe
- [Mundo do Chocolate (loja de doces)](https://renatobezerra.com.br/projetos/mundo-do-chocolate): Site de encomendas de doces e chocolates com painel administrativo e agenda de retirada
- [Aventura do Nicolas&Eloá](https://renatobezerra.com.br/projetos/aventura-nicolas-eloa): Jogo de plataforma 2D educativo para alfabetização, com motor em TypeScript e Canvas 2D
- [Oferticando (em desenvolvimento)](https://renatobezerra.com.br/projetos/oferticando): SaaS para criadores e afiliados gerenciarem vitrines de ofertas e cupons, em desenvolvimento
- [Previando (em desenvolvimento)](https://renatobezerra.com.br/projetos/previando): SaaS para advocacia previdenciária, em desenvolvimento
- [Seu Barraco Esperto](https://renatobezerra.com.br/projetos/seu-barraco-esperto): Automação residencial prática com Alexa e IoT
- [Sistema 18IA](https://renatobezerra.com.br/projetos/18ia): Landing page de alta conversão para produto digital técnico
- [Ariano Suassuna](https://renatobezerra.com.br/projetos/ariano-suassuna): Site educacional sobre a vida e obra de Ariano Suassuna
- [Diego Sheik - Mídia Kit](https://renatobezerra.com.br/projetos/sheik): Mídia kit interativo com insights de audiência para marcas

{{ARTIGOS}}

## Redes Sociais
- [LinkedIn](https://linkedin.com/in/renato-bezerra)
- [GitHub](https://github.com/renatojuniordw)
- [Instagram](https://instagram.com/renatobezerra.jr)

## Contato
- [Email](mailto:renato-bgs@live.com)
- [WhatsApp](https://wa.me/5581986986332)
`;

/** Seção de artigos; sem posts (hub fora do ar), some e o link geral do Blog continua na parte fixa. */
function articlesSection(posts: BlogPostSummary[]): string {
  if (posts.length === 0) return "";
  const lines = posts.map((post) => {
    const link = `[${post.title}](${SOCIALS.personal.site}/blog/${post.slug})`;
    return post.description ? `- ${link}: ${post.description}` : `- ${link}`;
  });
  return `## Artigos\n${lines.join("\n")}`;
}

export function buildLlmsTxt(posts: BlogPostSummary[]): string {
  return LLMS_BASE.replace("{{ARTIGOS}}\n\n", posts.length ? `${articlesSection(posts)}\n\n` : "");
}
