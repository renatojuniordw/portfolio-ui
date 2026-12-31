import { describe, expect, it } from "vitest";
import { PROFILE } from "../constants";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  personJsonLd,
  projectJsonLd,
  serviceJsonLd,
} from "../structured-data";

describe("structured-data", () => {
  it("personJsonLd expõe nome, imagem, rede social e omite alumniOf vazio", () => {
    const data = personJsonLd([{ institution: "FIAP" }]);
    expect(data.name).toBe(PROFILE.fullName);
    expect(data.image).toContain("/RenatoBezerra.avif");
    expect(data.sameAs.length).toBeGreaterThan(0);
    expect(data.alumniOf).toHaveLength(1);

    const empty = personJsonLd([]);
    expect(empty).not.toHaveProperty("alumniOf");
  });

  it("breadcrumbJsonLd gera itens com URL absoluta", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", item: "/" },
      { name: "Blog", item: "/blog" },
    ]);
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toHaveLength(2);
    expect(data.itemListElement[1].item).toContain("https://");
  });

  it("projectJsonLd representa um CreativeWork", () => {
    const url = "https://renatobezerra.com.br/projetos/18ia";
    const data = projectJsonLd({ name: "18IA", description: "Landing", url });
    expect(data["@type"]).toBe("CreativeWork");
    expect(data.url).toBe(url);
    expect(data.author.name).toBe(PROFILE.name);
  });

  it("articleJsonLd inclui image, publisher, mainEntityOfPage e valida datas ISO", () => {
    const valid = articleJsonLd({
      title: "Post",
      description: "Desc",
      url: "https://renatobezerra.com.br/blog/post",
      publishedTime: "2026-05-12",
      tags: ["ia"],
    });
    expect(valid.image).toContain("/og-image.jpg");
    expect(valid.publisher.name).toBe(PROFILE.name);
    expect(valid.mainEntityOfPage).toEqual({ "@type": "WebPage", "@id": "https://renatobezerra.com.br/blog/post" });
    expect(valid.datePublished).toBe("2026-05-12");

    const invalidDate = articleJsonLd({
      title: "Post",
      description: "Desc",
      url: "https://renatobezerra.com.br/blog/post",
      publishedTime: "",
      tags: [],
    });
    expect(invalidDate).not.toHaveProperty("datePublished");
    expect(invalidDate).not.toHaveProperty("dateModified");
  });

  it("serviceJsonLd não usa Worldwide como @type Country", () => {
    const data = serviceJsonLd();
    expect(data.areaServed).toContain("Worldwide");
  });
});