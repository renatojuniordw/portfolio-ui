import { NextResponse } from "next/server";
import {
  ADMIN_HEADERS,
  clearFailures,
  clientIp,
  createSessionToken,
  failDelayMs,
  getAdminBasePath,
  getSessionCookieName,
  isAdminEnabled,
  isBlocked,
  isTotpEnabled,
  logAdminEvent,
  recordFailure,
  sameOrigin,
  sessionCookieOptions,
  sessionSecret,
  verifyAdminPassword,
  verifyAdminTotp,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PASSWORD_MAX = 256;
const TOTP_MAX = 16;

function redirect(to: string, extra?: (res: NextResponse) => void) {
  const res = new NextResponse(null, { status: 303, headers: { Location: to, ...ADMIN_HEADERS } });
  extra?.(res);
  return res;
}

/** Login: valida senha (separada ou fallback) + TOTP 2FA quando ativo. Erros nunca dizem qual fator falhou. */
export async function POST(req: Request) {
  const secret = sessionSecret();
  if (!isAdminEnabled() || !secret) {
    return new NextResponse(null, { status: 404, headers: ADMIN_HEADERS });
  }

  const ip = clientIp(req.headers);
  if (!sameOrigin(req.headers)) {
    logAdminEvent("origin_rejected", { ip, route: "session" });
    return new NextResponse(null, { status: 403, headers: ADMIN_HEADERS });
  }

  const basePath = getAdminBasePath();
  if (isBlocked(ip)) {
    logAdminEvent("login_blocked", { ip });
    return redirect(`${basePath}/login?erro=limite`);
  }

  const form = await req.formData().catch(() => null);
  const password = form?.get("password");
  const totp = form?.get("totp");

  const passwordValid =
    typeof password === "string" &&
    password.length > 0 &&
    password.length <= PASSWORD_MAX &&
    verifyAdminPassword(password);

  const totpRequired = isTotpEnabled();
  const totpValid = !totpRequired || (typeof totp === "string" && totp.length <= TOTP_MAX && verifyAdminTotp(totp));

  if (!passwordValid || !totpValid) {
    recordFailure(ip);
    logAdminEvent("login_failed", { ip, totpRequired });
    const delay = failDelayMs(ip);
    if (delay) await new Promise((r) => setTimeout(r, delay));
    return redirect(`${basePath}/login?erro=1`);
  }

  clearFailures(ip);
  logAdminEvent("login_success", { ip, totpRequired });
  return redirect(basePath, (res) =>
    res.cookies.set(getSessionCookieName(), createSessionToken(secret), sessionCookieOptions()),
  );
}
