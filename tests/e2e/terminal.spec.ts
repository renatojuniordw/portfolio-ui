import { test, expect } from "./fixtures";

test.describe("terminal interativo", () => {
  test("abre pelo botão, foca o input e fecha pelo botão visível", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: /Abrir terminal interativo/ });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Terminal interativo" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Terminal de comandos" })).toBeFocused();
    await dialog.getByRole("button", { name: "Fechar terminal" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("atalho Ctrl/Cmd+K abre e Esc fecha", async ({ page }) => {
    await page.goto("/blog");
    // O terminal é carregado sob demanda no cliente; aguarda o acionador.
    await expect(page.getByRole("button", { name: /Abrir terminal interativo/ })).toBeVisible();
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Terminal interativo" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("preserva histórico entre aberturas e executa comandos", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
    const input = page.getByRole("textbox", { name: "Terminal de comandos" });
    await input.fill("whoami");
    await input.press("Enter");
    await expect(page.getByRole("log")).toContainText("Renato Bezerra");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
    await expect(page.getByRole("log")).toContainText("Renato Bezerra");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("whoami");

    await input.fill("theme dark");
    await input.press("Enter");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("dialog", { name: "Terminal interativo" })).toBeVisible();
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
    await input.fill("cd contato");
    await input.press("Enter");
    await expect(page).toHaveURL(/\/contato$/);
    await expect(page.getByRole("dialog", { name: "Terminal interativo" })).toBeHidden();
  });

  test("comando cv dispara download do PDF", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
    const input = page.getByRole("textbox", { name: "Terminal de comandos" });
    const downloadPromise = page.waitForEvent("download");
    await input.fill("cv");
    await input.press("Enter");
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("Renato_Bezerra_Curriculo.pdf");
  });

  test("tela estreita: sem rolagem lateral, input visível e comando sem diferenciar maiúscula", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
    const input = page.getByRole("textbox", { name: "Terminal de comandos" });
    const log = page.getByRole("log");
    await input.fill("HELP");
    await input.press("Enter");
    await expect(log).toContainText("Comandos disponíveis");
    await input.fill("a".repeat(150));
    await input.press("Enter");
    await expect(log).toContainText("comando não encontrado");
    expect(await log.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect(input).toBeInViewport({ ratio: 1 });
  });

  test("utilizável em 375×667 e em paisagem baixa", async ({ page }) => {
    for (const viewport of [
      { width: 375, height: 667 },
      { width: 667, height: 375 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
      const dialog = page.getByRole("dialog", { name: "Terminal interativo" });
      const input = dialog.getByRole("textbox", { name: "Terminal de comandos" });
      await input.fill("help");
      await input.press("Enter");
      await expect(input).toBeInViewport();
      await expect(dialog.getByRole("button", { name: "Fechar terminal" })).toBeInViewport();
      const box = await dialog.boundingBox();
      expect(box!.height).toBeLessThanOrEqual(viewport.height);
      const inputBox = await input.boundingBox();
      expect(inputBox!.width).toBeGreaterThan(80);
      await page.keyboard.press("Escape");
    }
  });

  test("no celular abre como painel inferior e o log rola", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 660 });
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir terminal interativo/ }).click();
    const dialog = page.getByRole("dialog", { name: "Terminal interativo" });
    const input = dialog.getByRole("textbox", { name: "Terminal de comandos" });
    for (let i = 0; i < 3; i++) {
      await input.fill("help");
      await input.press("Enter");
    }
    const log = dialog.getByRole("log");
    expect(await log.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    // poll: o painel entra animado de baixo para cima
    await expect
      .poll(async () => {
        const box = (await dialog.boundingBox())!;
        return [box.x, box.width, Math.round(box.y + box.height)];
      })
      .toEqual([0, 390, 660]);
  });
});
