import { isIP } from "node:net";

function validIp(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  return trimmed && isIP(trimmed) !== 0 ? trimmed : null;
}

/** IP do visitante para o rate limit do hub (que precisa de TRUST_PROXY). Atrás da Cloudflare, só o CF-Connecting-IP é dele. */
export function visitorHeaders(req: Request): Record<string, string> {
  const trustedHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (trustedHeader) {
    const raw = req.headers.get(trustedHeader);
    const candidate = trustedHeader === "x-forwarded-for" ? raw?.split(",").pop() : raw;
    const ip = validIp(candidate);
    return ip ? { "X-Forwarded-For": ip } : {};
  }

  const ip =
    validIp(req.headers.get("cf-connecting-ip")) ??
    validIp(req.headers.get("x-real-ip")) ??
    validIp(req.headers.get("x-forwarded-for")?.split(",").pop());
  return ip ? { "X-Forwarded-For": ip } : {};
}
