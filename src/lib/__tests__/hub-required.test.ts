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

  it("sem a flag, devolve o fallback", async () => {
    vi.stubEnv("REQUIRE_HUB", "");
    vi.stubEnv("HUB_API_URL", "");
    expect(await getHubPosts()).toEqual([]);
  });
});
