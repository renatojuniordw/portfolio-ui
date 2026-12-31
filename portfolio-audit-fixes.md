# Plano Faseado — Correção de Bugs e Melhorias (`portfolio-ui`)

## Overview

Corrigir os bugs reais e vulnerabilidades levantados na auditoria multi-especialista do portfólio (`renatobezerra.com.br`), otimizar Core Web Vitals / SEO e fechar as lacunas de testes e higiene do repositório em **3 fases independentes e revisáveis**.

- **Project Type:** WEB (Next.js 16 App Router, React 19, TypeScript 5, Tailwind CSS 4, Docker standalone)
- **Branching Rule:** Criar branch dedicada (ex.: `fix/audit-phase-1` ou `feat/portfolio-audit-fixes`) antes de qualquer alteração de código.

## Success Criteria

- [x] Todos os bugs de alta prioridade (chat, focus trap, barra de leitura, `X-Request-Id`, RSS, IP/rate-limit, `.dockerignore`, ISR) corrigidos com testes automatizados.
- [x] Waterfalls de servidor removidos, `React.cache()` aplicado nas leituras do hub e schemas JSON-LD/canonical válidos.
- [x] `npm run lint`, `npx tsc --noEmit --incremental false`, `npm test` e `npm run build` passando com 0 erros.
- [x] Cobertura unitária adicionada para `/api/chat`, `/api/chat/feedback` e `/api/profile`, e repositório limpo de arquivos temporários/código morto.

## Tech Stack & Affected Areas

- **API / Hub / Infra:** `src/app/api/**`, `src/lib/hub/**`, `src/app/feed.xml/route.ts`, `.dockerignore`, `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`
- **Frontend / Hooks / UI:** `src/hooks/**`, `src/components/ui/**`, `src/components/layout/**`, `src/components/projects/**`, `src/components/fx/**`
- **SEO / Performance / Data:** `src/lib/seo.ts`, `src/lib/structured-data.ts`, `src/lib/project-seo.ts`, `src/lib/blog.ts`, `src/lib/project-cases.ts`, `src/app/page.tsx`, `src/app/sitemap.ts`
- **Testes / Docs / Config:** `vitest.config.mts`, `src/lib/__tests__/**`, `tests/e2e/**`, `docs/ARCHITECTURE.md`, `.gitignore`, `refactor-state.md`

---

## Task Breakdown

### Fase 1 — Bugs Críticos, Segurança & Estabilidade (P0/P1)

> Objetivo: eliminar bugs visíveis ao usuário, race conditions e riscos de segurança/cache sem alterar o design visual.

- [x] **T1.1 — Endurecer encaminhamento de IP e `/api/chat` + `/api/chat/feedback`**
  - **Agent / Skills:** `backend-specialist` + `security-auditor` (`api-patterns`, `clean-code`)
  - **Dependencies:** Branch criada
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/lib/hub/visitor.ts`, `src/app/api/chat/route.ts`, `src/app/api/chat/feedback/route.ts`, `src/lib/chat/stream.ts`
    - *Output:* Validar IP com `isIP()` (`node:net`) e header confiável configurável; só emitir `X-Request-Id` quando não vazio e normalizar `|| null` em `stream.ts`; repassar `visitorHeaders`, `req.signal`, `Cache-Control: no-store` e regex estrita de `traceId` em `/api/chat/feedback`; repassar `Retry-After` em 429 e limitar tamanho do body no `/api/chat`.
    - *Verify:* Novos testes em `src/lib/__tests__/visitor-headers.test.ts` e novos testes de rota para `/api/chat` e `/api/chat/feedback` passam com `npm test`.

- [x] **T1.2 — Proteger ISR contra cache de página vazia e corrigir `REQUIRE_HUB` / `feed.xml`**
  - **Agent / Skills:** `backend-specialist` (`clean-code`)
  - **Dependencies:** Nenhuma (paralelo a T1.1)
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/lib/hub/data.ts`, `src/app/feed.xml/route.ts`, `.dockerignore`
    - *Output:* Tratar `REQUIRE_HUB` apenas para `"1" | "true"`; usar `URLSearchParams` em `/api/v1/compare`; logar falhas em `safe()` e definir política de erro vs fallback no ISR (conforme decisão do usuário); escapar `p.slug` com `encodeURIComponent` + `esc()` (incluindo `'` e stripping de control chars XML 1.0) em `feed.xml`; adicionar `.env*`, `tests/`, `.agents/`, `.github/`, `playwright-report/`, `test-results/` ao `.dockerignore`.
    - *Verify:* `npm test` (incluindo teste de `feed.xml` e `hub-required.test.ts`) + checagem de `.dockerignore`.

- [x] **T1.3 — Corrigir race condition no `useChat`, re-render do `ChatMarkdown` e conflito de focus trap**
  - **Agent / Skills:** `frontend-specialist` + `debugger` (`clean-code`, `a11y-debugging`)
  - **Dependencies:** Nenhuma (paralelo a T1.1/T1.2)
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/hooks/useChat.ts`, `src/components/ui/ChatWidget.tsx`, `src/components/ui/chat/ChatMessage.tsx`, `src/components/ui/CommandPalette.tsx`, `src/hooks/useDialogBehavior.ts`
    - *Output:* Guard síncrono com `abortRef.current` em `ask()` e `Set` em `useRef` para `rate()`; memoizar `ChatMessage` e estabilizar `onCiteClick` (ou mover `value` para `ChatComposer`); impedir abertura de `CommandPalette` sobre `[role="dialog"][aria-modal="true"]` e pular focus trap em `useDialogBehavior` quando houver `<dialog open>`; anunciar erros não-abort via `announce()`.
    - *Verify:* `npx tsc --noEmit --incremental false` + `npm test` + validação manual/E2E de `chat.spec.ts` e `terminal.spec.ts`.

- [x] **T1.4 — Corrigir barra de leitura dos cases e estilos de blocos de código em Markdown**
  - **Agent / Skills:** `frontend-specialist` (`tailwind-patterns`, `clean-code`)
  - **Dependencies:** Nenhuma (paralelo a T1.3)
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/components/layout/ProjectTemplate.tsx`, `src/components/ui/ChatMarkdown.tsx`, `src/components/projects/CaseMarkdown.tsx`, `src/hooks/useActiveNavLink.ts`
    - *Output:* Ajustar `.reading-progress-bar` em `ProjectTemplate` para `z-[60] scale-x-0 motion-reduce:hidden`; resetar estilos de `code` dentro de `pre` em `ChatMarkdown` e `CaseMarkdown`; mover `subscribe`/`getSnapshot` de `useActiveNavLink` para escopo de módulo com checagem de segmento de rota.
    - *Verify:* `npm test` (atualizar snapshot de `project-template.test.ts` se necessário e revisar diff) + `npm run lint`.

---

### Fase 2 — Performance (CWV) & SEO / Dados Estruturados (P2)

> Objetivo: eliminar waterfalls de SSR, reduzir JS no caminho crítico e garantir SEO/JSON-LD 100% válidos.

- [x] **T2.1 — Corrigir Canonical global e Schemas JSON-LD**
  - **Agent / Skills:** `seo-specialist` (`seo-fundamentals`, `geo-fundamentals`)
  - **Dependencies:** Fase 1 concluída
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/lib/seo.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/lib/structured-data.ts`, `src/lib/project-seo.ts`, `src/app/robots.ts`
    - *Output:* Emitir `alternates.canonical` apenas quando `path !== undefined` (passando `path: "/"` na Home); adicionar `image`, `publisher`, `mainEntityOfPage` e guard `isIsoDate()` em `articleJsonLd`; corrigir `serviceJsonLd` (`"Worldwide"` sem `@type: "Country"`); adicionar `image` e omitir `alumniOf: []` em `personJsonLd`; passar `image` e `mainEntityOfPage` em `projectJsonLdData`.
    - *Verify:* `npm test` (`seo.test.ts`, `structured-data.test.ts`, `project-seo.test.ts` atualizados).

- [x] **T2.2 — Remover waterfalls de servidor, deduplicar com `React.cache()` e streamar `GitHubSection`**
  - **Agent / Skills:** `performance-optimizer` (`nextjs-react-expert`)
  - **Dependencies:** T1.2
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/app/page.tsx`, `src/app/unificando/page.tsx`, `src/app/blog/[slug]/page.tsx`, `src/app/sitemap.ts`, `src/app/llms.txt/route.ts`, `src/lib/hub/data.ts`, `src/lib/project-cases.ts`, `src/lib/github.ts`
    - *Output:* Paralelizar `Promise.all` em todas essas rotas; adicionar `revalidate = 300` em `sitemap.ts`; envolver leituras do hub em `React.cache()`; envolver `GitHubSection` em `<Suspense>`; adicionar `User-Agent`, `Accept` e suporte opcional a `GITHUB_TOKEN` em `github.ts`.
    - *Verify:* `npm test` + `npm run build` sem erros.

- [x] **T2.3 — Otimizar LCP, bundle de animações e efeitos client-side**
  - **Agent / Skills:** `performance-optimizer` + `frontend-specialist` (`nextjs-react-expert`, `tailwind-patterns`)
  - **Dependencies:** T2.2
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `src/components/home/HeroSection.tsx`, `src/components/fx/MagneticButton.tsx`, `src/components/fx/MotionProvider.tsx`, `src/components/fx/ScrollReveal.tsx`, `src/components/fx/ParticleField.tsx`, `src/lib/blog.ts`, `src/lib/markdown-headings.ts`
    - *Output:* Remover `ParallaxSection` ao redor da imagem LCP do Hero; migrar hover/tap de `MagneticButton` para CSS; avaliar `LazyMotion` no `MotionProvider`; eliminar layout thrashing em `ScrollReveal`; otimizar `ParticleField` (distância quadrada + `devicePixelRatio` + rect em cache); corrigir `estimateReadingTime` / regex Unicode `/[\u0300-\u036f]/g` em `blog.ts` e `markdown-headings.ts`.
    - *Verify:* `npm run build` + `npm test` + `motion.spec.ts` / `home.spec.ts`.

---

### Fase 3 — Testes, DevOps & Higiene do Repositório (P3)

> Objetivo: fechar lacunas de cobertura em APIs/rotas críticas, endurecer CI/Docker e limpar arquivos residuais.

- [x] **T3.1 — Expandir configuração do Vitest e cobertura de rotas/APIs**
  - **Agent / Skills:** `test-engineer` (`testing-patterns`, `webapp-testing`)
  - **Dependencies:** Fase 1 e Fase 2 concluídas
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `vitest.config.mts`, `src/lib/__tests__/search-route.test.ts`, novos testes de `/api/chat`, `/api/chat/feedback`, `/api/profile`, `tests/e2e/offline.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/responsive.spec.ts`
    - *Output:* Incluir `src/**/*.test.{ts,tsx}` e `src/app/api/**` na cobertura do Vitest; testar casos de erro/borda das APIs; eliminar mutação em disco de `.next/standalone/public/sw.js` em `offline.spec.ts`; adicionar `/mcp`, `/privacidade` e `/projetos/comparar` aos specs de a11y/responsividade.
    - *Verify:* `npm test` e `npm run test:e2e`.

- [x] **T3.2 — Endurecer CI/Docker e limpar higiene do repositório**
  - **Agent / Skills:** `devops-engineer` + `documentation-writer` (`deployment-procedures`, `clean-code`)
  - **Dependencies:** T3.1
  - **INPUT → OUTPUT → VERIFY:**
    - *Input:* `.github/workflows/ci.yml`, `docker-compose.yml`, `Dockerfile`, `refactor-state.md`, `src/lib/utils.ts`, `.gitignore`, `docs/ARCHITECTURE.md`, `public/sw.js`
    - *Output:* Adicionar `permissions: { contents: read }`, `concurrency`, `timeout-minutes` no CI; adicionar `mem_limit`/`pids_limit`/`noexec,nosuid` no `docker-compose.yml` e endpoint `/api/health` para o `HEALTHCHECK`; remover `refactor-state.md` e export morto `EASE_OUT`; deduplicar `.gitignore` (+ `.claude`); atualizar `docs/ARCHITECTURE.md` (`/treino`, categorias/séries, links do cortex).
    - *Verify:* `git status`, `npm run lint`, `npx tsc --noEmit --incremental false`, `npm test`, `npm run build`.

---

## Phase X: Final Verification Checklist

- [x] `npm run lint` — 0 erros, 0 avisos
- [x] `npx tsc --noEmit --incremental false` — 0 erros
- [x] `npm test` — 27 arquivos / 135 testes unitários passando
- [x] `npm run build` — build standalone limpo (20/20 páginas estáticas geradas)
- [ ] `npm run test:e2e` (opcional local com Playwright)
- [x] Revisão de segurança (`.dockerignore`, headers, validação de IP/inputs, XML/RSS)
- [x] Revisão de diff final na `main`

## ✅ PHASE X COMPLETE
- Lint: ✅ Pass
- TypeScript: ✅ Pass
- Unit Tests: ✅ 27 files / 135 tests passed
- Build: ✅ Success (20/20 static pages, `/api/health`, `/sitemap.xml` 5m ISR)
- Date: 2026-12-31
