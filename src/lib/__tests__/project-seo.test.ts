import { describe, expect, it } from "vitest";
import { projectBreadcrumbs, projectJsonLdData, projectPageUrl } from "../project-seo";
import { caseIcon } from "@/components/projects/case-icons";

const base = {
  path: "sheik",
  group: null,
  shortName: "Diego Sheik",
  title: "Diego Sheik: Mídia Kit",
  seoDescription: "Descrição",
  liveUrl: null,
  githubUrl: null,
} as const;

describe("SEO do case", () => {
  it("migalhas: projeto do Unificando passa pela página do laboratório", () => {
    expect(projectBreadcrumbs(base).map((b) => b.name)).toEqual(["Home", "Projetos", "Diego Sheik"]);
    expect(projectBreadcrumbs({ ...base, path: "unificando/radar", group: "unificando", shortName: "Radar" })).toEqual([
      { name: "Home", item: "/" },
      { name: "Projetos", item: "/projetos" },
      { name: "Unificando", item: "/unificando" },
      { name: "Radar", item: "/projetos/unificando/radar" },
    ]);
  });

  it("URL do JSON-LD: produto no ar, depois repositório, depois a própria página", () => {
    expect(projectJsonLdData({ ...base, liveUrl: "https://live", githubUrl: "https://gh" }).url).toBe("https://live");
    expect(projectJsonLdData({ ...base, githubUrl: "https://gh" }).url).toBe("https://gh");
    expect(projectJsonLdData(base)).toEqual({
      name: "Diego Sheik: Mídia Kit",
      description: "Descrição",
      url: projectPageUrl("sheik"),
      mainEntityOfPage: projectPageUrl("sheik"),
    });
    expect(projectPageUrl("unificando/radar")).toBe("https://renatobezerra.com.br/projetos/unificando/radar");
  });
});

describe("ícones dos cases", () => {
  it("resolve pelo nome e ignora o que não conhece", () => {
    expect(caseIcon("ShieldCheck")).toBeTruthy();
    expect(caseIcon("NaoExiste")).toBeNull();
    expect(caseIcon("toString")).toBeNull(); // sem herdar de Object.prototype
    expect(caseIcon(null)).toBeNull();
    expect(caseIcon(undefined)).toBeNull();
  });
});
