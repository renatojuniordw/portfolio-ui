import { SOCIALS } from "@/lib/constants";
import type { HubCase } from "@/lib/hub/types";

type Page = Pick<HubCase, "path" | "group" | "shortName" | "title" | "seoDescription" | "liveUrl" | "githubUrl"> & {
  thumbnail?: HubCase["thumbnail"];
};

export function projectPageUrl(path: string) {
  return `${SOCIALS.personal.site}/projetos/${path}`;
}

/** Migalhas: projetos do Unificando passam pela página do laboratório. */
export function projectBreadcrumbs(c: Pick<HubCase, "path" | "group" | "shortName">) {
  return [
    { name: "Home", item: "/" },
    { name: "Projetos", item: "/projetos" },
    ...(c.group === "unificando" ? [{ name: "Unificando", item: "/unificando" }] : []),
    { name: c.shortName, item: `/projetos/${c.path}` },
  ];
}

/** Dados do JSON-LD: aponta para o produto no ar, depois o repositório, depois a própria página. */
export function projectJsonLdData(c: Page) {
  const pageUrl = projectPageUrl(c.path);
  return {
    name: c.title,
    description: c.seoDescription,
    url: c.liveUrl ?? c.githubUrl ?? pageUrl,
    mainEntityOfPage: pageUrl,
    ...(c.thumbnail?.src ? { image: `${SOCIALS.personal.site}${c.thumbnail.src}` } : {}),
  };
}
