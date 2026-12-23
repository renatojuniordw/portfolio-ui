import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHubIdeas, getHubReadmeCompare, getHubSimilarPostSlugs } from "../hub/data";
import { POST } from "@/app/api/ideas/route";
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

describe("ideias", () => {
  const post = (body: unknown) =>
    POST(new Request("http://x/api/ideas", { method: "POST", body: JSON.stringify(body) }));

  it("rejeita texto curto sem chamar o hub", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect((await post({ text: "curto" })).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("repassa a ideia e o IP do visitante ao hub", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ received: true, duplicate: false }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(
      new Request("http://x/api/ideas", {
        method: "POST",
        headers: { "x-real-ip": "1.2.3.4" },
        body: JSON.stringify({ text: "  uma ideia com detalhe  " }),
      }),
    );
    expect(res.status).toBe(200);
    expect(fetchMock.mock.calls[0][1].headers["X-Forwarded-For"]).toBe("1.2.3.4");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ text: "uma ideia com detalhe" });
  });

  it("mantém a mensagem do hub em 429 e esconde detalhes de outros erros", async () => {
    const err = (status: number, message: string) =>
      Response.json({ success: false, error: { code: "X", message } }, { status });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(err(429, "Muitas ideias hoje.")));
    expect((await (await post({ text: "uma ideia válida" })).json()).error.message).toBe("Muitas ideias hoje.");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(err(500, "stack interna")));
    expect((await (await post({ text: "uma ideia válida" })).json()).error.message).toBe("Não foi possível enviar agora.");
  });

  it("lista do admin envia Bearer", async () => {
    vi.stubEnv("ADMIN_API_KEY", "segredo");
    const fetchMock = vi.fn().mockResolvedValue(ok([]));
    vi.stubGlobal("fetch", fetchMock);
    await getHubIdeas(5);
    expect(fetchMock.mock.calls[0][0]).toBe("http://hub.test/api/v1/ideas?limit=5");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer segredo");
  });
});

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
