# Arquitetura

Portfólio de Renato Bezerra em Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, next-themes e Framer Motion. Este documento descreve o estado atual do código; o README cobre instalação, comandos e deploy.

## Rotas

| Rota | Arquivo | Geração | Conteúdo |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` | ISR 5 min | Hero → Projetos selecionados → Sobre → Diferenciais → Ferramentas → GitHub → Artigos → Contato |
| `/projetos` | `src/app/projetos/page.tsx` | Estática | Catálogo com filtro por área (`?area=ia\|automacao\|frontend`) |
| `/projetos/[...slug]` | `src/app/projetos/[...slug]/page.tsx` | SSG + ISR 5 min (`dynamicParams = true`: case novo é gerado sob demanda) | Estudo de caso (ex.: `/projetos/unificando/radar`) |
| `/projetos/unificando` | `next.config.ts` | Redirect 308 | → `/projetos/unificando/automacao` |
| `/unificando` | `src/app/unificando/page.tsx` | Estática | Laboratório de produtos |
| `/blog` | `src/app/blog/page.tsx` | Estática | Listagem com busca local (`?q=`), filtro por tópico (`?categoria=ia\|desenvolvimento\|homelab`, com contagem de artigos por tópico; `src/lib/blog-topics.ts`) e séries |
| `/blog/[slug]` | `src/app/blog/[slug]/page.tsx` | SSG + ISR 5 min (`dynamicParams = true`) | Artigo com sumário, cópia de código, compartilhamento e relacionados |
| `/curriculo`, `/certificacoes` | `src/app/*/page.tsx` | ISR 5 min | Experiência (`/api/v1/profile`), formação e certificações (`/api/v1/education`) do hub |
| `/contato` | `src/app/contato/page.tsx` | Estática | |
| `/links` | `src/app/links/page.tsx` | Estática, `noindex` | "Link na bio", sem cabeçalho/rodapé globais |
| `/treino` | `src/app/treino/page.tsx` | Estática, `noindex` | Ficha de treino pessoal (PWA próprio, sem chrome/analytics/chat) |
| `/mcp`, `/privacidade` | `src/app/*/page.tsx` | Estáticas | Servidor MCP do Cortex; política de privacidade |
| `/Profile.pdf` | `src/app/Profile.pdf/route.ts` | Dinâmica | Currículo em PDF gerado pelo hub (`/api/v1/profile/cv.pdf`); 503 em texto se o hub estiver fora |
| `/llms.txt` | `src/app/llms.txt/route.ts` | ISR 5 min | Resumo do site para agentes |
| `/api/chat`, `/api/chat/feedback` | `src/app/api/chat/**/route.ts` | Dinâmicas | Proxy do chat (SSE) e da avaliação para o hub |
| `/api/health` | `src/app/api/health/route.ts` | Dinâmica | Healthcheck leve do container Docker |
| `/api/profile` | `src/app/api/profile/route.ts` | Dinâmica | Resumo para o `cat sobre.md` do terminal |
| `/api/search` | `src/app/api/search/route.ts` | Dinâmica | Proxy da busca do terminal; só devolve posts e cases públicos |
| `/feed.xml` | `src/app/feed.xml/route.ts` | ISR 5 min | RSS do blog a partir do cortex |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | `src/app/*.ts` | Estáticas | |

Rotas desconhecidas de projetos e artigos retornam 404.

**Build e servidor.** `output: "standalone"` empacota um servidor Node (`.next/standalone/server.js`); não é exportação estática. Ele serve as páginas pré-renderizadas, revalida por ISR o que vem do hub (5 min) e do GitHub (1 h, `src/lib/github.ts`); `expireTime: 3600` em `next.config.ts` limita o stale-while-revalidate das páginas ISR a 1 h (o padrão do Next é 1 ano) e atende as rotas `/api/*`. O Docker copia `public/` e `.next/static` para junto do servidor; `npm run start:standalone` faz o mesmo localmente.

## Fronteiras server/client

- Páginas, `ProjectTemplate`, `FeaturedProjectsSection`, `ProjectGrid`, `BlogCard`, `SplitText`, `ArticlesSection`, `GitHubSection` e `ToolsSection` são componentes de servidor.
- `src/lib/blog.ts` consulta o hub (cortex) e só roda no servidor; sem o hub a lista fica vazia. Componentes client recebem `BlogPostSummary` (metadados, **sem** o Markdown).
- Os projetos vêm do hub (`src/lib/projects.ts`, `src/lib/project-cases.ts`) e só são buscados no servidor. O catálogo client (`ProjectsClient`) recebe `Project[]`, o DTO serializável do card. Um teste unitário impede que componentes client busquem dados ou importem os cases.
- Módulos puros e seguros para o client: `project-areas.ts` (taxonomia e filtro), `search.ts` (normalização e busca), `dates.ts`, `share.ts`.
- Componentes client: `LayoutWrapper` (cabeçalho e menu), `ModalDialog`, `CommandPalette`/`TerminalPane` e `ChatWidget` (carregados sob demanda, sem SSR), `ThemeToggle`, `ProjectsClient`, `BlogIndex`, `CodeBlock`, `DifferentialsSection`, `ScrollReveal`, `ParticleField`, `MagneticButton`, `ParallaxSection`.
- Filtros e busca leem a URL com `useSearchParams` dentro de `Suspense`; o fallback do Suspense é o catálogo/listagem completo, então o HTML estático (e a página sem JS) mostra todo o conteúdo e as páginas continuam estáticas.

## Dados

| Arquivo | Conteúdo |
| --- | --- |
| `src/lib/constants.ts` | Perfil, redes, `getYearsOfExperience()` (use em textos em vez de "+7 anos" fixo) |
| `src/lib/education.ts` | Rótulo curto de um curso. Formação, certificações, resumo, cargo atual e experiência vêm do hub (`/api/v1/education` e `/api/v1/profile`, escritos em `knowledge/portfolio-ui/src/content/` no cortex) |
| `src/lib/project-cases.ts` | Rotas (`getCasePaths`) e case completo por rota (`getProjectCaseByPath`), do hub |
| `src/lib/projects.ts` | `getProjects()` (DTOs dos cards, na ordem do hub) e `getFeaturedProjects()` (`featured` do hub) |
| `src/components/projects/case-icons.ts` | Nomes de ícones Lucide que um case pode pedir; nome desconhecido não quebra (o ícone some) |
| `src/lib/project-areas.ts` | Áreas: `ia` (IA), `automacao` (Automação), `frontend` (Front-end) |
| `src/lib/blog.ts` | Artigos lidos do cortex (hub); os `.md` vivem em `knowledge/portfolio-ui/src/content/blog/` no repositório do cortex |

### Projetos: fonte única no cortex

Nenhum texto de projeto vive neste repositório. Cada projeto é **um arquivo de case** em `knowledge/portfolio-ui/src/content/projects/<slug>.md` no repositório do cortex, seguindo o padrão `docs/PROJECT-CASES.md` do `cortex-unificando` (frontmatter estruturado + Markdown). O hub valida, ingere e serve em `/api/v1/cases`; o site, o `sitemap.xml` e o `/llms.txt` leem dali, e o mesmo texto fica disponível para MCP e agentes. Com o hub fora do ar, a lista de projetos fica vazia (o hub guarda cache de 5 min).

- **Card (`ProjectCard`):** `id` (slug), `title`, `category`, `description`, `accent`, `techs`, `areas`, `group`, `thumbnail`, `status` e `featured`, todos do case/projeto no hub.
- **Página:** `ProjectTemplate` segue visão geral → participação (`role`) → desafio/solução/resultado → funcionalidades → seções extras → stack e cartões laterais. O texto longo é Markdown (`CaseMarkdown`). `role` só é preenchido com informação explícita; não invente função, período, status ou métricas.
- **O front só mapeia nomes:** ícones (`case-icons.ts`), JSON-LD `organization`/`service` (`ProjectTemplate`) e o widget `videos` (`VideoGallery`). Para um ícone, JSON-LD ou widget novo, acrescente aqui e use o nome no case.
- **Status e destaque** (`live`/`development`/`disabled`, `featured`) são do projeto no registry do cortex, não do case.

## Chat (Tinho)

O navegador só fala com `/api/chat`; o Route Handler valida o corpo, repassa o IP do visitante e devolve o SSE do hub (`src/lib/hub/client.ts`, só servidor). Junto vai `page`, a rota aberta (nunca o texto da tela): o hub busca o conteúdo público dela e o usa como contexto, o que permite perguntas como "resuma esta página". `ChatWidget` apenas monta as peças:

| Responsabilidade | Onde |
| --- | --- |
| Conversa (stream, histórico, feedback) | `src/hooks/useChat.ts` |
| Foco, Esc, focus trap e trava de scroll | `src/hooks/useDialogBehavior.ts` |
| Scroll, fontes, abertura externa, anúncios, mobile | `src/hooks/use{StickToBottom,SourceHighlight,ExternalChatOpen,Announcer,IsMobileViewport}.ts` |
| Visual | `src/components/ui/chat/` |
| Regras puras, sessionStorage, sugestões por rota, SSE | `src/lib/chat/` |

As citações `[n]` da resposta são renumeradas pela ordem de aparição e só as fontes citadas são listadas (`renumberCitations`, `src/lib/chat/sources.ts`). Sugestão para uma rota nova é uma linha em `ROUTE_PROMPTS` (`src/lib/chat/prompts.ts`). Testes: `src/lib/chat/messages.test.ts` e `tests/e2e/chat.spec.ts`.

## Adicionar conteúdo

**Projeto:** siga `docs/PROJECT-CASES.md` no repositório `cortex-unificando` (registrar no `REGISTRY` + criar o arquivo de case + `hub ingest --project portfolio-ui`). Rotas, catálogo, filtros, sitemap, `llms.txt` e destaques se atualizam sozinhos, sem deploy do front (revalidação de 5 min). Só o thumbnail fica aqui: captura real (página pública do produto, sem login e sem dados pessoais) em `public/projetos/`, com `alt` e `source` no case. Nunca imagem gerada simulando interface.

**Artigo:** arquivo em `knowledge/portfolio-ui/src/content/blog/` **no repositório do cortex** (fonte única; ingerido com `hub ingest --project portfolio-ui`), com frontmatter `title`, `description`, `date: "AAAA-MM-DD"` (entre aspas, para não virar objeto Date), `tags`. Headings `##`/`###` alimentam o sumário (a partir de 3). A data é formatada em UTC para não mudar de dia com o fuso.

## Blog

- **Busca** (`BlogIndex`): local, em título, descrição e tags, sem acentos e sem diferenciar maiúsculas; todos os termos precisam aparecer. O termo vai para `?q=` com atraso de 250 ms via `router.replace` (sem uma entrada no histórico por letra). Sem busca, mostra o destaque editorial; com busca, uma única lista.
- **Sumário**: `extractHeadings` analisa a árvore Markdown (remark), então `#` dentro de blocos de código não conta. O mesmo plugin `remarkHeadingIds` gera os IDs na renderização, garantindo que sumário e headings batam, inclusive com títulos duplicados (`sql`, `sql-1`, ...).
- **Copiar código** (`CodeBlock`): copia o `textContent` do `<code>`; só mostra "Copiado" depois que a Clipboard API confirma. Em falha, seleciona o código e explica como copiar.
- **Relacionados** (`getRelatedPosts`): pontua por tags em comum normalizadas, desempata por data e slug, até dois. Sem nenhuma tag em comum, mostra os mais recentes como "Outros artigos".
- **Compartilhar**: `wa.me/?text=` sem destinatário e LinkedIn (`src/lib/share.ts`). O contato pessoal continua em `SOCIALS.personal.whatsapp`.

## Segurança

Resumo em [SEGURANCA.md](SEGURANCA.md). Regra prática: todo `href` ou `src` que vem do hub passa por `src/lib/safe-url.ts` (`safeHref`, `safeInstagramUrl`); markdown nunca renderiza HTML bruto (sem `rehype-raw`).

## Tema

- next-themes aplica `.dark` no `<html>`; o padrão é claro, preferências salvas continuam valendo.
- `globals.css` declara `@custom-variant dark (&:where(.dark, .dark *))`, então `dark:` segue o tema do site, não o do sistema. O syntax highlighting também usa `.dark`.
- Tokens de cor em `src/styles/tokens.css` (`:root` e `.dark`), mapeados para classes em `@theme` (`bg-bg`, `bg-surface-1`, `text-text-secondary`, `text-tech`, `text-on-accent`...). Detalhes e contraste em [design-system.md](design-system.md).
- Toggle e comando `theme` do terminal usam `resolvedTheme`.

## Movimento

- Nenhuma tela de abertura bloqueia conteúdo. A única intro é decorativa: o logo do cabeçalho anima ~550 ms na primeira visita à home na sessão, marcada por um script no `<head>` (`html[data-intro]`); falha de `sessionStorage` é ignorada.
- Conteúdo é visível no HTML inicial e sem JavaScript. Animações de entrada usam CSS com `fill-mode: both` (`.fx-rise`, `.split-char`); `ScrollReveal` só oculta, depois de montar, elementos que ainda estão abaixo da dobra.
- `prefers-reduced-motion`: CSS desliga animações e revelações; `MotionConfig reducedMotion="user"` cobre o Framer Motion; `MagneticButton`, `ParallaxSection` e `ParticleField` checam a preferência. O canvas de partículas pausa fora da viewport e com a aba oculta.

## Acessibilidade

- Um `<main id="main-content" tabIndex={-1}>` por página, vindo do layout; skip link visível ao focar. `scroll-padding-top` evita âncoras escondidas atrás do cabeçalho fixo.
- `SplitText` expõe o título completo uma vez (`sr-only`) e esconde os caracteres animados.
- `ModalDialog` (menu mobile e terminal): `<dialog>` nativo com `showModal()`, título, botão fechar visível, foco inicial, Tab preso, Esc/backdrop/botão fecham, rolagem travada e foco devolvido ao acionador. O menu fecha ao navegar e ao passar para a largura desktop (1024 px). Ctrl/⌘+K não abre o terminal com outro modal aberto.
- Diferenciais: abas completas (setas, Home/End, `tablist`/`tab`/`tabpanel`) a partir de 1024 px; abaixo disso, cards empilhados. Hover não muda seleção.
- Filtros com `aria-pressed` e contagem em `role="status"`; o foco não se move ao filtrar.
- Links repetidos ("Ver projeto", "Ver case", "Conectar") têm complemento `sr-only` com o nome do item; links externos avisam "abre em nova aba".
- Alvos principais com pelo menos 44×44 px.

## Offline (service worker)

Contrato: sem rede, qualquer navegação recebe `/offline.html` (página própria, sem fontes ou scripts externos, com "Tentar novamente"). Foto e `/Profile.pdf` (rota que proxia o hub, não é mais arquivo em `public/`) já acessados ficam em cache. **Não** há navegação offline pelas páginas já visitadas, de propósito, para não misturar HTML/RSC de releases diferentes.

Política (`public/sw.js`):

- Registrado só em produção (`NODE_ENV === "production"`), inclusive se o evento `load` já tiver ocorrido.
- Intercepta apenas GET do mesmo origin: navegações (rede primeiro, fallback offline só em falha de rede; 404/500 legítimos passam) e a lista fixa `RenatoBezerra.avif`/`Profile.pdf` (rede primeiro, cache só com status 200 e tipo `basic`, sem Range).
- `/_next/*`, RSC, prefetch, APIs e terceiros nunca passam pelo worker.
- Caches: `renato-portfolio-offline-<versão>` e `renato-portfolio-assets-<versão>`. Na ativação remove versões antigas com esse prefixo e o legado `portfolio-v1`; caches de outros apps do mesmo origin ficam intactos.
- Atualização: incremente `VERSION` ao mudar `sw.js` ou `offline.html`. O worker novo usa `skipWaiting`/`clients.claim` e assume quando o anterior fica ocioso (no máximo ao fechar a aba antiga), sem recarregar a página.

Validar uma atualização: `npm run test:e2e -- --project=offline` (instalação, migração, fallback, erro real de recurso, 404, reconexão e troca de versão com aba aberta).

## SEO

- `buildMetadata()` (`src/lib/seo.ts`): título, descrição, canonical (emitida quando `path` é informado), Open Graph, Twitter, robots. `noIndex` em `/links` e `/treino`.
- JSON-LD: Person e WebSite na home; BreadcrumbList nas páginas; CreativeWork nos cases; Article nos posts; Organization/Service onde aplicável. Não há FAQPage (não existe FAQ visível).
- Sitemap: páginas, artigos (com `lastModified` = data do artigo) e cases (revalida a cada 5 min); sem data inventada para o que não tem data editorial; `/links` e `/treino` ficam de fora.
- `/llms.txt` resume o site para agentes. É uma rota (`src/app/llms.txt/route.ts`, revalida a cada 5 min): a parte fixa (identidade, páginas, redes, contato) fica em `src/lib/llms.ts`; as seções "Projetos" e "Artigos" vêm do cortex, então projeto ou artigo novo entra sozinho.

## Checklist de publicação

1. `npm run lint`, `npx tsc --noEmit --incremental false`, `npm test`
2. `npm run test:e2e` (com rede para baixar as fontes no build)
3. Se `sw.js` ou `offline.html` mudaram, `VERSION` foi incrementada
4. Novo case ou artigo: nada a atualizar aqui (`/llms.txt`, sitemap e listagens leem do cortex); thumbnails com origem registrada
5. `docker compose up --build` e conferência manual de home, um case e um artigo
