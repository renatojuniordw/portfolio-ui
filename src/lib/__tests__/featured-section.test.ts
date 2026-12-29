import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeaturedProjectsSection } from "@/components/home/FeaturedProjectsSection";
import { hubCard, stubHub } from "./hub-fixtures";

const CASES = "/api/v1/cases?pageSize=100";
const render = async () => renderToStaticMarkup(await FeaturedProjectsSection());

describe("home: projetos selecionados", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("mostra os destaques do hub, o contador e o link para todos os projetos", async () => {
    stubHub({
      [CASES]: [
        hubCard("a", { featured: true, cardTitle: "Alfa", path: "unificando/a" }),
        hubCard("b"),
        hubCard("c", { featured: true, cardTitle: "Gama" }),
      ],
    });
    const html = await render();
    expect(html).toContain("Alfa");
    expect(html).toContain("Gama");
    expect(html).toContain("/projetos/unificando/a");
    expect(html).toContain("2 cases em destaque, entre 3.");
  });

  it("hub fora do ar: mantém a seção e a âncora, com aviso e link, em vez de sumir", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    const html = await render();
    expect(html).toContain('id="projetos-selecionados"'); // a ordem herói → projetos → sobre depende dela
    expect(html).toContain("Projetos selecionados");
    expect(html).toContain("indisponíveis no momento");
    expect(html).toContain('href="/projetos"');
  });

  it("hub no ar mas sem destaques cai no mesmo aviso", async () => {
    stubHub({ [CASES]: [hubCard("a"), hubCard("b")] });
    expect(await render()).toContain("indisponíveis no momento");
  });
});
