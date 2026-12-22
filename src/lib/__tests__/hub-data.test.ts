import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHubDecisions, getHubMetrics, getHubTldr } from "../hub/data";
import { getProjectsWithHubStatus, PROJECTS } from "../projects";

describe("hub data", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("hub fora do ar devolve fallback em vez de lançar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await getHubDecisions("x")).toEqual([]);
    expect(await getHubMetrics()).toBeNull();
    expect(await getProjectsWithHubStatus()).toEqual(PROJECTS);
  });

  it("métricas admin enviam Bearer com a chave do servidor", async () => {
    vi.stubEnv("ADMIN_API_KEY", "segredo");
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, data: { byKind: [] } }));
    vi.stubGlobal("fetch", fetchMock);
    await getHubMetrics(6);
    expect(fetchMock.mock.calls[0][0]).toBe("http://hub.test/api/v1/admin/responses/metrics?hours=6");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer segredo");
  });

  it("anexa contagens do hub só quando há documentos", async () => {
    const id = PROJECTS[0].id;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({ success: true, data: [{ slug: id, status: "live", counts: { documents: 3, chunks: 9, decisions: 1 } }] }),
      ),
    );
    const out = await getProjectsWithHubStatus();
    expect(out[0].hubCounts).toEqual({ documents: 3, chunks: 9, decisions: 1 });
  });
});

describe("TL;DR do hub", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("devolve o texto e vira null quando o hub falha (o post abre sem o resumo)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, data: { tldr: "- a\n- b" } }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await getHubTldr("meu-post")).toBe("- a\n- b");
    expect(fetchMock.mock.calls[0][0]).toBe("http://hub.test/api/v1/posts/meu-post/tldr");

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: false, error: { code: "X" } }, { status: 503 })));
    expect(await getHubTldr("meu-post")).toBeNull();
  });
});
