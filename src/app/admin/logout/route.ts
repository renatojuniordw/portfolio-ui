import { NextResponse } from "next/server";
import {
  ADMIN_HEADERS,
  clientIp,
  getAdminBasePath,
  getSessionCookieName,
  logAdminEvent,
  sameOrigin,
  sessionCookieOptions,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (!sameOrigin(req.headers)) {
    logAdminEvent("origin_rejected", { ip, route: "logout" });
    return new NextResponse(null, { status: 403, headers: ADMIN_HEADERS });
  }
  logAdminEvent("logout", { ip });
  const basePath = getAdminBasePath();
  const res = new NextResponse(null, { status: 303, headers: { Location: `${basePath}/login`, ...ADMIN_HEADERS } });
  res.cookies.set(getSessionCookieName(), "", sessionCookieOptions(0));
  return res;
}
