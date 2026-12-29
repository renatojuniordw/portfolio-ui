import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HubError, hubJson, hubRequest } from "../hub/client";

describe("hub client", () => {
  beforeEach(() => {
    vi.stubEnv("HUB_API_URL", "http://hub.test/");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("desembrulha o envelope de sucesso", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, data: { ok: true } }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await hubJson("/health")).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][0]).toBe("http://hub.test/health");
  });

  it("converte erro do envelope em HubError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({ success: false, error: { code: "RATE_LIMITED", message: "x" } }, { status: 429 }),
      ),
    );
    await expect(hubJson("/x")).rejects.toMatchObject({ code: "RATE_LIMITED", status: 429 });
  });

  it("falha de rede vira HUB_UNAVAILABLE", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("boom")));
    await expect(hubRequest("/x")).rejects.toMatchObject({ code: "HUB_UNAVAILABLE", status: 503 });
  });

  it("sem HUB_API_URL não chama a rede", async () => {
    vi.stubEnv("HUB_API_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(hubRequest("/x")).rejects.toBeInstanceOf(HubError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("aborta por timeout", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((_: string, init: RequestInit) =>
        new Promise((_, reject) => init.signal!.addEventListener("abort", () => reject(new Error("abort")))),
      ),
    );
    await expect(hubRequest("/x", { timeoutMs: 10 })).rejects.toMatchObject({ code: "HUB_UNAVAILABLE" });
  });

  it("hubJson aborta quando o corpo trava depois dos headers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_: string, init: RequestInit) => ({
        ok: true,
        status: 200,
        json: () => new Promise((_, reject) => init.signal!.addEventListener("abort", () => reject(new Error("abort")))),
      })),
    );
    await expect(hubJson("/x", { timeoutMs: 10 })).rejects.toBeInstanceOf(HubError);
  });
});
