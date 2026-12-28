import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "../llms";
import { toProject } from "../projects";
import { hubCard } from "./hub-fixtures";
import type { BlogPostSummary } from "@/types/blog";

const post = (slug: string, description = "Resumo"): BlogPostSummary => ({
  slug,
  title: `Título ${slug}`,
  description,
  date: "2026-01-01",
  tags: [],
  readingTime: "1 min",
});

const projects = [
  toProject(hubCard("radar", { path: "unificando/radar", group: "unificando", cardTitle: "Radar", summary: "Vagas" })),
  toProject(hubCard("med", { path: "unificando/med", group: "unificando", cardTitle: "Med", status: "disabled" })),
  toProject(hubCard("sheik", { cardTitle: "Sheik", summary: "Mídia kit" })),
  toProject(hubCard("prev", { cardTitle: "Previando", status: "development" })),
];

describe("llms.txt", () => {
  it("lista projetos do hub por grupo, com status, e artigos, antes de Redes Sociais", () => {
    const txt = buildLlmsTxt([post("a"), post("b", "")], projects);
    expect(txt).toContain("### Unificando — laboratório de produtos\n- [Hub](https://renatobezerra.com.br/unificando)");
    expect(txt).toContain("- [Radar](https://renatobezerra.com.br/projetos/unificando/radar): Vagas");
    expect(txt).toContain("- [Med (desativado)](https://renatobezerra.com.br/projetos/unificando/med)");
    expect(txt).toContain("### Projetos independentes\n- [Sheik](https://renatobezerra.com.br/projetos/sheik): Mídia kit");
    expect(txt).toContain("- [Previando (em desenvolvimento)]");
    expect(txt).toContain("## Artigos\n- [Título a](https://renatobezerra.com.br/blog/a): Resumo\n- [Título b](https://renatobezerra.com.br/blog/b)\n");
    expect(txt.indexOf("## Projetos")).toBeLessThan(txt.indexOf("## Artigos"));
    expect(txt.indexOf("## Artigos")).toBeLessThan(txt.indexOf("## Redes Sociais"));
    expect(txt).not.toMatch(/\{\{[A-Z]+\}\}/);
  });

  it("sem dados do hub omite as seções e mantém o resto", () => {
    const txt = buildLlmsTxt([], []);
    expect(txt).not.toContain("## Artigos");
    expect(txt).not.toContain("## Projetos");
    expect(txt).not.toMatch(/\{\{[A-Z]+\}\}/);
    expect(txt.startsWith("# Renato Bezerra")).toBe(true);
    expect(txt).toContain("[Blog](https://renatobezerra.com.br/blog)");
  });

  it("projetos só do laboratório não geram o bloco de independentes", () => {
    const txt = buildLlmsTxt([], [projects[0]]);
    expect(txt).toContain("### Unificando — laboratório de produtos");
    expect(txt).not.toContain("### Projetos independentes");
  });

  it("tem H1 e pelo menos um link Markdown (regra do Lighthouse)", () => {
    const txt = buildLlmsTxt([], []);
    expect(txt).toMatch(/^# /m);
    expect(txt).toMatch(/\[[^\]]+\]\(https?:\/\/[^)]+\)/);
  });
});
