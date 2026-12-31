import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPostBySlug, getPostSummaries } from "../blog";

const hubPost = (slug: string, extra = {}) => ({
  slug,
  title: `Hub ${slug}`,
  summary: "resumo do hub",
  date: "2026-01-02T00:00:00Z",
  tags: ["ia"],
  readingTime: "7 min",
  ...extra,
});

const respond = (data: unknown) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: true, data })));

describe("blog com o cortex como fonte única", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("lista exatamente o que o hub devolve, na ordem dele, com data só do dia", async () => {
    respond([hubPost("b"), hubPost("a")]);
    const posts = await getPostSummaries();
    expect(posts.map((p) => p.slug)).toEqual(["b", "a"]);
    expect(posts[0]).toMatchObject({
      title: "Hub b",
      description: "resumo do hub",
      date: "2026-01-02",
      readingTime: "7 min",
    });
  });

  it("resumos enviados ao client não carregam o Markdown", async () => {
    respond([hubPost("a")]);
    for (const summary of await getPostSummaries()) expect(summary).not.toHaveProperty("content");
  });

  it("sem readingTime no hub, estima pelo texto", async () => {
    respond([hubPost("a", { readingTime: null, summary: Array(400).fill("palavra").join(" ") })]);
    expect((await getPostSummaries())[0].readingTime).toBe("2 min");
  });

  it("sem posts ou sem URL devolve lista vazia; com HUB_API_URL configurado, falha do hub lança para preservar o cache ISR", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
      await expect(getPostSummaries()).rejects.toThrow("Hub indisponível");
      respond([]);
      expect(await getPostSummaries()).toEqual([]);
      vi.stubEnv("HUB_API_URL", "");
      expect(await getPostSummaries()).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });

  it("abre o post do hub com corpo e metadados", async () => {
    respond({ ...hubPost("so-no-hub"), content: "# Olá" });
    expect(await getPostBySlug("so-no-hub")).toMatchObject({
      slug: "so-no-hub",
      title: "Hub so-no-hub",
      content: "# Olá",
      date: "2026-01-02",
    });
  });

  it("slug que o hub não tem devolve null; hub fora do ar lança em vez de virar 404", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 404 })));
    expect(await getPostBySlug("post-que-nao-existe")).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    await expect(getPostBySlug("qualquer")).rejects.toThrow("Hub indisponível");
  });
});
