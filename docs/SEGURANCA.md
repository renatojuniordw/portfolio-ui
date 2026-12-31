# Segurança do frontend

Auditoria de 2026-12-31 (esforço médio, leitura de `src/`). Sem achados críticos ou altos.

## O que vale hoje

- **Sem HTML bruto:** o markdown de chat, cases e blog usa `react-markdown` sem `rehype-raw`. Os dois `dangerouslySetInnerHTML` são o script de intro do layout (constante) e o JSON-LD (`<` escapado como `<`).
- **URLs vindas do hub:** passam por `src/lib/safe-url.ts`.
  - `safeHref`: aceita só `http(s):`, `mailto:`, caminho relativo e `#`. Usado em `CaseMarkdown`, markdown do blog, `ChatMarkdown`, `ProjectTemplate` (`liveUrl`/`githubUrl`) e `ToolsSection`.
  - `safeInstagramUrl`: aceita só `https` em `instagram.com`/`www.instagram.com`. Usado em `VideoGallery`, cujo iframe também leva `referrerPolicy="no-referrer"`.
  - Teste: `src/lib/__tests__/safe-url.test.ts`.
- **Segredos:** `HUB_API_URL` e `GITHUB_TOKEN` são lidos só no servidor. A única `NEXT_PUBLIC_*` é o código de verificação do Google (público). `.env` fica fora do git e do contexto do Docker.
- **API do chat:** erros JSON do hub com status < 500 são reduzidos a `{ success: false, error: { code, message } }` (strings truncadas). Corpo limitado a 32 KB; entrada validada por tipo e tamanho.
- **Links externos:** `target="_blank"` sempre com `rel="noopener noreferrer"` (o easter egg usa `noopener,noreferrer` no `window.open`).

## CSP

`next.config.ts` envia `Content-Security-Policy-Report-Only` (não bloqueia nada). Ela tem `'unsafe-inline'` em `script-src` porque o GA e o script de intro do layout são inline.

Para virar CSP de verdade:
1. Gerar nonce por requisição no proxy do Next e aplicá-lo aos scripts inline e ao `next/script`.
2. Tirar `'unsafe-inline'` de `script-src` e trocar o header para `Content-Security-Policy`.
3. Validar no navegador (DevTools) antes de ativar.

HSTS, `X-Frame-Options`, nosniff e `Referrer-Policy` vêm do proxy de produção, fora deste repositório.

## Rate limit e IP do visitante

O limite é feito pelo hub, por IP. `src/lib/hub/visitor.ts` repassa o IP do visitante. Em produção, defina `TRUSTED_IP_HEADER` com o header que só o seu proxy escreve (ex.: `cf-connecting-ip` atrás da Cloudflare). Sem isso, quem acessar o app sem passar pelo proxy pode forjar `cf-connecting-ip` e `x-real-ip`.

## Pendências

- Migrar a CSP para nonce e modo enforcing.
- Conferir `ADMIN_API_KEY` e `ADMIN_SESSION_SECRET` no `.env` local: nenhum arquivo de `src` os usa; se não são de outro serviço, remova.
- Rodar `npm audit` de produção (o CI já roda).
