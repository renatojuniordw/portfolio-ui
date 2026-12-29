import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCasePaths, getProjectCaseByPath } from "../project-cases";
import { hubCard, hubCase, stubHub } from "./hub-fixtures";

const CASES = "/api/v1/cases?pageSize=100";

describe("cases de projeto (fonte única: hub)", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const routes = {
    [CASES]: [hubCard("radar-unificando", { path: "unificando/radar" }), hubCard("sistema-18ia", { path: "18ia" })],
    "/api/v1/cases/radar-unificando": hubCase("radar-unificando", { path: "unificando/radar", title: "Radar" }),
    "/api/v1/cases/sistema-18ia": hubCase("sistema-18ia", { path: "18ia" }),
  };

  it("expõe as rotas de todos os cases do hub, segmento a segmento", async () => {
    stubHub(routes);
    expect(await getCasePaths()).toEqual([["unificando", "radar"], ["18ia"]]);
  });

  it("resolve a rota aninhada e a que difere do slug do projeto", async () => {
    const fetchMock = stubHub(routes);
    expect((await getProjectCaseByPath(["unificando", "radar"]))?.title).toBe("Radar");
    expect((await getProjectCaseByPath(["18ia"]))?.slug).toBe("sistema-18ia");
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain("http://hub.test/api/v1/cases/sistema-18ia");
  });

  it("rota desconhecida devolve null (a página vira 404)", async () => {
    stubHub(routes);
    expect(await getProjectCaseByPath(["nao-existe"])).toBeNull();
  });

  it("hub com falha lança em vez de virar 404", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    await expect(getProjectCaseByPath(["unificando", "radar"])).rejects.toThrow("Hub indisponível");
    expect(await getCasePaths()).toEqual([]);
  });
});
