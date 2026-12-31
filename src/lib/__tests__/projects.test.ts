import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getProjects, pickFeatured, toProject } from "../projects";
import { AREA_FILTERS, PROJECT_AREAS, filterByArea, parseAreaFilter } from "../project-areas";
import { extraSectionIds } from "../project-sections";
import { hubCard, stubHub } from "./hub-fixtures";

const CASES = "/api/v1/cases?pageSize=100";

describe("catálogo de projetos (fonte única: hub)", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("monta os cards a partir do hub, na ordem dele", async () => {
    stubHub({
      [CASES]: [
        hubCard("b", { path: "unificando/b", group: "unificando", cardTitle: "Beta", summary: "Resumo B" }),
        hubCard("a"),
      ],
    });
    const projects = await getProjects();
    expect(projects.map((p) => p.id)).toEqual(["b", "a"]);
    expect(projects[0]).toMatchObject({
      title: "Beta",
      description: "Resumo B",
      link: "/projetos/unificando/b",
      group: "unificando",
    });
  });

  it("status do hub vira o selo do card; contagens só aparecem com documentos", () => {
    expect(toProject(hubCard("x", { status: "development" })).status).toBe("em-desenvolvimento");
    expect(toProject(hubCard("x", { status: "disabled" })).status).toBe("desativado");
    expect(toProject(hubCard("x", { status: "live" })).status).toBeUndefined();
    expect(toProject(hubCard("x")).hubCounts).toBeUndefined();
    const counts = { documents: 3, chunks: 9, decisions: 1 };
    expect(toProject(hubCard("x", { counts })).hubCounts).toEqual(counts);
  });

  it("destaques são os marcados no hub, sem reordenar", async () => {
    stubHub({
      [CASES]: [hubCard("a", { featured: true }), hubCard("b"), hubCard("c", { featured: true })],
    });
    expect(pickFeatured(await getProjects()).map((p) => p.id)).toEqual(["a", "c"]);
  });

  it("sem HUB_API_URL devolve catálogo vazio; com HUB_API_URL configurado, falha lança para preservar o ISR", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
      await expect(getProjects()).rejects.toThrow("Hub indisponível");
      vi.stubEnv("HUB_API_URL", "");
      expect(await getProjects()).toEqual([]);
      expect(pickFeatured(await getProjects())).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });

  it("DTOs dos cards são serializáveis (sem ReactNode)", async () => {
    stubHub({ [CASES]: [hubCard("a", { thumbnail: { src: "/x.jpg", width: 1, height: 1, alt: "a", source: "s" } })] });
    const projects = await getProjects();
    expect(JSON.parse(JSON.stringify(projects))).toEqual(projects);
  });
});

describe("seções extras", () => {
  it("gera IDs determinísticos quando a seção não tem id", () => {
    expect(extraSectionIds("radar", undefined, 1)).toEqual({
      anchor: "radar-secao-2",
      heading: "radar-secao-2-heading",
    });
    expect(extraSectionIds("radar", "arquitetura", 0).heading).toBe("arquitetura-heading");
    expect(extraSectionIds("radar", null, 0).anchor).toBe("radar-secao-1");
  });
});

describe("filtro por área", () => {
  const projects = [
    toProject(hubCard("a", { areas: ["ia"] })),
    toProject(hubCard("b", { areas: ["automacao"] })),
    toProject(hubCard("c", { areas: ["ia", "automacao", "frontend"] })),
  ];

  it("valor ausente ou inválido equivale a Todos", () => {
    expect(parseAreaFilter(null)).toBe("todos");
    expect(parseAreaFilter("")).toBe("todos");
    expect(parseAreaFilter("banana")).toBe("todos");
    expect(parseAreaFilter("toString")).toBe("todos");
    expect(parseAreaFilter("ia")).toBe("ia");
  });

  it("Todos devolve o catálogo inteiro; áreas filtram sem duplicar", () => {
    expect(filterByArea(projects, "todos")).toHaveLength(projects.length);
    for (const { value } of AREA_FILTERS.filter((f) => f.value !== "todos")) {
      const result = filterByArea(projects, value);
      expect(result.length, value).toBeGreaterThan(0);
      expect(result.every((p) => p.areas.includes(value as never))).toBe(true);
      expect(new Set(result.map((p) => p.id)).size).toBe(result.length);
    }
  });

  it("projeto com mais de uma área aparece em cada filtro correspondente", () => {
    const multi = projects.find((p) => p.areas.length > 1)!;
    for (const area of multi.areas) {
      expect(filterByArea(projects, area).map((p) => p.id)).toContain(multi.id);
    }
    expect(Object.keys(PROJECT_AREAS)).toEqual(["ia", "automacao", "frontend"]);
  });
});

describe("fronteira server/client", () => {
  it("componentes client do catálogo não buscam dados nem importam os cases", () => {
    for (const file of ["src/components/ui/ProjectsClient.tsx", "src/components/ui/ProjectGrid.tsx"]) {
      const source = fs.readFileSync(path.join(process.cwd(), file), "utf-8");
      expect(source, file).not.toMatch(/from "@\/lib\/project-cases"/);
      expect(source, file).not.toMatch(/from "@\/lib\/hub/);
      expect(source, file).not.toMatch(/import \{[^}]*\bgetProjects\b[^}]*\} from "@\/lib\/projects"/);
    }
  });
});
