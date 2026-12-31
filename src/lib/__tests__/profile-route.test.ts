import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/profile/route";

describe("GET /api/profile", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("retorna o resumo do perfil com Cache-Control: no-store", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          success: true,
          data: { summary: "Engenheiro de Software", headline: "Dev", currentRole: null, experience: [] },
        }),
      ),
    );
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ summary: "Engenheiro de Software" });
  });

  it("retorna 503 sem vazar erro quando o hub falha ou não está configurado", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
      const failed = await GET();
      expect(failed.status).toBe(503);
      expect(failed.headers.get("cache-control")).toBe("no-store");

      vi.stubEnv("HUB_API_URL", "");
      const unconfigured = await GET();
      expect(unconfigured.status).toBe(503);
    } finally {
      spy.mockRestore();
    }
  });
});
