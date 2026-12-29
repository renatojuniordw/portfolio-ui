# Estado da refatoração

- Modo: IMPLEMENTAÇÃO
- Prompt: refatoracao-faseada@2.1.0 (biblioteca @unificando/prompts 2.7.0, contrato 2.2.0)
- Estado do código: HEAD 65bc825 + working tree sem commit (ProjectTemplate, CaseSections, CaseSidebar, CaseFooter, teste de caracterização)
- Escopo: `src/components/layout/ProjectTemplate.tsx` (sem alvo no pedido; escolhido pela auditoria: 541 linhas, 19 commits em 12 meses)

## Rede de testes antes
Ausente em unidade (só e2e, que exige build). Criado `src/components/__tests__/project-template.test.ts`: snapshot do markup de 3 casos (completo, mínimo, disabled com accent barraco).

## Lotes
1. Separação de responsabilidades (aplicado). `ProjectTemplate` (541 -> 258 linhas) compõe `CaseSections`, `CaseSidebar` e `CaseFooter` (em `src/components/projects/`). Constantes `COLUMNS`, `ACCENT_HOVER` e `LINK_ICON` foram para quem as usa. Interfaces públicas inalteradas.
   - Ponto de parada seguro: agora. O snapshot idêntico confirma markup igual.

## Verificações
- tsc --noEmit: sem erros. eslint: sem avisos. vitest: 101 testes, snapshots inalterados.

## Fora do escopo
- `LayoutWrapper` (Header/Footer em um arquivo): risco baixo, sem ganho claro.
- `EASE_OUT` só usado em teste: depende de decisão.
- Header e meta do `ProjectTemplate` ficaram no pai (dependem de `accentDot`, `metaItems` e do `hasHubInsights`).
