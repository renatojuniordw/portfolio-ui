/** Aceita só http(s), mailto, caminho relativo e âncora; o resto (javascript:, data:…) vira undefined. */
export function safeHref(href?: string | null): string | undefined {
  return href && /^(https?:|mailto:|\/(?!\/)|#)/i.test(href) ? href : undefined;
}

/** Post do Instagram para embed: https e host instagram.com; senão null. */
export function safeInstagramUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const ok = u.protocol === "https:" && /^(www\.)?instagram\.com$/.test(u.hostname);
    return ok ? u.origin + u.pathname : null;
  } catch {
    return null;
  }
}
