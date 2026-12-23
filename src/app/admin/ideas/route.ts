import { NextResponse } from "next/server";
import { ADMIN_HEADERS, clientIp, logAdminEvent, sameOrigin } from "@/lib/admin-auth";
import { hasAdminSession } from "@/lib/admin-session";
import { updateHubIdeaStatus } from "@/lib/hub/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const IDEA_STATUSES = ["new", "reviewed", "planned", "done", "archived"] as const;
const VALID_STATUSES = new Set<string>(IDEA_STATUSES);
const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: ADMIN_HEADERS });
}

export async function PATCH(req: Request) {
  const ip = clientIp(req.headers);
  if (!sameOrigin(req.headers)) {
    logAdminEvent("origin_rejected", { ip, route: "ideas" });
    return json({ success: false, error: { code: "FORBIDDEN", message: "Origem inválida." } }, 403);
  }
  if (!(await hasAdminSession())) {
    return json({ success: false, error: { code: "UNAUTHORIZED", message: "Sessão expirada." } }, 401);
  }

  const body = (await req.json().catch(() => null)) as { id?: unknown; status?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const status = typeof body?.status === "string" ? body.status.trim().toLowerCase() : "";

  if (!ID_PATTERN.test(id) || !VALID_STATUSES.has(status)) {
    return json({ success: false, error: { code: "VALIDATION_ERROR", message: "ID ou status inválido." } }, 400);
  }

  const result = await updateHubIdeaStatus(id, status);
  if (!result.ok) {
    logAdminEvent("idea_status_failed", { ip, id, status, code: result.code });
    return json({ success: false, error: { code: result.code, message: result.message } }, result.status);
  }

  logAdminEvent("idea_status_updated", { ip, id, status });
  return json({ success: true, data: result.idea ?? { id, status } });
}
