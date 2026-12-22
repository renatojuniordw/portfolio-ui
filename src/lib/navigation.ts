export const NAV_ROUTES = [
  { label: "Início", href: "/", group: "primary" },
  { label: "Projetos", href: "/projetos", group: "primary" },
  { label: "Unificando", href: "/unificando", group: "primary" },
  { label: "Blog", href: "/blog", group: "primary" },
  { label: "Currículo", href: "/curriculo", group: "secondary" },
  { label: "Certificações", href: "/certificacoes", group: "secondary" },
  { label: "Contato", href: "/contato", group: "cta" },
] as const;

export type NavRoute = (typeof NAV_ROUTES)[number];
export type NavHref = NavRoute["href"];

export const DESKTOP_RAIL_ROUTES = NAV_ROUTES.filter((r) => r.group !== "cta");
export const PRIMARY_NAV_ROUTES = NAV_ROUTES.filter((r) => r.group === "primary");
export const SECONDARY_NAV_ROUTES = NAV_ROUTES.filter((r) => r.group === "secondary");
export const CONTACT_NAV_ROUTE = NAV_ROUTES.find((r) => r.group === "cta")!;

/** Largura (px) a partir da qual todos os links cabem no cabeçalho. */
export const DESKTOP_NAV_MIN_WIDTH = 1024;
