import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export const config = { matcher: ["/admin/:path*"] };

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** /admin: Basic Auth com ADMIN_API_KEY como senha (usuário livre). Sem a chave no servidor, a rota não existe. */
export function proxy(req: NextRequest) {
  const key = process.env.ADMIN_API_KEY;
  if (!key) return new NextResponse(null, { status: 404 });

  const [scheme, token] = (req.headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && token) {
    const password = Buffer.from(token, "base64").toString().split(":").slice(1).join(":");
    if (safeEqual(password, key)) return NextResponse.next();
  }
  return new NextResponse("Autenticação necessária.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"', "Cache-Control": "no-store" },
  });
}
