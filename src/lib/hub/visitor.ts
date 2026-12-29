/** IP do visitante para o rate limit do hub (que precisa de TRUST_PROXY). Atrás da Cloudflare, só o CF-Connecting-IP é dele. */
export function visitorHeaders(req: Request): Record<string, string> {
  const ip =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return ip ? { "X-Forwarded-For": ip } : {};
}
