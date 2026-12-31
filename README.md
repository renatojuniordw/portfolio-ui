# Portfólio — Renato Bezerra

Portfólio pessoal de Renato Bezerra, Engenheiro de Software: home, catálogo de projetos com estudos de caso, blog técnico em Markdown, currículo, certificações, contato, a página "link na bio" (`/links`) e o chat de IA "Tinho". Projetos, artigos, currículo em PDF (`/Profile.pdf`), busca e chat vêm do hub de conhecimento (`cortex-unificando`).

Publicado em <https://renatobezerra.com.br>.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, TypeScript 5 |
| Estilos | Tailwind CSS 4 (configuração CSS-first em `src/app/globals.css`) |
| Tema | next-themes (classe `.dark` no `<html>`) |
| Animações | Framer Motion 12 (poucos pontos) e animações CSS |
| Conteúdo | Markdown com frontmatter (react-markdown, remark-gfm, rehype-highlight) |
| Testes | Vitest (lógica) e Playwright + axe-core (navegador) |
| Deploy | Docker com `output: "standalone"` (node:22-alpine) |

## Requisitos

- Node.js 22 (mesma versão da imagem Docker; o projeto também foi validado com Node 24)
- npm (o lockfile é `package-lock.json`)

## Instalação e desenvolvimento

```bash
npm ci
cp .env.example .env # aponte HUB_API_URL para o cortex
npm run dev          # http://localhost:3000
```

Em desenvolvimento o service worker **não** é registrado.

## Build e execução local de produção

```bash
npm run build
npm run start:standalone   # copia public/ e .next/static para o build standalone e sobe em PORT (padrão 3000)
```

`output: "standalone"` gera um servidor Node mínimo em `.next/standalone/server.js` com só as dependências necessárias. Ele **não** é exportação estática (`output: "export"`): continua sendo um servidor Next, que serve as páginas pré-renderizadas e revalida por ISR o que vem do hub (5 min) e os números do GitHub (1 h). `next start` não é o comando certo para esse modo.

## Docker

```bash
docker compose up --build   # expõe 127.0.0.1:3100
```

O build do compose grava as páginas já com o conteúdo do hub e **falha** se `HUB_API_URL` faltar ou o hub não responder (o container antigo continua no ar). Para construir sem hub: `REQUIRE_HUB= docker compose build`. Fora do compose (`npm run build`, CI) a exigência não vale.

Em execução o container chama o hub em `http://hub-api:11020`, pela rede `cortex-unificando-prod_default` (o compose do cortex precisa estar no ar). Sem essa rede, rode com `npm run dev`.

O `Dockerfile` faz o build em estágios e roda `node server.js` como usuário sem privilégios na porta 3100. O `docker-compose.yml` sobe o container somente leitura, com `/tmp` e `.next/cache` em tmpfs.

## Testes

```bash
npm run lint
npx tsc --noEmit --incremental false
npm test             # Vitest: lógica pura, dados, contraste dos tokens
npm run test:e2e     # Playwright: gera o build e roda contra o servidor standalone
```

- `npm run test:e2e` usa a porta `E2E_PORT` (padrão 3210). Com `E2E_SKIP_BUILD=1` reaproveita um build existente.
- Na primeira vez instale os navegadores: `npx playwright install chromium firefox webkit`.
- Projetos do Playwright: `chromium-desktop` e `chromium-mobile` (suíte completa), `firefox-smoke` e `webkit-smoke` (testes `@smoke`), `offline` (service worker, testes `@offline`, em série).
- Hosts de terceiros (Google Analytics, Instagram, Unsplash) são bloqueados nos testes de UI.
- Capturas para revisão visual: `EVIDENCE=1 E2E_SKIP_BUILD=1 npx playwright test tests/e2e/evidence.spec.ts --project=chromium-desktop` (grava em `docs/evidencias/`).

O CI (`.github/workflows/ci.yml`) roda em pull requests e na `main`: lint, Vitest, `npm audit` de produção, build e os e2e `chromium-desktop`, `chromium-mobile` e `offline`.

## Serviços externos e variáveis

| Item | Uso | Se falhar |
| --- | --- | --- |
| Hub `cortex-unificando` (`HUB_API_URL`) | Projetos, artigos, perfil e experiência, formação e certificações, ferramentas, TL;DR, currículo em PDF, busca do terminal, chat e selo de status | Listas de projetos, artigos, formação e certificações ficam vazias; chat e busca avisam indisponibilidade; o selo some |
| Google Fonts (Inter, Space Grotesk) via `next/font` | Baixadas no **build** | O build falha; tente de novo com rede |
| API pública do GitHub | Números da seção "Código Aberto" na home (revalida a cada hora, timeout de 8 s) | A seção mostra "temporariamente indisponíveis" e mantém o link para o perfil |
| Google Analytics (`G-2WSFGQCP27`) | Script carregado após a hidratação da página (`afterInteractive`) | Nada no site depende dele |
| Embeds do Instagram | Galeria do case Seu Barraco Esperto | O restante do case continua legível |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Opcional: meta de verificação do Search Console | Sem a variável, a meta não é emitida |
| `GITHUB_TOKEN` (só servidor, opcional) | Sobe o limite da API do GitHub nos números da home | Sem o token, vale o limite anônimo |
| `TRUSTED_IP_HEADER` (só servidor) | Header de IP do visitante que só o seu proxy escreve; usado no rate limit do hub | Sem ele, `cf-connecting-ip`, `x-real-ip` e `x-forwarded-for` são aceitos como vêm (veja [docs/SEGURANCA.md](docs/SEGURANCA.md)) |
| `REQUIRE_HUB` (`1`/`true`) | Faz o build/SSR falhar se o hub estiver fora, em vez de usar fallback | Sem a variável, o site sobe com listas vazias |

`HUB_API_URL` (só no servidor) é necessária para o site mostrar projetos e artigos, inclusive durante o build. `HUB_TIMEOUT_MS` é opcional (padrão 15000). Não há segredos versionados no repositório.

## Conteúdo

- **Novo artigo:** a fonte única é o cortex. Crie `knowledge/portfolio-ui/src/content/blog/<slug>.md` no repositório `cortex-unificando`, com `title`, `description`, `date` (formato `"AAAA-MM-DD"`, entre aspas), `tags` e, opcionalmente, `readingTime`. Use `##`/`###` para seções: com 3 ou mais, o sumário aparece sozinho. Artigos relacionados são escolhidos pelas tags em comum. Rode `hub ingest --project portfolio-ui` no cortex; o portfólio lê do hub e revalida a cada 5 min.
- **Formação e certificações:** `knowledge/portfolio-ui/src/content/education.md` no cortex, seguido de `hub ingest --project portfolio-ui`.
- **Resumo, cargo atual e experiência:** `knowledge/portfolio-ui/src/content/profile.md`, mesmo comando.
- **Cards de ferramentas da home:** bloco `tool` no case do projeto.
- **Novo projeto:** veja [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#adicionar-conteúdo).

## Documentação

- [docs/PROMPT-DEPLOY-VPS.md](docs/PROMPT-DEPLOY-VPS.md): roteiro de atualização em produção (o cortex sobe antes).
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): rotas, fronteiras server/client, dados, tema, movimento, acessibilidade, offline e checklist de publicação.
- [docs/SEGURANCA.md](docs/SEGURANCA.md): modelo de ameaça do frontend, CSP em modo report-only, validação de URLs e pendências da auditoria.
- [docs/design-system.md](docs/design-system.md): tokens, contraste, componentes e padrões de interação.
- [docs/RELATORIO-DE-IMPLEMENTACAO.md](docs/RELATORIO-DE-IMPLEMENTACAO.md): o que foi feito em cada item do plano de melhorias, com testes e pendências.
