import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHubReadmeCompare, getHubSimilarPostSlugs } from "../hub/data";
import { GET as feed } from "@/app/feed.xml/route";

vi.mock("@/lib/blog", () => ({
  getPostSummaries: async () => [
    { slug: "a", title: 'Com <tags> & "aspas"', description: "d", date: "2026-01-02", tags: ["x"], readingTime: "1 min" },
    { slug: "sem-data", title: "t", description: "d", date: "", tags: [], readingTime: "1 min" },
  ],
}));

beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const ok = (data: unknown) => Response.json({ success: true, data });

describe("posts parecidos", () => {
  it("tira o próprio post e repetidos", async () => {
    const hits = ["src/content/blog/a.md", "src/content/blog/b.md", "src/content/blog/b.md", "src/content/blog/c.md"].map(
      (path) => ({ path }),
    );
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ hits })));
    expect(await getHubSimilarPostSlugs("a", "q", 2)).toEqual(["b", "c"]);
  });
});

describe("comparar READMEs", () => {
  it("resolve os dois documentos e compara por id", async () => {
    const fetchMock = vi.fn(async (url: string) =>
      ok(url.includes("by-path") ? { id: url.includes("/p1/") ? "id1" : "id2" } : { duplicated: false }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await getHubReadmeCompare("p1", "p2");
    expect(fetchMock.mock.calls.at(-1)![0]).toBe("http://hub.test/api/v1/compare?idA=id1&idB=id2");
  });

  it("sem README devolve null", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: false }, { status: 404 })));
    expect(await getHubReadmeCompare("p1", "p2")).toBeNull();
  });
});

describe("feed.xml", () => {
  it("escapa texto e ignora posts sem data", async () => {
    const xml = await (await feed()).text();
    expect(xml).toContain("Com &lt;tags&gt; &amp; &quot;aspas&quot;");
    expect(xml).not.toContain("sem-data");
    expect(xml).toContain("<guid>https://renatobezerra.com.br/blog/a</guid>");
  });
});
