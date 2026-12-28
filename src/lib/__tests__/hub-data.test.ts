import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHubDecisions, getHubTldr } from "../hub/data";

describe("hub data", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("hub fora do ar devolve fallback em vez de lançar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await getHubDecisions("x")).toEqual([]);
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
