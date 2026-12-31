import { beforeEach, describe, expect, it, vi } from "vitest";

const hubJson = vi.fn();
vi.mock("@/lib/hub/client", () => ({
  hubJson: (...a: unknown[]) => hubJson(...a),
  isHubConfigured: () => true,
  HubError: class extends Error {},
}));

import { GET } from "@/app/api/search/route";
import { hubCard } from "./hub-fixtures";

/** Busca devolve `hits`; o catálogo de projetos (/api/v1/cases) devolve os cards. */
function hub(hits: unknown[], cases = [hubCard("radar-unificando", { path: "unificando/radar" })]) {
  hubJson.mockImplementation(async (path: string) => (path.startsWith("/api/v1/cases") ? cases : { hits }));
}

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
  beforeEach(() => {
    hubJson.mockReset(); // sem retorno: o vitest chamaria um mock devolvido como se fosse limpeza
  });

  it("busca geral fica restrita à superfície portfolio, ignorando o que o cliente pedir", async () => {
    hub([]);
    await call("q=chat&surface=internal");
    expect(sentUrl().get("surface")).toBe("portfolio");
  });

  it("kind=blog-post filtra por contentKind e não por superfície", async () => {
    hub([]);
    await call("q=chat&kind=blog-post");
    expect(sentUrl().get("contentKind")).toBe("blog-post");
    expect(sentUrl().get("surface")).toBeNull();
  });

  it("devolve href do post e descarta hits sem página no site", async () => {
    hub([hit("portfolio-ui", "src/content/blog/meu-post.md", "blog-post"), hit("projeto-sem-pagina", "README.md")]);
    const body = await (await call("q=x&kind=blog-post")).json();
    expect(body.data.map((r: { href: string }) => r.href)).toEqual(["/blog/meu-post"]);
  });

  it("hit de projeto linka o case do hub (rota ≠ slug); sem case, é descartado", async () => {
    hub([hit("radar-unificando", "docs/ARCH.md"), hit("projeto-sem-pagina", "README.md")]);
    const body = await (await call("q=x")).json();
    expect(body.data.map((r: { href: string }) => r.href)).toEqual(["/projetos/unificando/radar"]);
  });

  it("mesmo path em projetos diferentes: o hit sem página não esconde o que tem página", async () => {
    hub([hit("projeto-sem-pagina", "README.md"), hit("radar-unificando", "README.md")]);
    const body = await (await call("q=x")).json();
    expect(body.data.map((r: { href: string }) => r.href)).toEqual(["/projetos/unificando/radar"]);
  });

  it("trecho sai sem frontmatter nem marcação Markdown", async () => {
    const content = '---\ntitle: "X"\n---\n## Título\n\n- injeção **indireta**, ver [o post](/blog/a) e `npm`\n```bash\nls\n```';
    hub([{ ...hit("portfolio-ui", "src/content/blog/a.md", "blog-post"), content }]);
    const body = await (await call("q=x&kind=blog-post")).json();
    expect(body.data[0].snippet).toBe("Título injeção indireta, ver o post e npm ls");
  });

  it("trecho só de frontmatter usa a description", async () => {
    const content = '---\ntitle: "X"\ndescription: "Resumo do post."\ntags:\n  - IA\n---';
    hub([{ ...hit("portfolio-ui", "src/content/blog/a.md", "blog-post"), content }]);
    const body = await (await call("q=x&kind=blog-post")).json();
    expect(body.data[0].snippet).toBe("Resumo do post.");
  });

  it("busca só em posts não consulta o catálogo de projetos", async () => {
    hub([hit("portfolio-ui", "src/content/blog/a.md", "blog-post")]);
    await call("q=x&kind=blog-post");
    expect(hubJson).toHaveBeenCalledTimes(1);
  });

  it("rejeita consulta vazia ou acima do limite e retorna 503 quando o hub falha", async () => {
    const empty = await call("q=");
    expect(empty.status).toBe(400);

    const tooLong = await call(`q=${"a".repeat(501)}`);
    expect(tooLong.status).toBe(400);

    hubJson.mockRejectedValueOnce(new Error("hub down"));
    const failed = await call("q=teste");
    expect(failed.status).toBe(503);
  });
});
