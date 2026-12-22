import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "../llms";
import type { BlogPostSummary } from "@/types/blog";

const post = (slug: string, description = "Resumo"): BlogPostSummary => ({
  slug,
  title: `Título ${slug}`,
  description,
  date: "2026-01-01",
  tags: [],
  readingTime: "1 min",
});

describe("llms.txt", () => {
  it("lista os artigos do hub como links Markdown, antes de Redes Sociais", () => {
    const txt = buildLlmsTxt([post("a"), post("b", "")]);
    expect(txt).toContain("## Artigos\n- [Título a](https://renatobezerra.com.br/blog/a): Resumo\n- [Título b](https://renatobezerra.com.br/blog/b)\n");
    expect(txt.indexOf("## Artigos")).toBeLessThan(txt.indexOf("## Redes Sociais"));
    expect(txt).not.toContain("{{ARTIGOS}}");
  });

  it("sem artigos (hub fora do ar) omite a seção e mantém o resto", () => {
    const txt = buildLlmsTxt([]);
    expect(txt).not.toContain("## Artigos");
    expect(txt).not.toContain("{{ARTIGOS}}");
    expect(txt.startsWith("# Renato Bezerra")).toBe(true);
    expect(txt).toContain("[Blog](https://renatobezerra.com.br/blog)");
  });

  it("tem H1 e pelo menos um link Markdown (regra do Lighthouse)", () => {
    const txt = buildLlmsTxt([]);
    expect(txt).toMatch(/^# /m);
    expect(txt).toMatch(/\[[^\]]+\]\(https?:\/\/[^)]+\)/);
  });
});
