import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/feed.xml/route";

describe("GET /feed.xml", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("escapa slug, aspas/apóstrofos e remove caracteres de controle XML 1.0", async () => {
    vi.stubEnv("HUB_API_URL", "http://hub.test");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          success: true,
          data: [
            {
              slug: "post&especial<1>",
              title: "O'Reilly & <Next>\u0007",
              summary: "Resumo com \"aspas\" e 'apóstrofo'",
              date: "2026-05-12",
              tags: ["ia&dev"],
              readingTime: "3 min",
            },
          ],
        }),
      ),
    );

    const res = await GET();
    const xml = await res.text();
    expect(res.status).toBe(200);
    expect(xml).toContain("<title>O&apos;Reilly &amp; &lt;Next&gt;</title>");
    expect(xml).not.toContain("\u0007");
    expect(xml).toContain("/blog/post%26especial%3C1%3E</link>");
    expect(xml).toContain("<category>ia&amp;dev</category>");
  });
});
