---
title: "Chrome DevTools MCP: deixe o agente auditar o seu site (e achar o que a nota 100 esconde)"
description: "Usei o chrome-devtools-mcp para auditar meu próprio portfólio com Lighthouse, trace de performance e console. Mesmo com nota 100, o agente achou um problema de acessibilidade, um llms.txt que não valia como llms.txt e um aviso de console. Veja o fluxo, os números e os limites."
date: "2026-12-22"
tags:
  - IA
  - MCP
  - Claude Code
  - Performance
  - Acessibilidade
readingTime: "6 min"
---

## O problema: o agente escreve frontend, mas não vê o navegador

Quando você pede a um agente de IA para "melhorar a performance do site", ele trabalha às cegas. Lê o código, chuta um gargalo provável e sugere uma mudança. Quem mede, abre o DevTools e confere o resultado é você.

O [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) fecha esse ciclo. É um servidor MCP que dá ao agente acesso a um Chrome real: abrir páginas, rodar Lighthouse, gravar um trace de performance, ler o console e a rede. O agente passa a medir, e deixa de adivinhar.

Testei isso no meu próprio portfólio. O site já tinha nota 100 em quase tudo, e ainda assim a auditoria achou três coisas reais.

## O que o MCP expõe

Dos tools que usei nesta auditoria:

| Tool | Para que serve |
|---|---|
| `new_page` / `navigate_page` | Abrir e recarregar a página (inclusive `localhost`) |
| `lighthouse_audit` | Notas e auditorias que falharam, com os elementos do DOM apontados |
| `performance_start_trace` | Trace com LCP, CLS e *insights* (render blocking, third parties, JS legado) |
| `list_console_messages` | Erros, avisos e *issues* do navegador |
| `list_network_requests` | Todas as requisições da página |
| `evaluate_script` | Rodar JavaScript na página para investigar um achado |

Um detalhe que vale saber: o `lighthouse_audit` **não inclui performance**. Ele cobre acessibilidade, SEO, boas práticas e *Agentic Browsing*. Para performance, o caminho é o trace. Se você olhar só as notas do Lighthouse, vai achar que mediu tudo.

## Instalação

É uma entrada na configuração MCP do seu cliente (Claude Code, Cursor etc.):

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest"]
    }
  }
}
```

Precisa de Node.js em versão LTS e de um Chrome instalado. Antes de ativar, leia a seção de privacidade do README: as **estatísticas de uso vêm ligadas por padrão** (desligue com `--no-usage-statistics`), e as ferramentas de performance podem enviar as URLs do trace à API do CrUX, do Google (desligue com `--no-performance-crux`). Se você audita um ambiente interno, isso importa.

## A auditoria

Rodei três passos no site publicado: Lighthouse mobile, trace de performance e leitura do console. Depois repeti no `localhost`, onde eu já tinha mudado algumas coisas.

### O que o site publicado mostrou

- **Acessibilidade, Best Practices e SEO:** 100 nas três.
- **Agentic Browsing:** 67.
- **LCP:** 817 ms (TTFB 313 ms, download do recurso 441 ms, render delay 54 ms). **CLS:** 0,00.
- **Console:** um aviso de campo de formulário sem `id` ou `name`.
- **JavaScript legado:** cerca de 13,9 kB de polyfills, sem efeito medido no FCP ou no LCP.

A performance já estava boa, então não havia um "antes e depois" dramático para contar. Os achados estavam nas bordas.

### Achado 1: o logo tinha nome acessível que não bate com o texto visível

O Lighthouse reprovou `label-content-name-mismatch`. O link do logo mostra "RB." na tela, mas tinha este rótulo:

```html
<a href="/" aria-label="Renato Bezerra — página inicial">RB.</a>
```

Quem usa comando de voz diz "clicar RB", e o nome acessível não contém "RB". O leitor de tela também lê algo diferente do que está escrito. A regra é: o nome acessível precisa **conter** o texto visível. A correção foi começar o rótulo por ele:

```html
<a href="/" aria-label="RB. Renato Bezerra — página inicial">RB.</a>
```

No `localhost` o achado aparecia em dois nós: o logo do cabeçalho e o do rodapé tinham o mesmo problema.

### Achado 2: meu `llms.txt` existia, mas o Lighthouse não o aceitava

Essa categoria, *Agentic Browsing*, é nova e pouca gente a conhece. Ela verifica se o site é fácil de ler por agentes. Tirei 67 porque o `llms.txt` falhou, e o erro era claro: *"File does not appear to contain any links"*.

O arquivo existia, tinha título e resumo, mas listava URLs soltas:

```text
- Projetos: https://renatobezerra.com.br/projetos — Case studies detalhados
```

A [convenção do llms.txt](https://llmstxt.org/) pede links Markdown. Converti todas as linhas:

```text
- [Projetos](https://renatobezerra.com.br/projetos): Case studies detalhados
```

O conteúdo ficou idêntico, só o formato mudou. Para um humano, as duas versões são legíveis. Para um parser, só a segunda é.

### Achado 3: o aviso de console

O aviso "A form field element should have an id or name attribute" apontava para um campo. Em vez de procurar no código, perguntei ao agente, que rodou `evaluate_script` listando os campos sem `id` e sem `name`:

```js
[...document.querySelectorAll('input,textarea,select')]
  .filter(e => !e.id && !e.name)
```

Voltou um único elemento: o input do terminal interativo do portfólio. Adicionei `name="terminal-command"` e o console ficou limpo.

## Antes e depois

| Item | Publicado | Local, antes | Local, depois |
|---|---|---|---|
| Acessibilidade | 100, com 1 falha | 100, com 2 falhas | 100, sem falhas |
| Best Practices | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 |
| Agentic Browsing | 67 | 67 | **100** |
| Avisos de console | 1 | 1 | 0 |

A coluna "depois" é do ambiente local, validada antes do deploy. Não a tratei como medição de produção.

## Limites e cuidados

- **Não compare performance do `localhost` com a produção.** O servidor de desenvolvimento do Next.js tem TTFB bem pior (650 ms contra 313 ms no meu caso). Para comparar, use `next build && next start` ou o ambiente publicado.
- **Uma rodada é pouco.** Meus números de LCP vêm de uma execução em laboratório, sem *throttling* e sem dados de campo (o CrUX não tem amostra suficiente para o meu site). Para decidir algo importante, repita e tire a mediana.
- **O agente acha, você decide.** O trace devolve *insights* como "JavaScript legado" com 0 ms de economia estimada. Corrigir isso é higiene, não prioridade. Sem o seu critério, o agente trataria tudo com o mesmo peso.
- **Custo em tokens.** Traces e relatórios completos são grandes. Peça o resumo primeiro e só aprofunde um *insight* específico (`performance_analyze_insight`) quando valer a pena.

## Quando usar, e quando outra ferramenta serve melhor

Use o chrome-devtools-mcp quando a pergunta é **"o que o navegador está medindo ou reclamando?"**: performance, acessibilidade, console, rede, SEO. É a ferramenta certa para o ciclo "audita, corrige, mede de novo".

Para **automatizar fluxos de teste** (preencher formulário, clicar em sequência, validar um fluxo ponta a ponta), um MCP de automação como o Playwright costuma encaixar melhor. Eles se complementam: um mede, o outro conduz.

## Resumo

- O agente mede em vez de adivinhar, e isso muda a qualidade do que ele sugere.
- Nota 100 não é ausência de problema: a categoria *Agentic Browsing* me deu 67 com o `llms.txt` aparentemente certo.
- Os três ajustes foram pequenos (um `aria-label`, o formato de um arquivo, um atributo `name`), e todos vieram de um achado apontado pela ferramenta, com o elemento exato.
- Trate o resultado como lab, repita a medição e não compare ambientes diferentes.
