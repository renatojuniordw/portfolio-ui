import { test, expect, expectNoAxeViolations } from "./fixtures";
import type { Page } from "@playwright/test";

const SSE =
  'event: sources\ndata: {"sources":[{"n":1,"path":"projetos.md","title":"Projetos","heading":"Projetos > Unificando"},{"n":2,"path":"x.md","title":"Outro","heading":null}]}\n\n' +
  'event: token\ndata: {"t":"Ele criou o Unificando "}\n\nevent: token\ndata: {"t":"[1]."}\n\nevent: done\ndata: {}\n\n';

const SSE_MARKDOWN =
  'event: sources\ndata: {"sources":[{"n":1,"path":"projetos.md","title":"Projetos","heading":"Projetos > Unificando"}]}\n\n' +
  'event: token\ndata: {"t":"O **Unificando** usa `Next.js` e [documentação](https://example.com) [1].\\n\\n```ts\\nconst ok = true;\\n```\\n\\n- Arquitetura modular\\n- Streaming SSE"}\n\n' +
  'event: done\ndata: {}\n\n';

async function openTerminal(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
  return page.getByRole("textbox", { name: "Terminal de comandos" });
}

test.describe("terminal → Tinho (ask)", () => {
  test("ask sem argumento fecha o terminal e abre o Tinho focado", async ({ page }) => {
    const input = await openTerminal(page);
    await input.fill("ask");
    await input.press("Enter");

    await expect(page.getByRole("dialog", { name: "Terminal interativo" })).toBeHidden();
    const chatDialog = page.getByRole("dialog", { name: "Tinho" });
    await expect(chatDialog).toBeVisible();
    await expect(chatDialog.getByRole("textbox", { name: "Sua pergunta" })).toBeFocused();
    await expectNoAxeViolations(page);
  });

  test("ask <pergunta> fecha o terminal, abre o Tinho e envia a pergunta", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream", "X-Request-Id": "handoff-1" },
        body: SSE,
      }),
    );
    const input = await openTerminal(page);
    await input.fill("ask quais projetos ele criou?");
    await input.press("Enter");

    await expect(page.getByRole("dialog", { name: "Terminal interativo" })).toBeHidden();
    const chatDialog = page.getByRole("dialog", { name: "Tinho" });
    await expect(chatDialog).toBeVisible();
    await expect(chatDialog.getByRole("log")).toContainText("quais projetos ele criou?");
    await expect(chatDialog.getByRole("log")).toContainText("Ele criou o Unificando 1.");
  });
});

test.describe("ChatWidget (Tinho)", () => {
  test("abre, envia sugestão, formata markdown, citações interativas, fontes navegáveis, feedback e sessão sem axe violations", async ({
    page,
  }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream", "X-Request-Id": "widget-trace-1" },
        body: SSE_MARKDOWN,
      }),
    );
    await page.route("**/api/chat/feedback", (route) =>
      route.fulfill({ json: { success: true, data: { ok: true } } }),
    );

    await page.goto("/");
    const fab = page.getByRole("button", { name: "Abrir assistente de IA" });
    await fab.click();

    const dialog = page.getByRole("dialog", { name: "Tinho" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Sua pergunta" })).toBeFocused();
    await expectNoAxeViolations(page);

    // Envia clicando em uma sugestão inicial.
    await dialog.getByRole("button", { name: /principais projetos do Renato/i }).click();

    const log = dialog.getByRole("log");
    await expect(log.locator("strong", { hasText: "Unificando" })).toBeVisible();
    await expect(log.locator("code", { hasText: "Next.js" })).toBeVisible();
    await expect(log.getByRole("button", { name: "Copiar código" })).toBeVisible();
    await expect(log.locator("a", { hasText: "documentação" })).toHaveAttribute("rel", "noopener noreferrer");

    // Clicar na citação [1] expande Fontes automaticamente e exibe link navegável.
    await expect(log.getByRole("link", { name: /Projetos › Unificando/ })).toBeHidden();
    await log.getByRole("button", { name: /Ver fonte 1/ }).click();
    await expect(log.getByRole("link", { name: /Projetos › Unificando/ })).toHaveAttribute("href", "/projetos");

    // Feedback acessível com aria-pressed.
    const upBtn = dialog.getByRole("button", { name: "Resposta útil" });
    await upBtn.click();
    await expect(upBtn).toHaveAttribute("aria-pressed", "true");
    await expect(dialog).toContainText("Obrigado pelo feedback");

    await expectNoAxeViolations(page);

    // Esc fecha e devolve o foco ao botão lançador.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(fab).toBeFocused();

    // Histórico preservado em sessionStorage após recarregar.
    await page.reload();
    await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
    await expect(page.getByRole("dialog", { name: "Tinho" }).getByRole("log")).toContainText("Unificando");
  });

  test("adapta sugestões ao contexto da página (/blog)", async ({ page }) => {
    await page.goto("/blog");
    await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
    const dialog = page.getByRole("dialog", { name: "Tinho" });
    await expect(dialog.getByRole("button", { name: /IA aplicada à engenharia/i })).toBeVisible();
  });

  test("429 mostra mensagem amigável", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({
        status: 429,
        json: { success: false, error: { code: "RATE_LIMITED", message: "Você atingiu o limite diário de perguntas. Tente amanhã." } },
      }),
    );
    await page.goto("/");
    await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
    const dialog = page.getByRole("dialog", { name: "Tinho" });
    const composer = dialog.getByRole("textbox", { name: "Sua pergunta" });
    await composer.fill("oi");
    await composer.press("Enter");
    await expect(dialog.getByRole("log")).toContainText("limite diário de perguntas");
  });

  test("erro permite tentar novamente e limpar conversa", async ({ page }) => {
    let attempts = 0;
    await page.route("**/api/chat", (route) => {
      attempts += 1;
      if (attempts === 1) {
        return route.fulfill({
          status: 503,
          json: { success: false, error: { code: "HUB_UNAVAILABLE", message: "off" } },
        });
      }
      return route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
        body: SSE,
      });
    });

    await page.goto("/");
    await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
    const dialog = page.getByRole("dialog", { name: "Tinho" });
    const composer = dialog.getByRole("textbox", { name: "Sua pergunta" });
    await composer.fill("teste de erro");
    await composer.press("Enter");

    await expect(dialog.getByRole("log")).toContainText("indisponível");
    await dialog.getByRole("button", { name: "Tentar novamente" }).click();
    await expect(dialog.getByRole("log")).toContainText("Ele criou o Unificando 1.");

    await dialog.getByRole("button", { name: "Limpar conversa" }).click();
    await expect(dialog).toContainText("Sugestões para começar");
  });

  test("rascunho sobrevive a fechar; Shift+Enter quebra linha e o botão envia", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({ status: 200, headers: { "Content-Type": "text/event-stream" }, body: SSE }),
    );
    await page.goto("/");
    const fab = page.getByRole("button", { name: "Abrir assistente de IA" });
    await fab.click();
    const dialog = page.getByRole("dialog", { name: "Tinho" });
    const composer = dialog.getByRole("textbox", { name: "Sua pergunta" });
    await composer.fill("linha um");
    await composer.press("Shift+Enter");
    await composer.pressSequentially("linha dois");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await fab.click();
    await expect(composer).toHaveValue("linha um\nlinha dois");

    await dialog.getByRole("button", { name: "Enviar pergunta" }).click();
    await expect(composer).toHaveValue("");
    await expect(composer).toBeFocused();
    await expect(dialog.getByRole("log")).toContainText("Ele criou o Unificando 1.");
  });

  test("fontes abertas continuam abertas ao reabrir e copiar confirma", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route("**/api/chat", (route) =>
      route.fulfill({ status: 200, headers: { "Content-Type": "text/event-stream" }, body: SSE }),
    );
    await page.goto("/");
    const fab = page.getByRole("button", { name: "Abrir assistente de IA" });
    await fab.click();
    const dialog = page.getByRole("dialog", { name: "Tinho" });
    const composer = dialog.getByRole("textbox", { name: "Sua pergunta" });
    await composer.fill("projetos?");
    await composer.press("Enter");

    await dialog.getByText("Fontes (1)").click();
    const source = dialog.getByRole("link", { name: /Projetos › Unificando/ });
    await expect(source).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await fab.click();
    await expect(source).toBeVisible();

    await dialog.getByRole("button", { name: "Copiar resposta" }).click();
    await expect(dialog.getByRole("button", { name: "Resposta copiada" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Ele criou o Unificando");
  });

  test("parar resposta interrompe o stream e oferece nova tentativa", async ({ page }) => {
    // Rota sem resposta: o stream fica pendente até o usuário parar.
    await page.route("**/api/chat", () => {});
    await page.goto("/");
    await page.getByRole("button", { name: "Abrir assistente de IA" }).click();
    const dialog = page.getByRole("dialog", { name: "Tinho" });
    const composer = dialog.getByRole("textbox", { name: "Sua pergunta" });
    await composer.fill("demorada");
    await composer.press("Enter");

    await dialog.getByRole("button", { name: "Parar resposta" }).click();
    await expect(dialog.getByRole("log")).toContainText("Resposta interrompida.");
    await expect(dialog.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
  });
});
