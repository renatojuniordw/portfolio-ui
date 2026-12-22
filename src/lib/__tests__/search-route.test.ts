import { beforeEach, describe, expect, it, vi } from "vitest";

const hubJson = vi.fn();
vi.mock("@/lib/hub/client", () => ({ hubJson: (...a: unknown[]) => hubJson(...a), HubError: class extends Error {} }));

import { GET } from "@/app/api/search/route";

const hit = (projectSlug: string, path: string, contentKind: string | null = null) => ({
  projectSlug,
  path,
  title: path,
  heading: null,
  content: "texto",
  contentKind,
  score: 1,
});

const call = (qs: string) => GET(new Request(`http://x/api/search?${qs}`));
const sentUrl = () => new URLSearchParams((hubJson.mock.calls[0][0] as string).split("?")[1]);

describe("/api/search", () => {
  beforeEach(() => hubJson.mockReset());

  it("busca geral fica restrita à superfície portfolio, ignorando o que o cliente pedir", async () => {
    hubJson.mockResolvedValue({ hits: [] });
    await call("q=chat&surface=internal");
    expect(sentUrl().get("surface")).toBe("portfolio");
  });

  it("kind=blog-post filtra por contentKind e não por superfície", async () => {
    hubJson.mockResolvedValue({ hits: [] });
    await call("q=chat&kind=blog-post");
    expect(sentUrl().get("contentKind")).toBe("blog-post");
    expect(sentUrl().get("surface")).toBeNull();
  });

  it("devolve href do post e descarta hits sem página no site", async () => {
    hubJson.mockResolvedValue({
      hits: [hit("portfolio-ui", "src/content/blog/meu-post.md", "blog-post"), hit("projeto-sem-pagina", "README.md")],
    });
    const body = await (await call("q=x&kind=blog-post")).json();
    expect(body.data.map((r: { href: string }) => r.href)).toEqual(["/blog/meu-post"]);
  });
});
