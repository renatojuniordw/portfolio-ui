/** Recusa corpos grandes antes do `req.json()`. Sem Content-Length (chunked) passa; o proxy deve limitar. */
export function bodyTooLarge(req: Request, maxBytes = 64 * 1024): boolean {
  const len = Number(req.headers.get("content-length"));
  return Number.isFinite(len) && len > maxBytes;
}
