const DEFAULT_PROMPTS = [
  "Quais são os principais projetos do Renato?",
  "Qual é a stack técnica e experiência dele?",
  "Como funciona a arquitetura do Unificando?",
  "Quais artigos recentes ele escreveu?",
];

/** Sugestões por rota: a primeira regra que casar vence. Página nova entra como mais uma linha. */
const ROUTE_PROMPTS: { route: RegExp; prompts: string[] }[] = [
  {
    route: /^\/blog\/[^/]+/,
    prompts: [
      "Resuma os principais pontos deste artigo",
      "Quais decisões técnicas o Renato destacou aqui?",
      "Quais outros artigos parecidos ele escreveu?",
      "Qual é a stack técnica principal do Renato?",
    ],
  },
  {
    route: /^\/blog/,
    prompts: [
      "Quais artigos recentes o Renato escreveu?",
      "O que ele escreve sobre IA aplicada à engenharia?",
      "Quais são os principais projetos do Renato?",
      "Qual é a experiência profissional dele?",
    ],
  },
  {
    route: /^\/projetos\/comparar/,
    prompts: [
      "Qual a diferença entre o Radar e o PDF Unificando?",
      "Quais projetos usam IA?",
      "Quais projetos estão no ar?",
      "Qual é a stack técnica do Renato?",
    ],
  },
  {
    route: /^\/projetos\/[^/]+/,
    prompts: [
      "Explique a arquitetura deste projeto",
      "Quais problemas este projeto resolve?",
      "Quais outros projetos do ecossistema Unificando existem?",
      "Qual é a stack técnica do Renato?",
    ],
  },
  {
    route: /^\/projetos/,
    prompts: [
      "Quais são os principais projetos do Renato?",
      "Como funciona o ecossistema Unificando?",
      "Qual projeto melhor demonstra uso de IA em produção?",
      "Qual é a experiência profissional dele?",
    ],
  },
  {
    route: /^\/(certificacoes|unificando|mcp|privacidade|contato|links)/,
    prompts: [
      "Resuma esta página",
      "Quais são os principais projetos do Renato?",
      "Qual é a stack técnica principal dele?",
      "Como entrar em contato com o Renato?",
    ],
  },
  {
    route: /^\/curriculo/,
    prompts: [
      "Resuma a trajetória profissional do Renato",
      "Qual é a stack técnica principal dele?",
      "Quais são os principais projetos que ele construiu?",
      "Como entrar em contato com o Renato?",
    ],
  },
];

export function getSuggestedPrompts(pathname: string | null): string[] {
  return ROUTE_PROMPTS.find((r) => r.route.test(pathname ?? ""))?.prompts ?? DEFAULT_PROMPTS;
}
