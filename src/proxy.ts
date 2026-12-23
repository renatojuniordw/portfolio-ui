import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_HEADERS,
  getAdminBasePath,
  getSessionCookieName,
  isAdminEnabled,
  resolveTrustedHost,
  sessionSecret,
  verifySessionToken,
} from "@/lib/admin-auth";

// Cobre rotas dinâmicas para suportar ADMIN_PATH customizado sem interceptar assets estáticos.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|pdf|txt|xml)$).*)",
  ],
};

// Sub-rotas que precisam ser alcançáveis sem sessão (elas mesmas validam origem, credenciais e rate limit).
const PUBLIC_SUBPATHS = new Set(["/login", "/session", "/logout"]);

const withHeaders = (res: NextResponse) => {
  for (const [k, v] of Object.entries(ADMIN_HEADERS)) res.headers.set(k, v);
  return res;
};

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Protege a área administrativa:
 * - Se ADMIN_PATH estiver customizado, /admin padrão retorna 404 para esconder de bots.
 * - Sem credencial configurada no servidor, a área não existe (404).
 * - Sem sessão válida, redireciona ao login preservando host confiável.
 * - Reescreve internamente ADMIN_PATH -> /admin para o App Router.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const basePath = getAdminBasePath();
  const isCustom = basePath !== "/admin";

  // Quando há rota customizada, /admin padrão finge não existir.
  if (isCustom && matchesPrefix(pathname, "/admin")) {
    return withHeaders(new NextResponse(null, { status: 404 }));
  }

  if (!matchesPrefix(pathname, basePath)) {
    return NextResponse.next();
  }

  const secret = sessionSecret();
  if (!isAdminEnabled() || !secret) {
    return withHeaders(new NextResponse(null, { status: 404 }));
  }

  const subPath = pathname.slice(basePath.length) || "";
  const isPublic = PUBLIC_SUBPATHS.has(subPath);

  if (!isPublic) {
    const token = req.cookies.get(getSessionCookieName())?.value;
    if (!verifySessionToken(token, secret)) {
      const url = req.nextUrl.clone();
      url.pathname = `${basePath}/login`;
      url.search = "";
      const trustedHost = resolveTrustedHost(req.headers);
      const forwardedHost = req.headers.get("x-forwarded-host");
      if (forwardedHost && trustedHost) {
        url.port = "";
        url.host = trustedHost;
        url.protocol = req.headers.get("x-forwarded-proto") === "http" ? "http" : "https";
      }
      return withHeaders(NextResponse.redirect(url, 307));
    }
  }

  if (isCustom) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = `/admin${subPath}`;
    return withHeaders(NextResponse.rewrite(rewriteUrl));
  }

  return withHeaders(NextResponse.next());
}
