import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProjectTemplate } from "../layout/ProjectTemplate";
import { hubCase } from "@/lib/__tests__/hub-fixtures";
import type { Project } from "@/lib/projects";

// Caracterização: o markup renderizado é o contrato da refatoração em ProjectTemplate.
const next = { id: "n", title: "Próximo", category: "c", description: "Desc", accent: "ia", techs: [], areas: [], link: "/projetos/n", featured: false } as Project;

const full = hubCase("full", {
  accent: "ia",
  status: "development",
  group: "unificando",
  githubUrl: "https://github.com/x/y",
  liveUrl: "https://x.dev",
  role: "Autor",
  schemas: ["organization", "service"],
  areas: ["frontend"],
  techs: ["React", "Next"],
  counts: { documents: 3, chunks: 9, decisions: 2 },
  thumbnail: { src: "/x.jpg", width: 10, height: 5, alt: "alt", source: "s" },
  caseStudy: { challenge: "C", solution: "S", result: "R" },
  features: [
    { icon: null, title: "F1", description: "D1", link: { href: "https://a.dev", label: "Ver" } },
    { icon: null, title: "F2", description: "D2", link: null },
  ],
  sections: [
    { id: null, title: "Sec A", icon: null, widget: null, columns: 2, body: "Texto **A**" },
    { id: "custom", title: "Sec B", icon: null, widget: "videos", columns: null, body: "" },
  ],
  sidebar: [{ label: "L", name: "N" }],
  cards: [
    {
      icon: null,
      title: "Card 1",
      body: "Corpo",
      link: { href: "/contato", label: "Ir" },
      links: [
        { href: "https://s.dev", label: "Site", kind: "site" },
        { href: "https://g.dev", label: "Git", kind: "github" },
      ],
    },
    { icon: null, title: "Card 2", body: null, link: { href: "https://e.dev", label: "Ext" }, links: [] },
  ],
  videos: ["https://youtu.be/abc"],
});

const render = (p = full, n: Project | null = next) =>
  renderToStaticMarkup(createElement(ProjectTemplate, { project: p, nextProject: n, hubInsights: createElement("i", null, "insights") }));

describe("ProjectTemplate (caracterização)", () => {
  it("case completo", () => expect(render()).toMatchSnapshot());
  it("case mínimo, sem próximo", () => expect(render(hubCase("min"), null)).toMatchSnapshot());
  it("accents e status disabled", () => {
    expect(render(hubCase("d", { accent: "barraco", status: "disabled", cards: full.cards }))).toMatchSnapshot();
  });
});
