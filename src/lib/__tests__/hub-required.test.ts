import { afterEach, describe, expect, it, vi } from "vitest";
import { getHubPosts, getHubTldr } from "../hub/data";

describe("REQUIRE_HUB (build do deploy)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("falha do hub ou URL ausente lança no conteúdo essencial, não no opcional", async () => {
    vi.stubEnv("REQUIRE_HUB", "1");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("boom")));
    vi.stubEnv("HUB_API_URL", "http://hub.test");
    await expect(getHubPosts()).rejects.toMatchObject({ code: "HUB_UNAVAILABLE" });
    expect(await getHubTldr("x")).toBeNull();
    vi.stubEnv("HUB_API_URL", "");
    await expect(getHubPosts()).rejects.toMatchObject({ code: "HUB_NOT_CONFIGURED" });
  });

  it("sem a flag (ou com 0/false) e sem HUB_API_URL, devolve o fallback", async () => {
    vi.stubEnv("REQUIRE_HUB", "");
    vi.stubEnv("HUB_API_URL", "");
    expect(await getHubPosts()).toEqual([]);

    vi.stubEnv("REQUIRE_HUB", "0");
    expect(await getHubPosts()).toEqual([]);

    vi.stubEnv("REQUIRE_HUB", "false");
    expect(await getHubPosts()).toEqual([]);
  });

  it("com HUB_API_URL configurado em runtime, falha no essencial lança para preservar o cache ISR", async () => {
    vi.stubEnv("REQUIRE_HUB", "");
    vi.stubEnv("HUB_API_URL", "http://hub.test");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("timeout")));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(getHubPosts()).rejects.toMatchObject({ code: "HUB_UNAVAILABLE" });
      expect(await getHubTldr("x")).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });
});
