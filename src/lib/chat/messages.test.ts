import { describe, expect, it } from "vitest";
import { CHAT_LIMITS } from "@/lib/hub/types";
import { canSend, toHistory } from "./messages";
import { getSuggestedPrompts } from "./prompts";
import { sourceHref } from "./sources";

describe("chat", () => {
  it("canSend recusa vazio e acima do limite", () => {
    expect(canSend("  ")).toBe(false);
    expect(canSend("a".repeat(CHAT_LIMITS.message + 1))).toBe(false);
    expect(canSend(" oi ")).toBe(true);
  });

  it("toHistory ignora erros e placeholders", () => {
    expect(
      toHistory([
        { id: "1", role: "user", text: "oi" },
        { id: "2", role: "assistant", text: "falhou", error: true },
        { id: "3", role: "assistant", text: "" },
      ]),
    ).toEqual([{ role: "user", content: "oi" }]);
  });

  it("sugestões: rota específica vence a genérica", () => {
    expect(getSuggestedPrompts("/blog/x")[0]).toMatch(/Resuma os principais pontos/);
    expect(getSuggestedPrompts("/blog")[0]).toMatch(/artigos recentes/);
    expect(getSuggestedPrompts(null)).toEqual(getSuggestedPrompts("/"));
  });
});

describe("fontes e sugestões do chat", () => {
  it("linka o índice, os documentos fixos e os cases sem cair em rota inexistente", () => {
    const href = (path: string) => sourceHref({ n: 1, path, title: "t", heading: null });
    expect(href("catalogo/blog.md")).toBe("/blog");
    expect(href("catalogo/projetos.md")).toBe("/projetos");
    expect(href("docs/carreira.md")).toBe("/curriculo");
    expect(href("src/content/projects/radar-unificando.md")).toBe("/projetos");
    expect(href("docs/paginas/inicio.md")).toBe("/");
    const source = { n: 1, title: "Post", heading: "Post > O mito" };
    expect(sourceHref({ ...source, path: "src/content/blog/x.md" })).toBe("/blog/x#o-mito");
    expect(sourceHref({ ...source, path: "src/content/projects/pdf.md", route: "unificando/pdf" })).toBe(
      "/projetos/unificando/pdf",
    );
  });

  it("não sugere perguntas de um projeto na comparação", () => {
    expect(getSuggestedPrompts("/projetos/comparar")).not.toContain("Explique a arquitetura deste projeto");
  });
});
