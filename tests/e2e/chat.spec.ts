import { test, expect, expectNoAxeViolations } from "./fixtures";
import type { Page } from "@playwright/test";

const SSE =
  'event: sources\ndata: {"sources":[{"n":1,"path":"projetos.md","title":"Projetos","heading":"Projetos > Unificando"},{"n":2,"path":"x.md","title":"Outro","heading":null}]}\n\n' +
  'event: token\ndata: {"t":"Ele criou o Unificando "}\n\nevent: token\ndata: {"t":"[1]."}\n\nevent: done\ndata: {}\n\n';

async function openTerminal(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
  return page.getByRole("textbox", { name: "Terminal de comandos" });
}

test.describe("chat no terminal (ask)", () => {
  test("responde com fontes e aceita feedback", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream", "X-Request-Id": "trace123" },
        body: SSE,
      }),
    );
    await page.route("**/api/chat/feedback", (route) =>
      route.fulfill({ json: { success: true, data: { ok: true } } }),
    );
    const input = await openTerminal(page);
    await input.fill("ask quais projetos ele criou?");
    await input.press("Enter");
    const log = page.getByRole("log");
    await expect(log).toContainText("Ele criou o Unificando 1.");
    // A citação vira número sobrescrito com a fonte no title, sem colchetes soltos.
    await expect(log.locator("sup")).toHaveText("1");
    await expect(log.locator("sup")).toHaveAttribute("title", /Projetos › Unificando/);
    await expect(log).not.toContainText("[1]");
    // Fontes ficam recolhidas, só as citadas aparecem e só ao clicar.
    await expect(log.getByText("Projetos › Unificando")).toBeHidden();
    await log.getByText("fontes (1)").click();
    await expect(log.getByText("Projetos › Unificando")).toBeVisible();
    await expect(log).not.toContainText("Outro");
    await expectNoAxeViolations(page);

    await input.fill("up");
    await input.press("Enter");
    await expect(log).toContainText("obrigado pelo feedback!");
  });

  test("429 mostra mensagem amigável", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({
        status: 429,
        json: { success: false, error: { code: "RATE_LIMITED", message: "x" } },
      }),
    );
    const input = await openTerminal(page);
    await input.fill("ask oi");
    await input.press("Enter");
    await expect(page.getByRole("log")).toContainText("muitas perguntas");
  });

  test("hub offline não quebra o terminal", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.fulfill({
        status: 503,
        json: { success: false, error: { code: "HUB_UNAVAILABLE", message: "x" } },
      }),
    );
    const input = await openTerminal(page);
    await input.fill("ask oi");
    await input.press("Enter");
    await expect(page.getByRole("log")).toContainText("ask:");
    await input.fill("whoami");
    await input.press("Enter");
    await expect(page.getByRole("log")).toContainText("Renato Bezerra");
  });

  test("ask sem argumento entra no modo IA: perguntas sem prefixo, exit sai", async ({ page }) => {
    const sent: string[] = [];
    await page.route("**/api/chat", (route) => {
      sent.push(route.request().postDataJSON().message);
      return route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
        body: SSE,
      });
    });
    const input = await openTerminal(page);
    const log = page.getByRole("log");
    await input.fill("ask");
    await input.press("Enter");
    await expect(log).toContainText("modo IA ativo");

    const aiInput = page.getByRole("textbox", { name: "Pergunta à IA" });
    await expect(aiInput).toBeFocused();
    await expect(page.getByRole("dialog").getByText("ia>")).toBeVisible();

    await aiInput.fill("quais projetos ele criou?");
    await aiInput.press("Enter");
    await expect(log).toContainText("Ele criou o Unificando 1.");
    // Segunda pergunta sem sair do modo; comandos de sistema não viram pergunta.
    await aiInput.fill("help");
    await aiInput.press("Enter");
    await expect(log).toContainText("Comandos disponíveis:");
    await aiInput.fill("e o stack?");
    await aiInput.press("Enter");
    await expect.poll(() => sent).toEqual(["quais projetos ele criou?", "e o stack?"]);

    await aiInput.fill("exit");
    await aiInput.press("Enter");
    await expect(log).toContainText("modo IA encerrado.");
    const cmdInput = page.getByRole("textbox", { name: "Terminal de comandos" });
    await expect(cmdInput).toBeFocused();
    await cmdInput.fill("whoami");
    await cmdInput.press("Enter");
    await expect(log).toContainText("Renato Bezerra");
    expect(sent).toHaveLength(2);
  });

  test("Esc sai do modo IA sem fechar o terminal; um segundo Esc fecha", async ({ page }) => {
    const input = await openTerminal(page);
    await input.fill("ask");
    await input.press("Enter");
    const aiInput = page.getByRole("textbox", { name: "Pergunta à IA" });
    await aiInput.press("Escape");
    const dialog = page.getByRole("dialog", { name: "Terminal interativo" });
    await expect(page.getByRole("log")).toContainText("modo IA encerrado.");
    await expect(dialog).toBeVisible();
    await page.getByRole("textbox", { name: "Terminal de comandos" }).press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("modo IA sem axe violations", async ({ page }) => {
    const input = await openTerminal(page);
    await input.fill("ask");
    await input.press("Enter");
    await expect(page.getByRole("textbox", { name: "Pergunta à IA" })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
