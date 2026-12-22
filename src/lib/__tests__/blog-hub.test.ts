import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPostBySlugWithHub, getPostSummaries, getPostSummariesWithHub } from "../blog";

const hubPost = (slug: string, extra = {}) => ({
  slug,
  title: `Hub ${slug}`,
  summary: "resumo do hub",
  date: "2026-01-02T00:00:00Z",
  tags: ["ia"],
  readingTime: "7 min",
  ...extra,
});

describe("blog com o cortex como fonte", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("a lista do hub manda: inclui post que só existe nele e omite o que o hub não tem", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: true, data: [hubPost("so-no-hub")] })));
    const posts = await getPostSummariesWithHub();
    expect(posts.map((p) => p.slug)).toEqual(["so-no-hub"]);
    expect(posts[0]).toMatchObject({ title: "Hub so-no-hub", date: "2026-01-02", readingTime: "7 min" });
  });

  it("hub fora do ar ou sem posts cai nos arquivos locais", async () => {
    const local = getPostSummaries();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await getPostSummariesWithHub()).toEqual(local);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: true, data: [] })));
    expect(await getPostSummariesWithHub()).toEqual(local);
  });

  it("post só do hub abre; corpo vazio no hub completa com o local", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ success: true, data: { ...hubPost("so-no-hub"), content: "# Olá" } })),
    );
    expect((await getPostBySlugWithHub("so-no-hub"))?.content).toBe("# Olá");

    const [first] = getPostSummaries();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ success: true, data: { ...hubPost(first.slug), content: "  " } })),
    );
    const post = await getPostBySlugWithHub(first.slug);
    expect(post?.content.length).toBeGreaterThan(10);
    expect(post?.title).toBe(`Hub ${first.slug}`);
  });
});
